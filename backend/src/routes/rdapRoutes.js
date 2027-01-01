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

const isValidDomainName = (value) => {
  const v = String(value || "").trim();
  if (!v || v.length > 253) return false;
  if (!/^[a-zA-Z0-9.-]+$/.test(v)) return false;
  if (v.startsWith(".") || v.endsWith(".") || v.startsWith("-") || v.endsWith("-")) return false;
  if (!v.includes(".")) return false;
  return true;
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

// IANA RDAP bootstrap for DNS (domain) queries. Cached in memory for 24 hours.
const BOOTSTRAP_URL = "https://data.iana.org/rdap/dns.json";
const BOOTSTRAP_TTL_MS = 24 * 60 * 60 * 1000;

// IANA publishes no RDAP base for .io, so the TLD is missing from the bootstrap.
// One explicit host, verified to answer for real .io domains, used only when the
// bootstrap has nothing for the TLD. The host is never taken from the request.
const TLD_ALLOWLIST = { io: "https://rdap.identitydigital.services/rdap/" };
let bootstrapData = null;
let bootstrapExpiresAt = 0;

async function getBootstrap() {
  const now = Date.now();
  if (bootstrapData && now < bootstrapExpiresAt) {
    return bootstrapData;
  }
  const upstream = await fetch(BOOTSTRAP_URL, {
    headers: { accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!upstream.ok) {
    throw new Error(`bootstrap_status_${upstream.status}`);
  }
  const data = await upstream.json();
  if (!data || !Array.isArray(data.services)) {
    throw new Error("bootstrap_invalid");
  }
  bootstrapData = data;
  bootstrapExpiresAt = Date.now() + BOOTSTRAP_TTL_MS;
  return data;
}

function findBaseUrl(bootstrap, tld) {
  const target = String(tld || "").toLowerCase();
  if (!Array.isArray(bootstrap?.services)) return null;
  for (const service of bootstrap.services) {
    if (!Array.isArray(service) || service.length < 2) continue;
    const tlds = service[0];
    const urls = service[1];
    if (!Array.isArray(tlds) || !Array.isArray(urls)) continue;
    if (tlds.some((t) => String(t).toLowerCase() === target)) {
      const base = urls.find((u) => typeof u === "string");
      if (base) return base;
    }
  }
  return null;
}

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

  if (isIp) {
    const target = query;
    const key = `rdap:${target}`;
    try {
      const result = await cache.getOrCreate(key, async () => {
        const url = `https://rdap.arin.net/registry/ip/${encodeURIComponent(target)}`;
        const upstream = await fetch(url, {
          headers: { accept: "application/rdap+json, application/json" },
          redirect: "error",
          signal: AbortSignal.timeout(15000),
        });
        if (!upstream.ok) {
          throw new Error(`upstream_status_${upstream.status}`);
        }
        const data = await upstream.json();
        return normalizeRdap(data);
      }, 10 * 60 * 1000);

      return res.json({ status: "ok", ...result });
    } catch (err) {
      console.error("rdap lookup failed:", err?.message || err);
      return res.status(502).json({
        status: "error",
        code: "rdap_lookup_failed",
        error: "RDAP lookup failed. Try again later.",
      });
    }
  }

  // Domain path.
  if (!isValidDomainName(query)) {
    return res.status(400).json({
      status: "error",
      code: "invalid_name",
      error: "Name must be a valid hostname (e.g., example.com).",
    });
  }

  const name = query.toLowerCase();
  const tld = name.split(".").pop();
  const key = `rdap:${name}`;

  let bootstrap;
  try {
    bootstrap = await getBootstrap();
  } catch (err) {
    console.error("rdap bootstrap failed:", err?.message || err);
    return res.status(503).json({
      status: "error",
      code: "rdap_unavailable",
      error: "RDAP lookup is unavailable right now.",
    });
  }

  const baseUrl = findBaseUrl(bootstrap, tld) || TLD_ALLOWLIST[tld] || null;
  if (!baseUrl) {
    return res.status(503).json({
      status: "error",
      code: "rdap_unavailable",
      error: "RDAP lookup is unavailable right now.",
    });
  }

  try {
    const result = await cache.getOrCreate(key, async () => {
      const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
      const url = `${base}domain/${encodeURIComponent(name)}`;
      const upstream = await fetch(url, {
        headers: { accept: "application/rdap+json" },
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (!upstream.ok) {
        if (upstream.status === 404) {
          const err = new Error("upstream_not_found");
          err.code = "not_found";
          err.status = 404;
          throw err;
        }
        throw new Error(`upstream_status_${upstream.status}`);
      }
      const data = await upstream.json();
      return normalizeRdap(data);
    }, 10 * 60 * 1000);

    return res.json({ status: "ok", ...result });
  } catch (err) {
    if (err?.code === "not_found" || err?.status === 404) {
      console.error("rdap lookup not found:", err?.message || err);
      return res.status(404).json({
        status: "error",
        code: "not_found",
        error: "No RDAP record found for that name.",
      });
    }
    console.error("rdap lookup failed:", err?.message || err);
    return res.status(502).json({
      status: "error",
      code: "rdap_lookup_failed",
      error: "RDAP lookup failed. Try again later.",
    });
  }
});

export default router;
