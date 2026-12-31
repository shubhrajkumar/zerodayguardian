import { TaskCompletion } from "../models/TaskCompletion.mjs";
import { getDb } from "../config/db.mjs";
import { ObjectId } from "mongodb";
import dns from "node:dns";

export const DAY1_DAY_ID = "day-1";
export const DAY2_DAY_ID = "day-2";

export const DAY1_TASKS = [
  {
    taskId: "opsec-setup",
    dayId: DAY1_DAY_ID,
    title: "Configure an Isolated Threat Research Environment",
    xp: 20,
    evidenceType: "machine",
    selfReported: false,
  },
  {
    taskId: "port-check",
    dayId: DAY1_DAY_ID,
    title: "Port Check Verification",
    xp: 25,
    evidenceType: "machine",
    selfReported: false,
  },
  {
    taskId: "dns-recon",
    dayId: DAY1_DAY_ID,
    title: "Initial Passive Recon: DNS Zone Transfers & Passive DNS Mining",
    xp: 15,
    evidenceType: "self_report",
    selfReported: true,
    label: "self-reported",
  },
];

export const DAY2_TASKS = [
  {
    taskId: "day2-dns-records",
    dayId: DAY2_DAY_ID,
    title: "DNS Record Enumeration",
    xp: 20,
    evidenceType: "machine",
    selfReported: false,
  },
  {
    taskId: "day2-whois-footprint",
    dayId: DAY2_DAY_ID,
    title: "WHOIS Footprint",
    xp: 25,
    evidenceType: "machine",
    selfReported: false,
  },
  {
    taskId: "day2-footprint-map",
    dayId: DAY2_DAY_ID,
    title: "Footprint Map",
    xp: 15,
    evidenceType: "self_report",
    selfReported: true,
    label: "self-reported",
  },
];

export const ALL_DAY_TASKS = [...DAY1_TASKS, ...DAY2_TASKS];

export const RANK_TABLE = [
  { name: "Recruit", min: 0 },
  { name: "Operator", min: 200 },
  { name: "Analyst", min: 1000 },
  { name: "Hunter", min: 3000 },
  { name: "Specialist", min: 7000 },
  { name: "Guardian", min: 12000 },
  { name: "Elite Guardian", min: 20000 },
];

const OPSEC_CONCEPTS = [
  {
    key: "dns-leak-test",
    label: "a DNS leak test",
    patterns: [/dns\s*leak/i, /leak\s*test/i, /dnsleaktest/i, /ipleak/i, /browserleaks/i],
  },
  {
    key: "encrypted-dns",
    label: "encrypted DNS (DoH or DoT)",
    patterns: [/\bdoh\b/i, /\bdot\b/i, /dns\s*over\s*(https|tls)/i, /encrypted\s*(dns|resolver)/i, /secure\s*dns/i],
  },
  {
    key: "named-resolver",
    label: "a named resolver",
    patterns: [/1\.1\.1\.1/, /9\.9\.9\.9/, /quad9/i, /cloudflare/i, /nextdns/i, /adguard/i, /opendns/i],
  },
  {
    key: "firewall",
    label: "a firewall rule",
    patterns: [/\bufw\b/i, /iptables/i, /nftables/i, /firewalld/i, /\bpf\b/i, /firewall/i],
  },
  {
    key: "systemd-resolved",
    label: "systemd-resolved",
    patterns: [/systemd-resolved/i, /resolved\.conf/i, /stub\s*resolver/i],
  },
  {
    key: "vpn-tunnel",
    label: "VPN or tunnel",
    patterns: [/wireguard/i, /openvpn/i, /\bvpn\b/i, /tunnel/i, /proxy/i],
  },
  {
    key: "ipv6",
    label: "IPv6 handling",
    patterns: [/ipv6/i],
  },
  {
    key: "isolation",
    label: "an isolated VM",
    patterns: [/\bvm\b/i, /virtualbox/i, /vmware/i, /host-only/i, /isolated/i],
  },
];

export const OPSEC_REQUIRED_CONCEPTS = 3;

export function gradeOpsecAnswer(answer) {
  const text = String(answer || "").trim();
  const matched = [];
  const missing = [];
  if (text) {
    for (const concept of OPSEC_CONCEPTS) {
      if (concept.patterns.some((pattern) => pattern.test(text))) {
        matched.push({ key: concept.key, label: concept.label });
      } else {
        missing.push({ key: concept.key, label: concept.label });
      }
    }
  } else {
    for (const concept of OPSEC_CONCEPTS) {
      missing.push({ key: concept.key, label: concept.label });
    }
  }
  return {
    passed: matched.length >= OPSEC_REQUIRED_CONCEPTS,
    matched,
    missing,
    required: OPSEC_REQUIRED_CONCEPTS,
  };
}

function dateOnly(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function previousDay(dayString) {
  const date = new Date(`${dayString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

export async function verifyPortCheckEvidence(userId, evidence) {
  if (!evidence || typeof evidence !== "object" || Array.isArray(evidence)) {
    return { ok: false, reason: "missing_evidence" };
  }

  const scanId = evidence.scanId ?? evidence.scan_id ?? null;
  if (!scanId) {
    return { ok: false, reason: "scan_record_not_found" };
  }

  let db;
  try {
    db = getDb();
  } catch {
    return { ok: false, reason: "db_unavailable" };
  }

  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  let queryId;
  try {
    queryId = new ObjectId(String(scanId));
  } catch {
    queryId = String(scanId);
  }

  let scan = null;
  try {
    scan = await db.collection("port_scans").findOne({
      _id: queryId,
      userId: String(userId),
      scannedAt: { $gte: oneHourAgo },
    });
  } catch {
    scan = await db.collection("port_scans").findOne({
      _id: String(scanId),
      userId: String(userId),
      scannedAt: { $gte: oneHourAgo },
    });
  }

  if (!scan) {
    return { ok: false, reason: "scan_record_not_found" };
  }

  // The openPorts stored on the server record are the source of truth.
  // Client-supplied openPorts are intentionally ignored.
  return { ok: true };
}

export function rankForXp(xp) {
  let rank = RANK_TABLE[0].name;
  for (const entry of RANK_TABLE) {
    if (xp >= entry.min) rank = entry.name;
    else break;
  }
  return rank;
}

export async function computeSummary(userId) {
  const completions = await TaskCompletion.find({ userId }).lean();
  const completionMap = new Map(completions.map((item) => [item.taskId, item]));

  const xp = completions.reduce((sum, item) => sum + Number(item.xp || 0), 0);

  const distinctDates = new Set(
    completions
      .map((item) => dateOnly(item.completedAt))
      .filter(Boolean)
  );

  const today = dateOnly(new Date());
  const yesterday = dateOnly(new Date(Date.now() - 24 * 60 * 60 * 1000));
  let streak = 0;
  let cursor = distinctDates.has(today) ? today : (distinctDates.has(yesterday) ? yesterday : null);
  while (cursor && distinctDates.has(cursor)) {
    streak += 1;
    cursor = previousDay(cursor);
  }

  const day1 = DAY1_TASKS.map((task) => {
    const completion = completionMap.get(task.taskId);
    return {
      taskId: task.taskId,
      title: task.title,
      xp: task.xp,
      evidenceType: task.evidenceType,
      selfReported: task.selfReported,
      ...(task.selfReported ? { label: "self-reported" } : {}),
      completed: Boolean(completion),
      completedAt: completion?.completedAt || null,
    };
  });

  const day2 = DAY2_TASKS.map((task) => {
    const completion = completionMap.get(task.taskId);
    return {
      taskId: task.taskId,
      title: task.title,
      xp: task.xp,
      evidenceType: task.evidenceType,
      selfReported: task.selfReported,
      ...(task.selfReported ? { label: "self-reported" } : {}),
      completed: Boolean(completion),
      completedAt: completion?.completedAt || null,
    };
  });

  const activeDays = distinctDates.size;
  return {
    xp,
    rank: rankForXp(xp),
    streak,
    activeDays,
    activeDayCount: activeDays,
    daysActive: activeDays,
    completedTasks: completions.length,
    day1,
    day2,
    rankTable: RANK_TABLE,
    ranks: RANK_TABLE,
    rankLadder: RANK_TABLE,
  };
}

function normalizeName(value) {
  return String(value || "").trim().toLowerCase().replace(/\.$/, "");
}

function normalizeNameList(value) {
  if (Array.isArray(value)) {
    return value.map(normalizeName).filter(Boolean);
  }
  return String(value || "")
    .split(/[\n,]+/)
    .map(normalizeName)
    .filter(Boolean);
}

function sameNameSet(a, b) {
  const left = [...a].map(normalizeName).sort();
  const right = [...b].map(normalizeName).sort();
  return JSON.stringify(left) === JSON.stringify(right);
}

function toBoolean(value) {
  if (typeof value === "boolean") return value;
  const text = String(value ?? "").trim().toLowerCase();
  if (["true", "yes", "1", "exists", "has mx", "mx exists"].includes(text)) return true;
  if (["false", "no", "0", "none", "no mx"].includes(text)) return false;
  return null;
}

export async function verifyDnsRecordsEvidence(userId, evidence) {
  if (!evidence || typeof evidence !== "object" || Array.isArray(evidence)) {
    return { ok: false, reason: "missing_evidence" };
  }

  const target = String(evidence.target || "").trim().toLowerCase();
  if (!target) {
    return { ok: false, reason: "Enter the domain to look up." };
  }

  const submitted = normalizeNameList(
    evidence.nameServers ?? evidence.nameservers ?? evidence.ns ?? evidence.answer
  );
  if (submitted.length === 0) {
    return { ok: false, reason: `Enter the name servers for ${target}.` };
  }

  let resolvedNs = [];
  let resolvedAddresses = [];
  try {
    resolvedNs = await dns.promises.resolveNs(target);
  } catch (error) {
    return { ok: false, reason: `DNS lookup for ${target} failed: ${error?.message || error}` };
  }
  try {
    resolvedAddresses = await dns.promises.resolve4(target);
  } catch {
    resolvedAddresses = [];
  }

  const expected = resolvedNs.map(normalizeName);
  if (!sameNameSet(submitted, expected)) {
    return {
      ok: false,
      reason: `The name servers you listed do not match DNS for ${target}.`,
      expectedNameServers: expected,
      resolvedAddresses,
    };
  }

  return { ok: true, expectedNameServers: expected, resolvedAddresses };
}

export async function verifyWhoisFootprintEvidence(userId, evidence) {
  if (!evidence || typeof evidence !== "object" || Array.isArray(evidence)) {
    return { ok: false, reason: "missing_evidence" };
  }

  const target = String(evidence.target || "").trim().toLowerCase();
  if (!target) {
    return { ok: false, reason: "Enter the domain to look up." };
  }

  const submittedNs = normalizeNameList(
    evidence.nameServers ?? evidence.nameservers ?? evidence.ns
  );
  const submittedSoa = evidence.soaPrimary ?? evidence.soa ?? evidence.primaryNameServer;
  const submittedMx = evidence.mxExists ?? evidence.mx ?? evidence.hasMx;

  if (submittedNs.length === 0) {
    return { ok: false, reason: "Enter the name servers" };
  }
  if (submittedSoa === undefined || submittedSoa === null || String(submittedSoa).trim() === "") {
    return { ok: false, reason: "Enter the SOA primary name server" };
  }
  if (submittedMx === undefined || submittedMx === null || String(submittedMx).trim() === "") {
    return { ok: false, reason: "Answer whether MX exists" };
  }

  let resolvedNs = [];
  let resolvedSoa = null;
  let resolvedMx = [];
  try {
    resolvedNs = await dns.promises.resolveNs(target);
  } catch (error) {
    return { ok: false, reason: `DNS lookup for ${target} failed: ${error?.message || error}` };
  }
  try {
    resolvedSoa = await dns.promises.resolveSoa(target);
  } catch (error) {
    return { ok: false, reason: `DNS lookup for ${target} failed: ${error?.message || error}` };
  }
  try {
    resolvedMx = await dns.promises.resolveMx(target);
  } catch {
    resolvedMx = [];
  }

  const expectedNs = resolvedNs.map(normalizeName);
  const expectedSoa = normalizeName(resolvedSoa?.nsname);
  const expectedMxExists = Array.isArray(resolvedMx) && resolvedMx.length > 0;

  const mismatches = [];
  if (submittedNs.length > 0 && !sameNameSet(submittedNs, expectedNs)) {
    mismatches.push(`The name servers you listed do not match DNS for ${target}.`);
  }
  if (submittedSoa !== undefined && submittedSoa !== null && String(submittedSoa).trim() !== "") {
    if (normalizeName(submittedSoa) !== expectedSoa) {
      mismatches.push(`The SOA primary you entered does not match DNS for ${target}.`);
    }
  }
  const submittedMxBool = toBoolean(submittedMx);
  if (submittedMx !== undefined && submittedMx !== null && String(submittedMx).trim() !== "") {
    if (submittedMxBool === null || submittedMxBool !== expectedMxExists) {
      mismatches.push(`The MX answer you entered does not match DNS for ${target}.`);
    }
  }

  if (mismatches.length > 0) {
    return {
      ok: false,
      reason: mismatches.join("; "),
      expectedNameServers: expectedNs,
      expectedSoaPrimary: expectedSoa,
      expectedMxExists,
    };
  }

  if (submittedNs.length === 0 && (submittedSoa === undefined || submittedSoa === null || String(submittedSoa).trim() === "") && (submittedMx === undefined || submittedMx === null || String(submittedMx).trim() === "")) {
    return { ok: false, reason: "missing_evidence" };
  }

  return {
    ok: true,
    expectedNameServers: expectedNs,
    expectedSoaPrimary: expectedSoa,
    expectedMxExists,
  };
}
