import { Router } from "express";
import net from "node:net";
import rateLimit from "express-rate-limit";
import { TtlCache } from "../utils/ttlCache.mjs";

const router = Router();

const geoipRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  keyGenerator: (req) => req.ip || req.connection?.remoteAddress || "unknown",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      status: "error",
      code: "geoip_rate_limited",
      error: "Too many GeoIP lookups. Please wait and retry.",
    });
  },
});

const cache = new TtlCache({ ttlMs: 24 * 60 * 60 * 1000, maxEntries: 1024 });

router.get("/", geoipRateLimit, async (req, res) => {
  const ip = String(req.query.ip || "").trim();
  if (net.isIP(ip) === 0) {
    return res.status(400).json({
      status: "error",
      code: "invalid_ip",
      error: "IP must be a valid IPv4 or IPv6 address.",
    });
  }

  const key = `geoip:${ip}`;

  try {
    const result = await cache.getOrCreate(key, async () => {
      const upstream = await fetch(`https://ipinfo.io/${encodeURIComponent(ip)}/json`, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        const error = new Error(`upstream_status_${upstream.status}`);
        error.status = 503;
        throw error;
      }

      const data = await upstream.json();
      return {
        city: data?.city ?? null,
        region: data?.region ?? null,
        country: data?.country ?? null,
        org: data?.org ?? null,
        loc: data?.loc ?? null,
      };
    }, 24 * 60 * 60 * 1000);

    return res.json(result);
  } catch {
    return res.status(503).json({ error: "lookup_unavailable" });
  }
});

export default router;
