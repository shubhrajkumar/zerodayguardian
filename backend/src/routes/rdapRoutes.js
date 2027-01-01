import { Router } from "express";
import net from "node:net";
import rateLimit from "express-rate-limit";
import { TtlCache } from "../utils/ttlCache.mjs";

const router = Router();

const rdapRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  keyGenerator: (req) => req.ip || req.connection?.remoteAddress || "unknown",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      status: "error",
      code: "rdap_rate_limited",
      error: "Too many RDAP lookups. Please wait and retry.",
    });
  },
});

const cache = new TtlCache({ ttlMs: 10 * 60 * 1000, maxEntries: 512 });

const isHostname = (value) => {
  const v = String(value || "").trim();
  if (!v || v.length > 253) return false;
  return /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/.test(v);
};

const getVcardField = (vcard, field) => {
  if (!Array.isArray(vcard) || !Array.isArray(vcard[1])) return null;
  for (const item of vcard[1]) {
    if (Array.isArray(item) && item[0] === field && typeof item[3] === "string") {
      return item[3];
    }
  }
  return null;
};

const findRegistrarName = (entities) => {
  if (!Array.isArray(entities)) return null;
  for (const entity of entities) {
    if (Array.isArray(entity?.roles) && entity.roles.includes("registrar") && entity.vcardArray) {
      const value = getVcardField(entity.vcardArray, "fn");
      if (value) return value;
    }
    const nested = findRegistrarName(entity?.entities);
    if (nested) return nested;
  }
  for (const entity of entities) {
    if (entity?.vcardArray) {
      const value = getVcardField(entity.vcardArray, "fn");
      if (value) return value;
    }
  }
  return null;
};

const getEventDate = (events, action) => {
  if (!Array.isArray(events)) return null;
  const match = events.find((event) => event?.eventAction === action);
  const raw = match?.eventDate;
  if (!raw) return null;
  const text = String(raw);
  return text.length >= 10 ? text.slice(0, 10) : text;
};

const normalizeRdap = (data) => ({
  handle: data?.handle ?? null,
  name: data?.ldhName || data?.handle || null,
  statuses: Array.isArray(data?.status) ? data.status : [],
  registrar: findRegistrarName(data?.entities),
  created: getEventDate(data?.events, "registration"),
  updated:
    getEventDate(data?.events, "last changed") ||
    getEventDate(data?.events, "last update of RDAP database"),
  expires: getEventDate(data?.events, "expiration"),
  nameservers: Array.isArray(data?.nameservers)
    ? data.nameservers.map((ns) => ns?.ldhName).filter(Boolean)
    : [],
});

router.get("/", rdapRateLimit, async (req, res) => {
  const query = String(req.query.query || "").trim();
  if (!query) {
    return res.status(400).json({
      status: "error",
      code: "missing_query",
      error: "Query is required.",
    });
  }

  const isIp = net.isIP(query) !== 0;
  if (!isIp && !isHostname(query)) {
    return res.status(400).json({
      status: "error",
      code: "invalid_query",
      error: "Query must be a valid IP address or hostname.",
    });
  }

  const target = isIp ? query : query.toLowerCase();
  const key = `rdap:${target}`;

  try {
    const result = await cache.getOrCreate(key, async () => {
      const url = isIp
        ? `https://rdap.arin.net/registry/ip/${encodeURIComponent(target)}`
        : `https://rdap.org/domain/${encodeURIComponent(target)}`;

      const upstream = await fetch(url, {
        headers: { accept: "application/rdap+json, application/json" },
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
      });

      if (!upstream.ok) {
        throw new Error(`upstream_status_${upstream.status}`);
      }

      const data = await upstream.json();
      return normalizeRdap(data);
    }, 10 * 60 * 1000);

    return res.json({ status: "ok", ...result });
  } catch {
    return res.status(502).json({
      status: "error",
      code: "rdap_lookup_failed",
      error: "RDAP lookup failed. Try again later.",
    });
  }
});

export default router;
