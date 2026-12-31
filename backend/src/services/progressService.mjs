import { TaskCompletion } from "../models/TaskCompletion.mjs";
import { getDb } from "../config/db.mjs";
import { ObjectId } from "mongodb";

export const DAY1_DAY_ID = "day-1";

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

  return {
    xp,
    rank: rankForXp(xp),
    streak,
    completedTasks: completions.length,
    day1,
    rankTable: RANK_TABLE,
    ranks: RANK_TABLE,
    rankLadder: RANK_TABLE,
  };
}
