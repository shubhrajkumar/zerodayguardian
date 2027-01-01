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
      // ipinfo first, and it stays first when a token is configured. Its keyless free
      // tier is rate limited per server address, which is why the fallback exists:
      // ipwho.is answers the same question over HTTPS with no key at all.
      const token = String(process.env.IPINFO_TOKEN || "").trim();
      const ipinfoUrl = token
        ? `https://ipinfo.io/${encodeURIComponent(ip)}/json?token=${encodeURIComponent(token)}`
        : `https://ipinfo.io/${encodeURIComponent(ip)}/json`;

      const fromIpinfo = async () => {
        const upstream = await fetch(ipinfoUrl, {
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
          source: "ipinfo.io",
        };
      };

      const fromIpwho = async () => {
        const upstream = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
          headers: { accept: "application/json" },
          signal: AbortSignal.timeout(10000),
        });
        if (!upstream.ok) {
          const error = new Error(`upstream_status_${upstream.status}`);
          error.status = 503;
          throw error;
        }
        const data = await upstream.json();
        if (!data || data.success === false) {
          const error = new Error("upstream_no_result");
          error.status = 503;
          throw error;
        }
        const lat = data?.latitude;
        const lon = data?.longitude;
        const asn = data?.connection?.asn ? `AS${data.connection.asn}` : null;
        const orgName = data?.connection?.org || data?.connection?.isp || null;
        return {
          city: data?.city ?? null,
          region: data?.region ?? null,
          country: data?.country_code ?? null,
          org: [asn, orgName].filter(Boolean).join(" ") || null,
          loc: lat != null && lon != null ? `${lat},${lon}` : null,
          source: "ipwho.is",
        };
      };

      try {
        return await fromIpinfo();
      } catch {
        return await fromIpwho();
      }
    }, 24 * 60 * 60 * 1000);

    return res.json(result);
  } catch {
    return res.status(503).json({ error: "lookup_unavailable" });
  }
});

export default router;
