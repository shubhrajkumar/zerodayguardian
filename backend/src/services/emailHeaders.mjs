// Email header analysis. Everything here is computed from the header block the
// caller pasted: domains are compared, hop delays are arithmetic on the Received
// timestamps, and the SPF/DKIM/DMARC verdicts are read from the authentication
// results the receiving server wrote. Nothing here declares a message genuine.

const MAX_BYTES = 64 * 1024;

const domainOf = (value) => {
  const text = String(value || "");
  const angle = /<([^>]+)>/.exec(text);
  const address = angle ? angle[1] : text.trim();
  const at = address.lastIndexOf("@");
  if (at === -1) return null;
  return address.slice(at + 1).replace(/[>\s;]+$/, "").toLowerCase() || null;
};

const unfold = (raw) => String(raw || "").replace(/\r\n/g, "\n").replace(/\n[ \t]+/g, " ");

const splitHeaders = (raw) => {
  const text = unfold(raw);
  const bodyStart = text.search(/\n\s*\n/);
  const headerText = bodyStart === -1 ? text : text.slice(0, bodyStart);
  const entries = [];
  for (const line of headerText.split("\n")) {
    if (!line.trim()) continue;
    const index = line.indexOf(":");
    if (index === -1) continue;
    entries.push({ name: line.slice(0, index).trim().toLowerCase(), value: line.slice(index + 1).trim() });
  }
  return entries;
};

const first = (entries, name) => entries.find((entry) => entry.name === name)?.value ?? null;
const all = (entries, name) => entries.filter((entry) => entry.name === name).map((entry) => entry.value);

const parseReceived = (value) => {
  const from = /from\s+([^\s;]+)/i.exec(value)?.[1] ?? null;
  const by = /by\s+([^\s;]+)/i.exec(value)?.[1] ?? null;
  const withProto = /\bwith\s+([^\s;]+)/i.exec(value)?.[1] ?? null;
  const ip = /\[([0-9a-fA-F:.]+)\]/.exec(value)?.[1] ?? null;
  const semicolon = value.lastIndexOf(";");
  const stampText = semicolon === -1 ? null : value.slice(semicolon + 1).trim();
  const stamp = stampText ? new Date(stampText) : null;
  return {
    from,
    by,
    with: withProto,
    ip,
    timestamp: stamp && !Number.isNaN(stamp.getTime()) ? stamp.toISOString() : null,
  };
};

const verdict = (results, method) => {
  for (const line of results) {
    const match = new RegExp(`${method}\\s*=\\s*([a-zA-Z]+)`, "i").exec(line);
    if (match) return match[1].toLowerCase();
  }
  return null;
};

export const analyseEmailHeaders = (raw) => {
  const text = String(raw || "");
  if (!text.trim()) {
    const error = new Error("empty_input");
    error.code = "empty_input";
    throw error;
  }
  if (Buffer.byteLength(text, "utf8") > MAX_BYTES) {
    const error = new Error("too_large");
    error.code = "too_large";
    throw error;
  }

  const entries = splitHeaders(text);
  if (entries.length === 0) {
    const error = new Error("no_headers");
    error.code = "no_headers";
    throw error;
  }

  const received = all(entries, "received").map(parseReceived);
  // Received headers are prepended by each hop, so the last one is the oldest.
  const hops = [...received].reverse();
  const hopDelays = [];
  for (let index = 1; index < hops.length; index += 1) {
    const previous = hops[index - 1].timestamp ? Date.parse(hops[index - 1].timestamp) : null;
    const current = hops[index].timestamp ? Date.parse(hops[index].timestamp) : null;
    hopDelays.push(previous !== null && current !== null ? Math.round((current - previous) / 1000) : null);
  }

  const fromDomain = domainOf(first(entries, "from"));
  const returnPathDomain = domainOf(first(entries, "return-path"));
  const replyToDomain = domainOf(first(entries, "reply-to"));
  const messageIdDomain = domainOf(first(entries, "message-id"));
  const authResults = all(entries, "authentication-results");
  // d= in a DKIM-Signature is a bare domain, not an address.
  const dkimSignatureDomain = ((/\bd=([^;\s]+)/i.exec(all(entries, "dkim-signature").join(" ")) || [])[1] || null)?.toLowerCase() ?? null;

  const spf = verdict(authResults, "spf");
  const dkim = verdict(authResults, "dkim");
  const dmarc = verdict(authResults, "dmarc");

  const flags = [];
  const flag = (code, severity, detail) => flags.push({ code, severity, detail });
  if (returnPathDomain && fromDomain && returnPathDomain !== fromDomain) {
    flag("return_path_differs", "info", `Return-Path is ${returnPathDomain} while From is ${fromDomain}. That is normal for mailing lists and some bulk senders, and it is also what a spoof looks like, so read it with the authentication results.`);
  }
  if (replyToDomain && fromDomain && replyToDomain !== fromDomain) {
    flag("reply_to_differs", "warn", `Replies go to ${replyToDomain}, not to the From domain ${fromDomain}. Check that address before you reply.`);
  }
  if (messageIdDomain && fromDomain && messageIdDomain !== fromDomain) {
    flag("message_id_differs", "info", `Message-ID is issued by ${messageIdDomain} while From is ${fromDomain}. Common with sending platforms.`);
  }
  if (spf === "fail" || spf === "softfail") flag("spf_" + spf, "warn", `The receiving server recorded SPF ${spf}.`);
  if (dkim === "fail") flag("dkim_fail", "warn", "The receiving server recorded a DKIM failure.");
  if (dmarc === "fail") flag("dmarc_fail", "warn", "The receiving server recorded a DMARC failure.");
  if (spf === null && dkim === null && dmarc === null) {
    flag("no_authentication_results", "info", "No Authentication-Results header is present, so this block carries no SPF, DKIM or DMARC verdict to read.");
  }
  // A hop stamped earlier than the hop before it means the Received headers are
  // out of order, or something added one that no mail server wrote. Either way the
  // transit arithmetic is not a number we can show, so it is reported instead.
  const outOfOrder = hopDelays.some((delay) => delay !== null && delay < 0);
  if (outOfOrder) {
    flag("hops_out_of_order", "warn", "At least one hop is stamped earlier than the hop before it, so the Received headers are out of order or one was added by something other than a mail server. The transit time is not reported for this message.");
  }
  const slowHop = hopDelays.findIndex((delay) => delay !== null && delay > 600);
  if (slowHop !== -1) {
    flag("slow_hop", "info", `Hop ${slowHop + 1} took ${hopDelays[slowHop]} seconds, which is long enough to be worth noting.`);
  }
  if (hops.length > 0 && hops[0].timestamp === null) {
    flag("unreadable_timestamp", "info", "At least one Received header has no readable timestamp, so the delay arithmetic is partial.");
  }

  return {
    headerCount: entries.length,
    from: first(entries, "from"),
    to: first(entries, "to"),
    subject: first(entries, "subject"),
    date: first(entries, "date"),
    domains: {
      from: fromDomain,
      returnPath: returnPathDomain,
      replyTo: replyToDomain,
      messageId: messageIdDomain,
      dkimSignature: dkimSignatureDomain,
    },
    authentication: { spf, dkim, dmarc, resultsHeaders: authResults.length },
    hops: hops.map((hop) => ({ ...hop })),
    hopCount: hops.length,
    hopDelaysSeconds: hopDelays,
    totalTransitSeconds: outOfOrder || hopDelays.length === 0 || hopDelays.some((delay) => delay === null)
      ? null
      : hopDelays.reduce((total, delay) => total + delay, 0),
    flags,
    note: "These are facts read from the headers you pasted. None of them proves who sent the message: the authentication verdicts are the receiving server's, and the rest is comparison.",
  };
};
