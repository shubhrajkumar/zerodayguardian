import { Router } from "express";
import rateLimit from "express-rate-limit";
import { TtlCache } from "../utils/ttlCache.mjs";

const router = Router();

const dnsRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  keyGenerator: (req) => req.ip || req.connection?.remoteAddress || "unknown",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      status: "error",
      code: "dns_rate_limited",
      error: "Too many DNS lookups. Please wait and retry.",
    });
  },
});

const cache = new TtlCache({ ttlMs: 60 * 1000, maxEntries: 512 });

const isHostname = (value) => {
  const v = String(value || "").trim();
  if (!v || v.length > 253) return false;
  return /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/.test(v);
};

router.get("/", dnsRateLimit, async (req, res) => {
  const name = String(req.query.name || "").trim().toLowerCase();
  const type = String(req.query.type || "A").trim().toUpperCase() || "A";

  if (!name || !isHostname(name)) {
    return res.status(400).json({
      status: "error",
      code: "invalid_name",
      error: "Name must be a valid hostname (e.g., example.com).",
    });
  }

  if (!/^[A-Z0-9]+$/.test(type)) {
    return res.status(400).json({
      status: "error",
      code: "invalid_type",
      error: "DNS record type must be alphanumeric (e.g., A, AAAA, MX).",
    });
  }

  const key = `dns:${name}:${type}`;

  try {
    const result = await cache.getOrCreate(key, async () => {
      const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`;
      const upstream = await fetch(url, {
        headers: { accept: "application/dns-json" },
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        throw new Error(`upstream_status_${upstream.status}`);
      }

      const data = await upstream.json();
      const answers = Array.isArray(data?.Answer)
        ? data.Answer.map((answer) => ({
            name: answer?.name ?? null,
            type: answer?.type ?? null,
            ttl: answer?.TTL ?? null,
            data: answer?.data ?? null,
          }))
        : [];

      return {
        status: "ok",
        name,
        type,
        dnsStatus: Number.isFinite(data?.Status) ? data.Status : 0,
        Answer: answers,
        answers,
      };
    }, 60 * 1000);

    return res.json(result);
  } catch {
    return res.status(502).json({
      status: "error",
      code: "dns_lookup_failed",
      error: "DNS lookup failed. Try again later.",
    });
  }
});

export default router;
