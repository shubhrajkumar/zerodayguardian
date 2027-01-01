import { Router } from "express";
import rateLimit from "express-rate-limit";
import { TtlCache } from "../utils/ttlCache.mjs";
import { resolvePublicAddress } from "../utils/ssrfGuard.mjs";
import { fetchRobotsAndSitemap, normaliseDomain } from "../services/robotsSitemap.mjs";

const router = Router();

const robotsRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  keyGenerator: (req) => req.ip || req.connection?.remoteAddress || "unknown",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      status: "error",
      code: "robots_rate_limited",
      error: "Too many robots.txt lookups. Please wait and retry.",
    });
  },
});

const cache = new TtlCache({ ttlMs: 10 * 60 * 1000, maxEntries: 256 });

router.get("/", robotsRateLimit, async (req, res) => {
  const domain = normaliseDomain(req.query.domain || req.query.name || req.query.url);
  if (!domain) {
    return res.status(400).json({
      status: "error",
      code: "invalid_domain",
      error: "Domain must be a valid hostname (e.g., example.com).",
    });
  }

  // The tool fetches a caller-supplied host, so the same guard the headers tool
  // uses applies here: a public name that resolves to a private address is refused.
  try {
    await resolvePublicAddress(domain);
  } catch (guardError) {
    if (guardError?.code === "dns_failed") {
      return res.status(502).json({ status: "error", code: "dns_failed", error: "Could not resolve the target hostname." });
    }
    return res.status(400).json({ status: "error", code: "blocked_target", error: "That host is not allowed: it resolves to a private or internal address." });
  }

  try {
    const result = await cache.getOrCreate(`robots:${domain}`, async () => fetchRobotsAndSitemap(domain), 10 * 60 * 1000);
    return res.json({ status: "ok", source: "robots.txt", ...result });
  } catch (error) {
    if (error?.code === "invalid_domain") {
      return res.status(400).json({ status: "error", code: "invalid_domain", error: "Domain must be a valid hostname (e.g., example.com)." });
    }
    return res.status(502).json({
      status: "error",
      code: "robots_lookup_failed",
      error: "The site did not answer for robots.txt or its sitemap. Try again later.",
    });
  }
});

export default router;
