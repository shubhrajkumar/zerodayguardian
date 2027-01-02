import { Router } from "express";
import dns from "node:dns/promises";
import crypto from "node:crypto";
import { LAB_FILES } from "../data/labFiles.mjs";
import { LOG_SAMPLE, PHISHING_SAMPLE } from "../data/labSamples.mjs";

// Real practice labs, checked by the server.
//
// Every check compares the learner's answer against something the server computes
// or holds at that moment - a live DNS lookup, a hash recomputed over the exact
// bytes it served. Nothing is compared against a claim the client makes, and each
// lab says plainly what it proves and what it does not.
const router = Router();

const LAB_DOMAINS = ["example.com", "wikipedia.org", "github.com"];

const normalise = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\.$/, "");

const countAnswer = (value) => {
  const n = Number(String(value || "").replace(/[^0-9]/g, ""));
  return Number.isFinite(n) ? n : null;
};

const dnsFacts = async (domain) => {
  const [ns, mx, soa] = await Promise.allSettled([
    dns.resolveNs(domain),
    dns.resolveMx(domain),
    dns.resolveSoa(domain),
  ]);

  const nameServers = ns.status === "fulfilled" ? ns.value : [];
  const mailExchangers = mx.status === "fulfilled" ? mx.value.map((row) => row.exchange) : [];
  const soaRecord = soa.status === "fulfilled" ? soa.value : null;

  return {
    domain,
    nameServers,
    mailExchangers,
    primaryNameServer: soaRecord?.nsname || "",
    lookupFailed: ns.status !== "fulfilled" && mx.status !== "fulfilled" && soa.status !== "fulfilled",
  };
};

router.get("/dns", (_req, res) => {
  res.json({
    success: true,
    lab: {
      id: "dns",
      title: "DNS lookup",
      domains: LAB_DOMAINS,
      proves: "What the domain publishes in its DNS records at the moment you look it up.",
      doesNotProve: "That the site is trustworthy, current or safe. DNS says where a name points, not whether you should go there.",
    },
  });
});

// The questions, without the answers. The learner looks the domain up with their
// own tool and answers; the answers are only ever computed here.
router.get("/dns/:domain", async (req, res) => {
  const domain = normalise(req.params.domain);
  if (!LAB_DOMAINS.includes(domain)) {
    return res.status(404).json({ success: false, code: "domain_not_in_lab" });
  }
  const facts = await dnsFacts(domain);
  if (facts.lookupFailed) {
    return res.status(503).json({ success: false, code: "dns_lookup_failed" });
  }
  return res.json({
    success: true,
    domain,
    questions: [
      { id: "ns-count", prompt: `How many name servers does ${domain} list?`, kind: "count" },
      { id: "mx-count", prompt: `How many mail exchangers does ${domain} list?`, kind: "count" },
      { id: "soa-primary", prompt: `Which name server is the primary in ${domain}'s SOA record?`, kind: "text" },
    ],
  });
});

router.post("/dns/:domain/check", async (req, res) => {
  const domain = normalise(req.params.domain);
  if (!LAB_DOMAINS.includes(domain)) {
    return res.status(404).json({ success: false, code: "domain_not_in_lab" });
  }
  const facts = await dnsFacts(domain);
  if (facts.lookupFailed) {
    return res.status(503).json({ success: false, code: "dns_lookup_failed" });
  }

  const answers = req.body?.answers || {};
  const results = [
    {
      id: "ns-count",
      correct: countAnswer(answers["ns-count"]) === facts.nameServers.length,
      expected: facts.nameServers.length,
    },
    {
      id: "mx-count",
      correct: countAnswer(answers["mx-count"]) === facts.mailExchangers.length,
      expected: facts.mailExchangers.length,
    },
    {
      id: "soa-primary",
      correct: normalise(answers["soa-primary"]) === normalise(facts.primaryNameServer),
      expected: facts.primaryNameServer,
    },
  ];

  return res.json({
    success: true,
    domain,
    checkedAt: new Date().toISOString(),
    correctCount: results.filter((row) => row.correct).length,
    results,
    facts: {
      nameServers: facts.nameServers,
      mailExchangers: facts.mailExchangers,
      primaryNameServer: facts.primaryNameServer,
    },
    proves: "What the domain published in DNS at the moment the server looked it up.",
    doesNotProve: "Anything about the site's content, safety or ownership beyond its DNS records.",
  });
});

router.get("/hash", (_req, res) => {
  res.json({
    success: true,
    lab: {
      id: "hash",
      title: "Hash a file and check it",
      files: Object.entries(LAB_FILES).map(([id, file]) => ({ id, title: file.title })),
      proves: "That the bytes you hashed are exactly the bytes the server holds.",
      doesNotProve: "That the file is safe, honest or unaltered before it reached you. A hash proves content, not intent.",
    },
  });
});

router.get("/hash/:fileId/file", (req, res) => {
  const file = LAB_FILES[String(req.params.fileId || "")];
  if (!file) return res.status(404).json({ success: false, code: "file_not_found" });
  return res.type("text/plain; charset=utf-8").send(file.body);
});

// The learner sends the digest they computed. The server recomputes it over the
// same bytes and compares - the client's number is never trusted.
router.post("/hash/:fileId/check", (req, res) => {
  const file = LAB_FILES[String(req.params.fileId || "")];
  if (!file) return res.status(404).json({ success: false, code: "file_not_found" });

  const algorithm = String(req.body?.algorithm || "sha256").toLowerCase();
  if (!["sha256", "sha1", "md5"].includes(algorithm)) {
    return res.status(400).json({ success: false, code: "unsupported_algorithm" });
  }

  const expected = crypto.createHash(algorithm).update(file.body, "utf8").digest("hex");
  const submitted = String(req.body?.hash || "").trim().toLowerCase().replace(/^0x/, "");
  const bytes = Buffer.byteLength(file.body, "utf8");

  return res.json({
    success: true,
    fileId: req.params.fileId,
    algorithm,
    bytes,
    correct: submitted === expected,
    expected,
    proves: "That the bytes you hashed are exactly the bytes the server holds.",
    doesNotProve: "That the file is safe or honest. A matching hash proves content, not intent.",
  });
});

// ── HTTP headers lab ──────────────────────────────────────────────────────────
// The server fetches an allowlisted URL and derives every answer from the response
// it got. No free-form URL is fetched, so this cannot be turned into a request
// forwarder.
const HTTP_TARGETS = {
  example: "https://example.com",
  wikipedia: "https://www.wikipedia.org",
};

const httpFacts = async (targetId) => {
  const url = HTTP_TARGETS[targetId];
  if (!url) return null;
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(8000) });
  const headers = response.headers;
  return {
    url,
    status: response.status,
    server: headers.get("server") || "",
    contentType: (headers.get("content-type") || "").split(";")[0].trim(),
    hsts: Boolean(headers.get("strict-transport-security")),
  };
};

router.get("/http", (_req, res) => {
  res.json({
    success: true,
    lab: {
      id: "http",
      title: "Read the response headers",
      targets: Object.keys(HTTP_TARGETS),
      proves: "What that server sent back at the moment the server fetched it.",
      doesNotProve: "That the site is safe, honest or well configured overall. One response is one snapshot.",
    },
  });
});

router.get("/http/:targetId", async (req, res) => {
  const targetId = String(req.params.targetId || "").toLowerCase();
  try {
    const facts = await httpFacts(targetId);
    if (!facts) return res.status(404).json({ success: false, code: "target_not_in_lab" });
    return res.json({
      success: true,
      targetId,
      questions: [
        { id: "status", prompt: "What HTTP status code came back?", kind: "count" },
        { id: "server", prompt: "What does the Server header say? (type what you see)", kind: "text" },
        { id: "content-type", prompt: "What is the Content-Type, without the charset?", kind: "text" },
        { id: "hsts", prompt: "Does the response set Strict-Transport-Security? (yes or no)", kind: "text" },
      ],
    });
  } catch (err) {
    return res.status(503).json({ success: false, code: "fetch_failed" });
  }
});

router.post("/http/:targetId/check", async (req, res) => {
  const targetId = String(req.params.targetId || "").toLowerCase();
  try {
    const facts = await httpFacts(targetId);
    if (!facts) return res.status(404).json({ success: false, code: "target_not_in_lab" });
    const answers = req.body?.answers || {};
    const yesNo = (value) => {
      const v = normalise(value);
      return v === "yes" || v === "true" || v === "y";
    };
    const results = [
      { id: "status", correct: countAnswer(answers.status) === facts.status, expected: facts.status },
      { id: "server", correct: normalise(answers.server) === normalise(facts.server), expected: facts.server },
      { id: "content-type", correct: normalise(answers["content-type"]) === normalise(facts.contentType), expected: facts.contentType },
      { id: "hsts", correct: yesNo(answers.hsts) === facts.hsts, expected: facts.hsts ? "yes" : "no" },
    ];
    return res.json({
      success: true,
      targetId,
      checkedAt: new Date().toISOString(),
      correctCount: results.filter((row) => row.correct).length,
      results,
      facts,
      proves: "What that server sent back at the moment the server fetched it.",
      doesNotProve: "That the site is safe or well configured overall.",
    });
  } catch (err) {
    return res.status(503).json({ success: false, code: "fetch_failed" });
  }
});

// ── Log analysis lab ──────────────────────────────────────────────────────────
// Every answer is derived from the same bytes the learner is given.
const logFacts = () => {
  const lines = LOG_SAMPLE.body.trim().split("\n");
  const rows = lines.map((line) => {
    const match = line.match(/^(\S+) .*?"(\S+) (\S+) [^"]*" (\d{3}) /);
    return match ? { ip: match[1], method: match[2], path: match[3], status: Number(match[4]) } : null;
  }).filter(Boolean);

  const byIp = new Map();
  for (const row of rows) byIp.set(row.ip, (byIp.get(row.ip) || 0) + 1);
  const busiest = [...byIp.entries()].sort((a, b) => b[1] - a[1])[0] || ["", 0];

  return {
    requests: rows.length,
    failedLogins: rows.filter((row) => row.path === "/login" && row.status === 401).length,
    notFound: rows.filter((row) => row.status === 404).length,
    busiestIp: busiest[0],
    busiestCount: busiest[1],
    loginAfterFailures: rows.filter((row) => row.path === "/login" && row.status === 200).length,
  };
};

router.get("/log", (_req, res) => {
  res.json({
    success: true,
    lab: {
      id: "log",
      title: "Read an access log",
      sample: { id: LOG_SAMPLE.id, title: LOG_SAMPLE.title, body: LOG_SAMPLE.body },
      proves: "What this log file records about these requests.",
      doesNotProve: "That the log is complete, or who was behind an IP address. A log shows requests, not people.",
    },
  });
});

router.get("/log/questions", (_req, res) => {
  res.json({
    success: true,
    questions: [
      { id: "failed-logins", prompt: "How many login attempts returned 401?", kind: "count" },
      { id: "not-found", prompt: "How many requests returned 404?", kind: "count" },
      { id: "busiest-ip", prompt: "Which IP made the most requests?", kind: "text" },
      { id: "login-success", prompt: "How many login requests returned 200?", kind: "count" },
    ],
  });
});

router.post("/log/check", (req, res) => {
  const facts = logFacts();
  const answers = req.body?.answers || {};
  const results = [
    { id: "failed-logins", correct: countAnswer(answers["failed-logins"]) === facts.failedLogins, expected: facts.failedLogins },
    { id: "not-found", correct: countAnswer(answers["not-found"]) === facts.notFound, expected: facts.notFound },
    { id: "busiest-ip", correct: normalise(answers["busiest-ip"]) === normalise(facts.busiestIp), expected: facts.busiestIp },
    { id: "login-success", correct: countAnswer(answers["login-success"]) === facts.loginAfterFailures, expected: facts.loginAfterFailures },
  ];
  return res.json({
    success: true,
    correctCount: results.filter((row) => row.correct).length,
    results,
    facts,
    proves: "What this log file records about these requests.",
    doesNotProve: "That the log is complete, or who was behind an IP address.",
  });
});

// ── Phishing email lab ────────────────────────────────────────────────────────
// A fixed sample with a fixed key. Naming a tell that is not in the key is marked
// wrong and explained, so a lucky guess does not pass.
router.get("/phishing", (_req, res) => {
  res.json({
    success: true,
    lab: {
      id: "phishing",
      title: "Decide if this email is phishing",
      sample: {
        id: PHISHING_SAMPLE.id,
        title: PHISHING_SAMPLE.title,
        from: PHISHING_SAMPLE.from,
        replyTo: PHISHING_SAMPLE.replyTo,
        subject: PHISHING_SAMPLE.subject,
        body: PHISHING_SAMPLE.body,
      },
      tells: Object.keys(PHISHING_SAMPLE.tells).map((id) => ({ id })),
      proves: "Whether this sample carries the tells it was built with.",
      doesNotProve: "That you can spot every real phishing email. One sample teaches the shape, not the whole range.",
    },
  });
});

router.post("/phishing/check", (req, res) => {
  const verdict = normalise(req.body?.verdict);
  const selected = Array.isArray(req.body?.tells) ? req.body.tells.map((t) => String(t)) : [];
  const key = Object.keys(PHISHING_SAMPLE.tells);

  const named = key.filter((id) => selected.includes(id));
  const invented = selected.filter((id) => !key.includes(id));
  const missed = key.filter((id) => !selected.includes(id));

  return res.json({
    success: true,
    correctVerdict: verdict === "phishing",
    named,
    missed,
    invented,
    explanations: PHISHING_SAMPLE.tells,
    proves: "Whether this sample carries the tells it was built with.",
    doesNotProve: "That you can spot every real phishing email.",
  });
});

export default router;
