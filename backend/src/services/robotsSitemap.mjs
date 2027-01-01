// robots.txt and sitemap reading. Nothing here guesses: a missing file is
// reported as missing, and every count comes from bytes that were fetched.

const TIMEOUT_MS = 10000;
const MAX_SITEMAPS = 3;
const MAX_ENTRIES = 500;
const SAMPLE_SIZE = 20;

export const normaliseDomain = (value) => {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw || raw.length > 253) return null;
  const withoutScheme = raw.replace(/^[a-z]+:\/\//, "").replace(/\/.*$/, "");
  const host = withoutScheme.replace(/:\d+$/, "");
  if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/.test(host)) return null;
  return host;
};

export const parseRobots = (text) => {
  const groups = [];
  const sitemaps = [];
  let current = null;
  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const line = rawLine.split("#")[0].trim();
    if (!line) continue;
    const index = line.indexOf(":");
    if (index === -1) continue;
    const field = line.slice(0, index).trim().toLowerCase();
    const value = line.slice(index + 1).trim();
    if (field === "user-agent") {
      if (!current || current.rules.length > 0) {
        current = { userAgents: [], rules: [], crawlDelay: null };
        groups.push(current);
      }
      current.userAgents.push(value);
      continue;
    }
    if (field === "sitemap") {
      if (value) sitemaps.push(value);
      continue;
    }
    if (!current) continue;
    if (field === "allow" || field === "disallow") {
      current.rules.push({ type: field, path: value });
    } else if (field === "crawl-delay") {
      const delay = Number(value);
      current.crawlDelay = Number.isFinite(delay) ? delay : null;
    }
  }
  const disallowAll = groups.some(
    (group) => group.userAgents.includes("*") && group.rules.some((rule) => rule.type === "disallow" && rule.path === "/"),
  );
  return { groups, sitemaps, disallowAll };
};

const extractLocs = (xml) => {
  const locs = [];
  const re = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match;
  while ((match = re.exec(xml)) !== null) locs.push(match[1]);
  return locs;
};

const fetchText = async (url, fetchImpl) => {
  const response = await fetchImpl(url, {
    redirect: "follow",
    headers: { "user-agent": "zeroday-guardian-robots-sitemap" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) return { ok: false, status: response.status };
  return { ok: true, status: response.status, text: await response.text(), finalUrl: response.url || url };
};

export const fetchRobotsAndSitemap = async (domain, { fetchImpl = fetch } = {}) => {
  const normalised = normaliseDomain(domain);
  if (!normalised) {
    const error = new Error("invalid_domain");
    error.code = "invalid_domain";
    throw error;
  }

  const robotsUrl = `https://${normalised}/robots.txt`;
  const robotsResult = await fetchText(robotsUrl, fetchImpl).catch(() => ({ ok: false, status: 0 }));

  let robots;
  let sitemapUrls = [];
  if (robotsResult.ok) {
    const parsed = parseRobots(robotsResult.text);
    robots = {
      present: true,
      url: robotsUrl,
      bytes: robotsResult.text.length,
      groupCount: parsed.groups.length,
      sitemapDirectives: parsed.sitemaps,
      disallowAll: parsed.disallowAll,
      crawlDelay: parsed.groups.find((group) => group.crawlDelay !== null)?.crawlDelay ?? null,
      groups: parsed.groups.slice(0, 20),
    };
    sitemapUrls = parsed.sitemaps.slice(0, MAX_SITEMAPS);
  } else {
    robots = { present: false, url: robotsUrl, httpStatus: robotsResult.status || null };
  }

  if (sitemapUrls.length === 0) sitemapUrls = [`https://${normalised}/sitemap.xml`];

  const sitemaps = [];
  for (const url of sitemapUrls) {
    const result = await fetchText(url, fetchImpl).catch(() => ({ ok: false, status: 0 }));
    if (!result.ok) {
      sitemaps.push({ url, present: false, httpStatus: result.status || null });
      continue;
    }
    const isIndex = /<sitemapindex/i.test(result.text);
    const locs = extractLocs(result.text);
    sitemaps.push({
      url: result.finalUrl || url,
      present: true,
      bytes: result.text.length,
      isIndex,
      entryCount: locs.length,
      entries: locs.slice(0, isIndex ? 10 : SAMPLE_SIZE),
      truncated: locs.length > (isIndex ? 10 : SAMPLE_SIZE),
    });
  }

  const totalEntries = sitemaps.reduce((total, sitemap) => total + (sitemap.entryCount || 0), 0);

  return {
    domain: normalised,
    robots,
    sitemaps,
    sitemapCount: sitemaps.filter((sitemap) => sitemap.present).length,
    totalEntries,
  };
};
