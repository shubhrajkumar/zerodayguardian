// Certificate transparency lookup through crt.sh.
// No key, no paid feed: crt.sh is a public CT log search run by Sectigo.
// The response is normalised here so the route stays thin and the shape is testable.

const MAX_CERTIFICATES = 100;
const UPSTREAM_TIMEOUT_MS = 30000;

export const normaliseDomain = (value) => {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw || raw.length > 253) return null;
  const withoutScheme = raw.replace(/^[a-z]+:\/\//, "").replace(/\/.*$/, "");
  const host = withoutScheme.replace(/:\d+$/, "");
  if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/.test(host)) return null;
  return host;
};

const parseNameValue = (nameValue) =>
  String(nameValue || "")
    .split(/\r?\n/)
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

export const summarise = (rows, domain) => {
  const seen = new Set();
  const certificates = [];
  for (const row of Array.isArray(rows) ? rows : []) {
    const id = row?.id;
    if (id == null || seen.has(id)) continue;
    seen.add(id);
    const notBefore = row?.not_before ? new Date(row.not_before) : null;
    const notAfter = row?.not_after ? new Date(row.not_after) : null;
    certificates.push({
      id,
      commonName: row?.common_name ?? null,
      names: parseNameValue(row?.name_value),
      issuer: row?.issuer_name ?? null,
      notBefore: notBefore && !Number.isNaN(notBefore.getTime()) ? notBefore.toISOString() : null,
      notAfter: notAfter && !Number.isNaN(notAfter.getTime()) ? notAfter.toISOString() : null,
      expired: notAfter && !Number.isNaN(notAfter.getTime()) ? notAfter.getTime() < Date.now() : null,
      serialNumber: row?.serial_number ?? null,
    });
  }
  certificates.sort((a, b) => String(b.notBefore || "").localeCompare(String(a.notBefore || "")));
  const latest = certificates.slice(0, MAX_CERTIFICATES);

  const subdomains = new Set();
  for (const cert of certificates) {
    for (const name of cert.names) {
      const bare = name.replace(/^\*\./, "");
      if (bare === domain || bare.endsWith(`.${domain}`)) subdomains.add(bare);
    }
  }

  const issuerCounts = new Map();
  for (const cert of certificates) {
    const issuer = cert.issuer || "unknown";
    issuerCounts.set(issuer, (issuerCounts.get(issuer) || 0) + 1);
  }
  const issuers = [...issuerCounts.entries()]
    .map(([issuer, count]) => ({ issuer, count }))
    .sort((a, b) => b.count - a.count);

  return {
    domain,
    certificateCount: certificates.length,
    certificates: latest,
    truncated: certificates.length > latest.length,
    subdomainCount: subdomains.size,
    subdomains: [...subdomains].sort(),
    issuers,
    newestNotBefore: certificates[0]?.notBefore ?? null,
    oldestNotBefore: certificates.length ? certificates[certificates.length - 1].notBefore : null,
  };
};

export const fetchCertificates = async (domain, { fetchImpl = fetch } = {}) => {
  const normalised = normaliseDomain(domain);
  if (!normalised) {
    const error = new Error("invalid_domain");
    error.code = "invalid_domain";
    throw error;
  }
  const url = `https://crt.sh/?q=${encodeURIComponent(normalised)}&output=json`;
  const upstream = await fetchImpl(url, {
    headers: { accept: "application/json", "user-agent": "zeroday-guardian-cert-transparency" },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!upstream.ok) {
    const error = new Error(`upstream_status_${upstream.status}`);
    error.code = "upstream_failed";
    error.status = upstream.status;
    throw error;
  }
  const text = await upstream.text();
  if (!text.trim()) {
    return { ...summarise([], normalised), note: "crt.sh returned no rows for this domain." };
  }
  let rows;
  try {
    rows = JSON.parse(text);
  } catch {
    const error = new Error("upstream_unparseable");
    error.code = "upstream_unparseable";
    throw error;
  }
  const summary = summarise(rows, normalised);
  return summary.certificateCount === 0
    ? { ...summary, note: "crt.sh has no logged certificates for this domain." }
    : summary;
};
