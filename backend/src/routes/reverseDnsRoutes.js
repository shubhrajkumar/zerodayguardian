import { Router } from "express";
import rateLimit from "express-rate-limit";
import { TtlCache } from "../utils/ttlCache.mjs";
import { lookupReverseDns, normaliseIp } from "../services/reverseDns.mjs";

const router = Router();

const reverseRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  keyGenerator: (req) => req.ip || req.connection?.remoteAddress || "unknown",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      status: "error",
      code: "revdns_rate_limited",
      error: "Too many reverse DNS lookups. Please wait and retry.",
    });
  },
});

const cache = new TtlCache({ ttlMs: 5 * 60 * 1000, maxEntries: 512 });

router.get("/", reverseRateLimit, async (req, res) => {
  const raw = String(req.query.ip || req.query.address || "").trim();
  const normalised = normaliseIp(raw);
  if (!normalised) {
    return res.status(400).json({
      status: "error",
      code: "invalid_ip",
      error: "Address must be a valid IPv4 or IPv6 address (e.g., 8.8.8.8).",
    });
  }

  try {
    const result = await cache.getOrCreate(`rdns:${normalised.ip}`, async () => lookupReverseDns(normalised.ip), 5 * 60 * 1000);
    return res.json({ status: "ok", source: "cloudflare-dns.com", ...result });
  } catch (error) {
    if (error?.code === "invalid_ip") {
      return res.status(400).json({ status: "error", code: "invalid_ip", error: "Address must be a valid IPv4 or IPv6 address (e.g., 8.8.8.8)." });
    }
    return res.status(502).json({
      status: "error",
      code: "revdns_lookup_failed",
      error: "The reverse lookup did not complete. Try again later.",
    });
  }
});

export default router;
