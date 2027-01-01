import { Router } from "express";
import rateLimit from "express-rate-limit";
import { TtlCache } from "../utils/ttlCache.mjs";
import { fetchCertificates, normaliseDomain } from "../services/certTransparency.mjs";

const router = Router();

// crt.sh is slow and shared: keep the per-caller rate low and cache hard.
const certRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 6,
  keyGenerator: (req) => req.ip || req.connection?.remoteAddress || "unknown",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      status: "error",
      code: "cert_rate_limited",
      error: "Too many certificate lookups. Please wait and retry.",
    });
  },
});

const cache = new TtlCache({ ttlMs: 10 * 60 * 1000, maxEntries: 256 });

router.get("/", certRateLimit, async (req, res) => {
  const domain = normaliseDomain(req.query.domain || req.query.name);
  if (!domain) {
    return res.status(400).json({
      status: "error",
      code: "invalid_domain",
      error: "Domain must be a valid hostname (e.g., example.com).",
    });
  }

  try {
    const result = await cache.getOrCreate(`ct:${domain}`, async () => fetchCertificates(domain), 10 * 60 * 1000);
    return res.json({ status: "ok", source: "crt.sh", ...result });
  } catch (error) {
    if (error?.code === "invalid_domain") {
      return res.status(400).json({ status: "error", code: "invalid_domain", error: "Domain must be a valid hostname (e.g., example.com)." });
    }
    if (error?.code === "upstream_unparseable") {
      return res.status(502).json({ status: "error", code: "cert_upstream_unreadable", error: "crt.sh returned a response this service could not read. Try again later." });
    }
    return res.status(502).json({
      status: "error",
      code: "cert_lookup_failed",
      error: "crt.sh did not answer for this domain. It is a shared public service and can time out; try again later.",
    });
  }
});

export default router;
