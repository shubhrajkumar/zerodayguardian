/**
 * ssrfGuard.mjs — shared SSRF target guard.
 *
 * One place for the "is this target safe to connect to?" decision, used by the
 * header, TLS and web-scan routes. It checks the hostname, then resolves it and
 * checks every resolved address, so a public name that points at a private
 * address is still blocked. DNS failures fail closed.
 */
import net from "node:net";
import { promises as dns } from "node:dns";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "0.0.0.0",
  "::",
  "::1",
]);

const BLOCKED_SUFFIXES = [".local", ".internal", ".localhost", ".home.arpa"];

const createGuardError = (message, code, status) => {
  const error = new Error(message);
  error.code = code;
  error.status = status;
  return error;
};

const ipv4ToInt = (ip) =>
  String(ip)
    .split(".")
    .reduce((acc, part) => ((acc << 8) + Number(part)) >>> 0, 0) >>> 0;

const isBlockedIpv4 = (ip) => {
  const value = ipv4ToInt(ip);
  const inRange = (base, bits) => {
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return (value & mask) === (ipv4ToInt(base) & mask);
  };
  return (
    inRange("0.0.0.0", 8) || // unspecified / "this network"
    inRange("10.0.0.0", 8) || // private
    inRange("100.64.0.0", 10) || // carrier-grade NAT
    inRange("127.0.0.0", 8) || // loopback
    inRange("169.254.0.0", 16) || // link-local
    inRange("172.16.0.0", 12) || // private
    inRange("192.0.0.0", 24) || // IETF protocol assignments
    inRange("192.0.2.0", 24) || // TEST-NET-1
    inRange("192.168.0.0", 16) || // private
    inRange("198.18.0.0", 15) || // benchmarking
    inRange("198.51.100.0", 24) || // TEST-NET-2
    inRange("203.0.113.0", 24) || // TEST-NET-3
    inRange("224.0.0.0", 4) || // multicast
    inRange("240.0.0.0", 4) // reserved + broadcast
  );
};

/** Expand an IPv6 address (including embedded IPv4 forms) to 8 16-bit groups. */
const expandIpv6 = (input) => {
  let value = String(input || "").toLowerCase();
  const zoneIndex = value.indexOf("%");
  if (zoneIndex !== -1) value = value.slice(0, zoneIndex);

  // Embedded IPv4 tail, e.g. ::ffff:127.0.0.1
  const lastColon = value.lastIndexOf(":");
  if (value.includes(".") && lastColon !== -1) {
    const v4 = value.slice(lastColon + 1);
    if (net.isIP(v4) !== 4) return null;
    const packed = ipv4ToInt(v4);
    value = `${value.slice(0, lastColon + 1)}${((packed >>> 16) & 0xffff).toString(16)}:${(packed & 0xffff).toString(16)}`;
  }

  const hasGap = value.includes("::");
  const [head, tail] = hasGap ? value.split("::") : [value, undefined];
  const headParts = head ? head.split(":") : [];
  const tailParts = tail ? tail.split(":") : [];
  let parts;
  if (hasGap) {
    const missing = 8 - headParts.length - tailParts.length;
    if (missing < 0) return null;
    parts = [...headParts, ...Array(missing).fill("0"), ...tailParts];
  } else {
    parts = headParts;
  }
  if (parts.length !== 8) return null;
  const groups = parts.map((part) => parseInt(part || "0", 16));
  return groups.every((group) => Number.isInteger(group) && group >= 0 && group <= 0xffff)
    ? groups
    : null;
};

const low32ToQuad = (high, low) => {
  const value = (((high & 0xffff) << 16) | (low & 0xffff)) >>> 0;
  return `${(value >>> 24) & 0xff}.${(value >>> 16) & 0xff}.${(value >>> 8) & 0xff}.${value & 0xff}`;
};

const isBlockedIpv6 = (ip) => {
  const groups = expandIpv6(ip);
  if (!groups) return true;
  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups;
  const allZeroPrefix = g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0;

  // :: (unspecified) and ::1 (loopback)
  if (allZeroPrefix && g5 === 0 && g6 === 0 && (g7 === 0 || g7 === 1)) return true;

  // IPv4-mapped ::ffff:a.b.c.d and IPv4-compatible ::a.b.c.d
  // Both carry the IPv4 address in the low 32 bits (g6:g7).
  if (allZeroPrefix && (g5 === 0xffff || g5 === 0)) {
    return isBlockedIpv4(low32ToQuad(g6, g7));
  }

  // NAT64 64:ff9b::/96
  if (g0 === 0x64 && g1 === 0xff9b && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    return isBlockedIpv4(low32ToQuad(g6, g7));
  }

  if ((g0 & 0xfe00) === 0xfc00) return true; // unique local fc00::/7
  if ((g0 & 0xffc0) === 0xfe80) return true; // link-local fe80::/10
  if ((g0 & 0xffc0) === 0xfec0) return true; // site-local (deprecated) fec0::/10
  if ((g0 & 0xff00) === 0xff00) return true; // multicast ff00::/8
  if (g0 === 0x2001 && g1 === 0x0db8) return true; // documentation 2001:db8::/32
  return false;
};

/** True when the literal IP is private, loopback, link-local, multicast, reserved or unspecified. */
export const isBlockedIp = (ip) => {
  const value = String(ip || "").trim().replace(/^\[/, "").replace(/\]$/, "");
  const kind = net.isIP(value);
  if (kind === 4) return isBlockedIpv4(value);
  if (kind === 6) return isBlockedIpv6(value);
  return true; // Unknown input: fail closed.
};

/** True when the hostname string itself must be refused (no DNS lookup). */
export const isBlockedHostname = (hostname) => {
  const host = String(hostname || "")
    .trim()
    .toLowerCase()
    .replace(/^\[/, "")
    .replace(/\]$/, "")
    .replace(/\.$/, "");
  if (!host) return true;
  if (BLOCKED_HOSTNAMES.has(host)) return true;
  if (BLOCKED_SUFFIXES.some((suffix) => host.endsWith(suffix))) return true;
  if (net.isIP(host)) return isBlockedIp(host);
  return false;
};

/**
 * Resolve a hostname and confirm every address is public.
 * Throws code "blocked_target" (400) or "dns_failed" (502). Fails closed.
 * @returns {Promise<{ address: string, family: number }>}
 */
export const resolvePublicAddress = async (hostname) => {
  const host = String(hostname || "")
    .trim()
    .toLowerCase()
    .replace(/^\[/, "")
    .replace(/\]$/, "");
  if (!host) {
    throw createGuardError("Target host is missing.", "blocked_target", 400);
  }
  if (isBlockedHostname(host)) {
    throw createGuardError("Internal and private hosts are not allowed.", "blocked_target", 400);
  }
  const literalFamily = net.isIP(host);
  if (literalFamily) {
    return { address: host, family: literalFamily };
  }

  let records;
  try {
    records = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    throw createGuardError("Could not resolve the target hostname.", "dns_failed", 502);
  }
  if (!Array.isArray(records) || records.length === 0) {
    throw createGuardError("Could not resolve the target hostname.", "dns_failed", 502);
  }
  for (const record of records) {
    if (isBlockedIp(record?.address)) {
      throw createGuardError(
        "Target resolves to an internal or private address.",
        "blocked_target",
        400
      );
    }
  }
  const first = records[0];
  return { address: first.address, family: Number(first.family) || net.isIP(first.address) || 4 };
};

/** Build a `lookup` callback that always returns the pinned address. */
export const createPinnedLookup = ({ address, family }) => (_hostname, options, callback) => {
  const done = typeof options === "function" ? options : callback;
  const requestedFamily = typeof options === "object" && options ? Number(options.family || 0) : 0;
  const resolvedFamily = Number(family) || net.isIP(address) || 4;
  if (requestedFamily && requestedFamily !== resolvedFamily) {
    const error = new Error(`dns_resolution_failed:${_hostname}`);
    error.code = "DNS_RESOLUTION_FAILED";
    done(error);
    return;
  }
  // Node asks for every address when it connects over TLS (lookup options { all: true })
  // and rejects a single address with ERR_INVALID_IP_ADDRESS. Without this branch every
  // TLS certificate lookup failed with tls_failed, on every host.
  if (typeof options === "object" && options && options.all) {
    done(null, [{ address, family: resolvedFamily }]);
    return;
  }
  done(null, address, resolvedFamily);
};
