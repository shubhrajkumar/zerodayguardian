// Reverse DNS with forward confirmation.
// A PTR record alone proves nothing: anyone who controls the reverse zone can
// claim any name. Forward-confirmed rDNS asks the name whether it really points
// back at the address, which is the check mail servers actually rely on.

const TIMEOUT_MS = 8000;
const DOH = "https://cloudflare-dns.com/dns-query";

export const normaliseIp = (value) => {
  const ip = String(value || "").trim();
  if (!ip) return null;
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (v4) {
    const parts = v4.slice(1).map(Number);
    if (parts.some((part) => part > 255)) return null;
    return { ip: parts.join("."), family: 4 };
  }
  if (ip.includes(":")) {
    const groups = ip.split("::");
    if (groups.length > 2) return null;
    if (!/^[0-9a-fA-F:]+$/.test(ip)) return null;
    const expanded = expandIpv6(ip);
    return expanded ? { ip: expanded, family: 6 } : null;
  }
  return null;
};

const expandIpv6 = (ip) => {
  const [head, tail] = ip.split("::");
  const headParts = head ? head.split(":") : [];
  const tailParts = tail ? tail.split(":") : [];
  const missing = 8 - headParts.length - tailParts.length;
  if (missing < 0) return null;
  const parts = [...headParts, ...Array(ip.includes("::") ? missing : 0).fill("0"), ...tailParts];
  if (parts.length !== 8) return null;
  return parts.map((part) => part.padStart(4, "0").toLowerCase()).join(":");
};

export const reverseName = (normalised) => {
  if (normalised.family === 4) {
    return `${normalised.ip.split(".").reverse().join(".")}.in-addr.arpa`;
  }
  const nibbles = normalised.ip.replace(/:/g, "").split("").reverse().join(".");
  return `${nibbles}.ip6.arpa`;
};

const query = async (name, type, fetchImpl) => {
  const url = `${DOH}?name=${encodeURIComponent(name)}&type=${type}`;
  const response = await fetchImpl(url, {
    headers: { accept: "application/dns-json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) return { status: null, answers: [] };
  const data = await response.json();
  const answers = Array.isArray(data?.Answer)
    ? data.Answer.filter((answer) => answer?.type === (type === "PTR" ? 12 : type === "A" ? 1 : 28)).map((answer) => String(answer.data).replace(/\.$/, ""))
    : [];
  return { status: Number.isFinite(data?.Status) ? data.Status : null, answers };
};

export const lookupReverseDns = async (value, { fetchImpl = fetch } = {}) => {
  const normalised = normaliseIp(value);
  if (!normalised) {
    const error = new Error("invalid_ip");
    error.code = "invalid_ip";
    throw error;
  }
  const name = reverseName(normalised);
  const ptr = await query(name, "PTR", fetchImpl);

  const hostnames = [];
  for (const hostname of ptr.answers) {
    const forwardType = normalised.family === 4 ? "A" : "AAAA";
    const forward = await query(hostname, forwardType, fetchImpl).catch(() => ({ answers: [] }));
    // DNS answers come back in whatever form the zone used, so both sides are
    // expanded before they are compared: 2001:4860:4860::8888 and
    // 2001:4860:4860:0000:0000:0000:0000:8888 are the same address.
    const forwardMatches = forward.answers.some((answer) => normaliseIp(answer)?.ip === normalised.ip);
    hostnames.push({
      hostname,
      forwardMatches,
      forwardAddresses: forward.answers.slice(0, 8),
    });
  }

  return {
    ip: normalised.ip,
    family: normalised.family,
    reverseName: name,
    ptrStatus: ptr.status,
    hostnameCount: hostnames.length,
    hostnames,
    forwardConfirmed: hostnames.length > 0 && hostnames.every((entry) => entry.forwardMatches),
    note:
      hostnames.length === 0
        ? "No PTR record is published for this address. That is common and not by itself a problem."
        : hostnames.some((entry) => entry.forwardMatches === false)
          ? "At least one PTR name does not point back at this address, so the reverse name is not confirmed."
          : null,
  };
};
