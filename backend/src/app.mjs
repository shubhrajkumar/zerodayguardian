import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import compression from "compression";
import { env } from "./config/env.mjs";
import { CHAT_JSON_BODY_LIMIT, JSON_BODY_LIMIT } from "./config/limits.mjs";
import { optionalAuth } from "./middleware/auth.mjs";
import {
  apiReadRateLimit,
  authRateLimit,
  chatRateLimit,
  fileUploadRateLimit,
  intelligenceRateLimit,
  livezRateLimit,
  mutationRateLimit,
  neurobotRateLimit,
  osintRateLimit,
  readyzRateLimit,
} from "./middleware/rateLimit.mjs";
import { errorHandler } from "./middleware/errorHandler.mjs";
import neurobotRoutes from "../api/ai/neurobotRoutes.mjs";
import authRoutes from "../api/auth/authRoutes.mjs";
import missionRoutes from "../api/mission/missionRoutes.mjs";
import intelligenceRoutes, { publicIntelligenceRouter } from "../api/tools/intelligenceRoutes.mjs";
import adaptiveRoutes from "./routes/adaptiveRoutes.js";
import notificationRoutes from "../api/notifications/notificationRoutes.mjs";
import scanRoutes from "../api/scans/scanRoutes.mjs";
import fileRoutes from "../api/files/fileRoutes.mjs";
import osintRoutes from "./routes/osintRoutes.js";
import scanHistoryRoutes from "./routes/scanHistoryRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import labsRoutes from "./routes/labsRoutes.js";
import recommendationsRoutes from "./routes/recommendationsRoutes.js";
import missionControlRoutes from "./routes/missionControlRoutes.js";
import missionsRoutes from "./routes/missionsRoutes.js";
import progressRoutes from "./routes/progressRoutes.mjs";
import coursesRoutes from "./routes/coursesRoutes.js";
import lessonAssessmentRoutes from "./routes/lessonAssessmentRoutes.js";
import lessonProgressRoutes from "./routes/lessonProgressRoutes.js";
import lessonReviewRoutes from "./routes/lessonReviewRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import practiceLabRoutes from "./routes/practiceLabRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import { registerGrader } from "./services/lessonGrading.mjs";
import { geminiGrader } from "./services/geminiGrader.mjs";

// The Gemini grader is registered only when the server has a key. Without one the
// lesson routes grade long answers by required-point matching, which needs no key
// and no network. The key lives here on the server and is never sent to the browser.
if (String(process.env.GEMINI_API_KEY || "").trim()) {
  registerGrader("gemini", geminiGrader);
}
import learningRoutes from "./routes/learningRoutes.js";
import productUserRoutes from "../api/users/productUserRoutes.mjs";
import platformRoutes from "./routes/platformRoutes.mjs";
import pyApiCompatRoutes from "./routes/pyApiCompatRoutes.mjs";
import zorvixAiRoutes from "./routes/zorvix.routes.js";
import { checkGroqReadiness } from "./controllers/zorvixAI.controller.js";
import complianceRoutes from "./routes/complianceRoutes.js";
import dnsRoutes from "./routes/dnsRoutes.js";
import certTransparencyRoutes from "./routes/certTransparencyRoutes.js";
import robotsSitemapRoutes from "./routes/robotsSitemapRoutes.js";
import reverseDnsRoutes from "./routes/reverseDnsRoutes.js";
import emailHeaderRoutes from "./routes/emailHeaderRoutes.js";
import rdapRoutes from "./routes/rdapRoutes.js";
import geoipRoutes from "./routes/geoipRoutes.js";
import portScanRoutes, { demoRouter as portScanDemoRoutes } from "./routes/portScanRoutes.js";
import subdomainRoutes from "./routes/subdomainRoutes.js";
import httpHeaderRoutes from "./routes/httpHeaderRoutes.js";
import tlsCertRoutes from "./routes/tlsCertRoutes.js";
import debugRoutes from "../api/debug/debugRoutes.mjs";
import { createSessionId, decryptSessionToken, encryptSessionToken } from "./utils/security.mjs";
import { chatAbuseDetection } from "./middleware/abuseDetection.mjs";
import { allowProbeAccess } from "./middleware/probeAccess.mjs";
import { allowOpsAccess } from "./middleware/opsAccess.mjs";
import { getLiveness, getReadiness } from "./services/probeService.mjs";
import { issueCsrfToken, requireCsrf } from "./middleware/csrf.mjs";
import { requestContext } from "./middleware/requestContext.mjs";
import { sanitizeInput } from "./middleware/sanitizeInput.mjs";
import { auditLog } from "./middleware/auditLog.mjs";
import { requestGuard } from "./middleware/requestGuard.mjs";
import { incMetric, renderPrometheusMetrics } from "./observability/telemetry.mjs";
import { getAiRoutingSnapshot, getLastSuccessfulLlmProvider, runAiSelfDiagnosis, validateAiStartupConfig } from "./ai-engine/index.mjs";
import { logWarn } from "./utils/logger.mjs";
import { requireAuth } from "./middleware/auth.mjs";
import { buildCookieOptions } from "./utils/cookiePolicy.mjs";
import { getGoogleAuthConfigStatus } from "../services/security-service/authService.mjs";
import { getMailHealth } from "./services/otpService.mjs";

const COOKIE_NAME = "neurobot_ss";
const ONE_WEEK = 60 * 60 * 24 * 7;
const PRODUCTION_FRONTEND_ORIGIN = "https://zerodayguardian-delta.vercel.app";
const SLOW_API_THRESHOLD_MS = 1500;
const setProbeNoStore = (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
};
const normalizeCorsOrigin = (value = "") => String(value || "").trim().replace(/\/+$/, "");
const isLocalLikeOrigin = (value = "") => /^(https?:\/\/)(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|::1)(:\d+)?$/i.test(normalizeCorsOrigin(value));
const isKnownVercelAppOrigin = (value = "") => {
  try {
    const { hostname, protocol } = new URL(normalizeCorsOrigin(value));
    return (
      protocol === "https:" &&
      /^(zerodayguardian|zeroday-guardian)(-[a-z0-9-]+)?\.vercel\.app$/i.test(hostname)
    );
  } catch {
    return false;
  }
};
const allowCorsOrigin = (origin, callback) => {
  if (!origin) {
    callback(null, true);
    return;
  }
  const normalizedOrigin = normalizeCorsOrigin(origin);
  // Always allow if explicitly configured
  if ((env.corsOrigins || []).includes(normalizedOrigin)) {
    callback(null, true);
    return;
  }
  if (isKnownVercelAppOrigin(normalizedOrigin)) {
    callback(null, true);
    return;
  }
  // Block localhost in production only if not explicitly allowed
  if (env.nodeEnv === "production" && isLocalLikeOrigin(normalizedOrigin)) {
    const error = new Error(`CORS blocked for localhost origin ${normalizedOrigin}`);
    error.status = 403;
    error.code = "cors_blocked";
    logWarn("CORS blocked for localhost origin", { origin: normalizedOrigin, allowedOrigins: env.corsOrigins || [] });
    callback(error);
    return;
  }
  const error = new Error(`CORS blocked for origin ${normalizedOrigin}`);
  error.status = 403;
  error.code = "cors_blocked";
  logWarn("CORS blocked for origin", { origin: normalizedOrigin, allowedOrigins: env.corsOrigins || [] });
  callback(error);
};

const buildBackendUrl = (req, path) => {
  const fallbackBase =
    env.backendPublicUrl ||
    env.corsOrigin ||
    env.appBaseUrl ||
    `http://localhost:${env.port || 8787}`;
  try {
    const proto = String(req.headers["x-forwarded-proto"] || req.protocol || "http");
    const host = String(req.headers["x-forwarded-host"] || req.headers.host || "");
    const base = host ? `${proto}://${host}` : fallbackBase;
    return new URL(path, `${String(base || "").replace(/\/+$/, "")}/`).toString();
  } catch {
    return `${String(fallbackBase || "").replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
  }
};
const buildPublicAuthPath = (req, suffix = "") => {
  const baseUrl = String(req.baseUrl || req.originalUrl || req.url || "");
  const useApiPrefix = baseUrl.startsWith("/api/auth");
  const normalizedSuffix = suffix.startsWith("/") ? suffix : `/${suffix}`;
  return `${useApiPrefix ? "/api/auth" : "/auth"}${normalizedSuffix}`;
};
const isLocalAuthUrl = (target = "") => {
  try {
    const hostname = new URL(String(target || "")).hostname.toLowerCase();
    return ["localhost", "127.0.0.1", "::1", "0.0.0.0"].includes(hostname);
  } catch {
    return false;
  }
};
const buildAuthProvidersPayload = (req) => {
  const googleAuth = getGoogleAuthConfigStatus();
  const startPath = buildPublicAuthPath(req, "/google");
  const callbackPath = buildPublicAuthPath(req, "/google/callback");
  const startUrl = buildBackendUrl(req, startPath);
  const callbackUrl = buildBackendUrl(req, callbackPath);
  const redirectUri = googleAuth.hasExplicitRedirectUri && !isLocalAuthUrl(googleAuth.redirectUri)
    ? googleAuth.redirectUri
    : callbackUrl;
  const googleAction = googleAuth.enabled
    ? ""
    : googleAuth.invalidKeys?.length
      ? "Fix invalid Google OAuth environment variables or remove them to keep Google sign-in disabled."
      : "Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in the backend environment to enable Google sign-in.";

  return {
    status: "ok",
    degraded: !googleAuth.enabled,
    message: googleAuth.enabled ? "" : "Google sign-in is disabled on the backend.",
    action: googleAction,
    providers: googleAuth.enabled ? ["google"] : [],
    google: {
      enabled: googleAuth.enabled,
      clientId: env.googleOauthClientId || "",
      backendFlow: googleAuth.enabled,
      popupFlow: googleAuth.enabled,
      startUrl: googleAuth.enabled ? startUrl : "",
      callbackUrl,
      redirectUri,
      frontendOrigin: env.appBaseUrl || "",
      authorizedOrigins: env.googleAuthorizedOrigins || [],
      missingKeys: googleAuth.missingKeys,
      invalidKeys: googleAuth.invalidKeys,
      action: googleAction,
    },
  };
};
const listRoutes = (app) => {
  const routes = [];
  const stack = app?._router?.stack || [];
  for (const layer of stack) {
    if (layer?.route?.path) {
      routes.push({
        path: layer.route.path,
        methods: Object.keys(layer.route.methods || {}).map((m) => m.toUpperCase()),
      });
      continue;
    }
    if (layer?.name === "router" && Array.isArray(layer?.handle?.stack)) {
      for (const subLayer of layer.handle.stack) {
        if (!subLayer?.route?.path) continue;
        routes.push({
          path: subLayer.route.path,
          methods: Object.keys(subLayer.route.methods || {}).map((m) => m.toUpperCase()),
        });
      }
    }
  }
  return routes;
};

const isChatStreamAvailable = (app) => listRoutes(app).some((route) => String(route.path || "").includes("/chat/stream"));
let lastChatbotHealthStatus = "unknown";
const CHATBOT_HEALTH_CACHE_MS = 5000;
const CHATBOT_HEALTH_TIMEOUT_MS = Math.max(
  1500,
  Math.min(5000, Number(env.llmMaxLatencyMs || env.llmCriticalTimeoutMs || 2200))
);
let chatbotHealthProbeInFlight = null;
let chatbotHealthCache = {
  expiresAt: 0,
  payload: {
    ready: false,
    rootCause: "unknown",
    provider: "",
    retryAfterSec: 0,
    generatedAt: null,
  },
};

const readChatbotLlmHealth = async () => {
  const now = Date.now();
  if (chatbotHealthCache.expiresAt > now) return chatbotHealthCache.payload;
  if (chatbotHealthProbeInFlight) return chatbotHealthProbeInFlight;

  chatbotHealthProbeInFlight = (async () => {
    // Keep the neurobot provider-chain diagnostics, but they no longer decide
    // status/model/llm_ready/reason. The chat path uses Groq, so readiness is
    // determined by a Groq probe (see checkGroqReadiness).
    let diagnostics = null;
    try {
      diagnostics = await runAiSelfDiagnosis({ timeoutMs: CHATBOT_HEALTH_TIMEOUT_MS });
    } catch {
      diagnostics = null;
    }
    let groqResult = { ok: false, reason: "groq_probe_failed" };
    try {
      groqResult = await checkGroqReadiness();
    } catch {
      groqResult = { ok: false, reason: "groq_probe_failed" };
    }
    const groqReady = groqResult?.ok === true;
    const neurobotProviders = Array.isArray(diagnostics?.config?.providers)
      ? diagnostics.config.providers.map((item) => item.provider).filter(Boolean)
      : [];
    const neurobotReady = neurobotProviders.length
      ? neurobotProviders.some((provider) => diagnostics?.providers?.[provider]?.endpoint?.ok === true)
      : Boolean(diagnostics);
    const neurobotProviderOrder = Array.isArray(env.activeProviderOrder) && env.activeProviderOrder.length
      ? env.activeProviderOrder
      : neurobotProviders;
    const lastAnsweredProvider = getLastSuccessfulLlmProvider() || null;
    const payload = {
      ready: groqReady || neurobotReady,
      rootCause: groqReady ? "none" : (neurobotReady ? "none" : String(groqResult?.reason || "groq_probe_failed")),
      provider: lastAnsweredProvider || (groqReady ? "groq" : ""),
      retryAfterSec: 0,
      fallbackReady: false,
      generatedAt: String(diagnostics?.generatedAt || new Date().toISOString()),
      neurobot: diagnostics,
      paths: {
        groq: { ready: groqReady, reason: groqReady ? "none" : String(groqResult?.reason || "groq_probe_failed"), route: "/api/ai/zorvix" },
        neurobot: {
          ready: neurobotReady,
          reason: neurobotReady ? "none" : String(diagnostics?.rootCause?.code || diagnostics?.rootCause || "local_fallback_available"),
          route: "/api/neurobot/chat and /api/neurobot/chat/stream",
          providerOrder: neurobotProviderOrder,
          lastAnsweredProvider,
        },
      },
    };
    chatbotHealthCache = {
      expiresAt: Date.now() + CHATBOT_HEALTH_CACHE_MS,
      payload,
    };
    return payload;
  })().finally(() => {
    chatbotHealthProbeInFlight = null;
  });

  return chatbotHealthProbeInFlight;
};

export const createApp = () => {
  const app = express();
  app.disable("x-powered-by");

  // Always trust proxy in production (Render, Vercel, etc. use reverse proxies)
  if (env.nodeEnv === "production") {
    app.set("trust proxy", 1);
  } else if (env.trustProxy) {
    app.set("trust proxy", 1);
  }
  if (env.nodeEnv === "production") {
    app.use((req, res, next) => {
      const proto = String(req.headers["x-forwarded-proto"] || req.protocol || "");
      if (proto.includes("https")) return next();
      const host = String(req.headers.host || "");
      const target = `https://${host}${req.originalUrl || "/"}`;
      res.status(426).json({ error: "HTTPS required", target });
    });
  }

  app.use(
    cors({
      origin: env.nodeEnv === "production"
        ? (origin, callback) => {
            if (!origin) {
              callback(null, true);
              return;
            }
            const normalizedOrigin = normalizeCorsOrigin(origin);
            // Allow explicitly configured origins
            if ((env.corsOrigins || []).includes(normalizedOrigin)) {
              callback(null, true);
              return;
            }
            // Allow production frontend origin
            if (normalizedOrigin === normalizeCorsOrigin(PRODUCTION_FRONTEND_ORIGIN)) {
              callback(null, true);
              return;
            }
            // Allow dynamic Vercel preview/deployment origins
            if (isKnownVercelAppOrigin(normalizedOrigin)) {
              callback(null, true);
              return;
            }
            const error = new Error(`CORS blocked for origin ${normalizedOrigin}`);
            error.status = 403;
            error.code = "cors_blocked";
            logWarn("CORS blocked for origin", { origin: normalizedOrigin, allowedOrigins: env.corsOrigins || [] });
            callback(error);
          }
        : allowCorsOrigin,
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token", "Cookie", "Last-Event-ID", "X-Request-Id", "baggage", "sentry-trace"],
      exposedHeaders: ["Set-Cookie", "X-Request-Id"],
      maxAge: 600,
      optionsSuccessStatus: 204,
    })
  );
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
      // OAuth popups (Firebase Google sign-in) need the opener relationship to survive
      // so the popup can post its result back and close cleanly. "same-origin" severs
      // that link and produces COOP warnings; "same-origin-allow-popups" keeps popups
      // working while still isolating cross-origin documents. Matches vercel.json.
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: "no-referrer" },
      frameguard: { action: "deny" },
      hsts: env.nodeEnv === "production" ? { maxAge: 15552000, includeSubDomains: true, preload: true } : false,
    })
  );
  app.use((req, res, next) => {
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
    res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
    res.setHeader("X-DNS-Prefetch-Control", "off");
    res.setHeader("Origin-Agent-Cluster", "?1");
    next();
  });
  app.use(cookieParser());
  app.use(requestContext);
  app.use(auditLog);
  app.use((req, res, next) => {
    const startedAt = Date.now();
    const originalEnd = res.end.bind(res);
    res.end = function patchedEnd(...args) {
      const durationMs = Date.now() - startedAt;
      if (!res.headersSent) {
        res.setHeader("X-Response-Time", `${durationMs}ms`);
      }
      return originalEnd(...args);
    };
    res.on("finish", () => {
      const durationMs = Date.now() - startedAt;
      if (durationMs > SLOW_API_THRESHOLD_MS && String(req.originalUrl || req.url || "").startsWith("/api")) {
        logWarn("Slow API request detected", {
          requestId: req.requestId,
          method: req.method,
          path: req.originalUrl || req.path,
          statusCode: res.statusCode,
          durationMs,
        });
      }
    });
    next();
  });
  app.use(
    compression({
      filter: (req, res) => {
        const contentType = String(res.getHeader("Content-Type") || "");
        if (contentType.includes("text/event-stream")) return false;
        if (req.path.endsWith("/chat/stream")) return false;
        return compression.filter(req, res);
      },
    })
  );
  // JSON limits come from config/limits.mjs. Chat routes carry base64 attachments,
  // so they get their own (still bounded) limit; everything else stays at 1mb.
  const defaultJsonParser = express.json({ limit: JSON_BODY_LIMIT });
  const chatJsonParser = express.json({ limit: CHAT_JSON_BODY_LIMIT });
  const isChatRoute = (path) => path === "/api/neurobot/chat" || path.startsWith("/api/neurobot/chat/");
  app.use((req, res, next) =>
    (isChatRoute(String(req.path || "")) ? chatJsonParser : defaultJsonParser)(req, res, next)
  );
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(issueCsrfToken);
  app.use(sanitizeInput);
  app.use(requestGuard);

  // ── Explicit CORS preflight catch-all ──
  app.options("*", (req, res) => {
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS,PATCH");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,X-CSRF-Token,Cookie,Last-Event-ID,X-Request-Id,baggage,sentry-trace");
    res.setHeader("Access-Control-Max-Age", "600");
    res.status(204).end();
  });

  app.use((req, res, next) => {
    const encrypted = req.cookies[COOKIE_NAME];
    const decrypted = encrypted ? decryptSessionToken(encrypted) : null;

    if (decrypted) {
      req.neurobotSessionId = decrypted;
      next();
      return;
    }

    const sessionId = createSessionId();
    const secureToken = encryptSessionToken(sessionId);
    req.neurobotSessionId = sessionId;
    res.cookie(COOKIE_NAME, secureToken, buildCookieOptions({
      maxAge: ONE_WEEK * 1000,
    }));
    next();
  });

  app.use(optionalAuth);
  app.get("/", (_req, res) => {
    res.type("text/plain").send("Backend Running 🚀");
  });
  app.get("/health", (req, res) =>
    res.json({ status: "ok", service: "zero-day-guardian-backend", requestId: req.requestId, ts: new Date().toISOString() })
  );
  app.get("/healthz", (req, res) =>
    res.json({ status: "ok", service: "zero-day-guardian-backend", requestId: req.requestId, ts: new Date().toISOString() })
  );
  app.get("/api", (req, res) => {
    res.json({
      status: "ok",
      message: "API online",
      requestId: req.requestId,
      ts: new Date().toISOString(),
    });
  });
  app.get("/api/health", (req, res) =>
    res.json({
      status: "ok",
      service: "zero-day-guardian-backend",
      requestId: req.requestId,
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV,
      version: "1.0.0",
      commit: process.env.RENDER_GIT_COMMIT || "unknown",
      branch: process.env.RENDER_GIT_BRANCH || "unknown",
      nodeVersion: process.version,
      auth: {
        google: getGoogleAuthConfigStatus()?.enabled === true,
        session: true,
      },
      cors: {
        origin: req.headers.origin || "",
        configured: env.corsOrigins || [],
      },
      memory: {
        heapUsed: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) / 100,
        heapTotal: Math.round((process.memoryUsage().heapTotal / 1024 / 1024) * 100) / 100,
      },
    })
  );
  app.get("/api/health/mail", (_req, res) => res.json({ status: "ok", ...getMailHealth() }));
  app.get("/api/health/chatbot", async (req, res) => {
    const startedAt = Date.now();
    const websocket = isChatStreamAvailable(app);
    const llmHealth = await readChatbotLlmHealth();
    const localFallbackActive = env.forceLocalFallback === true;
    const fallbackActive = localFallbackActive || llmHealth.fallbackReady === true;
    const llmReady = llmHealth.ready || fallbackActive;
    const latency = Math.max(0, Date.now() - startedAt);
    const status = !websocket ? "down" : llmReady ? "ok" : "degraded";
    const httpStatus = status === "down" ? 503 : 200;
    const model = status === "ok" ? "active" : "down";
    const reason = localFallbackActive ? "forced_local_fallback" : llmHealth.rootCause;
    const provider = localFallbackActive ? "local" : llmHealth.provider;
    const mode = localFallbackActive ? "local_fallback" : fallbackActive && !llmHealth.ready ? "fallback_active" : "primary_live";
    const summary =
      !websocket
        ? "Chat transport is unavailable."
        : mode === "primary_live"
          ? "Primary AI provider is active."
          : mode === "fallback_active"
            ? "Primary provider is unavailable, but fallback AI is active."
            : "Local fallback mode is active.";
    if (status !== "ok" && lastChatbotHealthStatus === "ok") {
      incMetric("chat_recovery_enter_total", 1, { source: "health_transition" });
    }
    if (status === "ok" && lastChatbotHealthStatus !== "ok" && lastChatbotHealthStatus !== "unknown") {
      incMetric("chat_recovery_restore_total", 1, { source: "health_transition" });
    }
    lastChatbotHealthStatus = status;
    if (status !== "ok") {
      logWarn("Chatbot health degraded", {
        requestId: req.requestId,
        websocket,
        llmReady,
        rootCause: reason,
        provider,
        latency,
      });
    }
    res.status(httpStatus).json({
      status,
      latency,
      model,
      websocket,
      llm_ready: llmReady,
      reason,
      provider,
      mode,
      paths: llmHealth.paths,
      groq: llmHealth.paths?.groq,
      neurobot_path: llmHealth.paths?.neurobot,
      groq_ready: llmHealth.paths?.groq?.ready,
      neurobot_ready: llmHealth.paths?.neurobot?.ready,
      fallback_ready: fallbackActive,
      summary,
      retryAfterSec: llmHealth.retryAfterSec,
      generatedAt: llmHealth.generatedAt,
      neurobot: llmHealth.neurobot,
    });
  });
  app.get("/api/ping", (req, res) => {
    res.json({
      status: "ok",
      message: "pong",
      origin: String(req.headers.origin || ""),
      requestId: req.requestId,
      ts: new Date().toISOString(),
    });
  });
  app.options("/api/ping", (_req, res) => {
    res.sendStatus(204);
  });
  app.get("/api/test", (req, res) => {
    res.json({
      status: "ok",
      message: "backend routing and middleware test successful",
      requestId: req.requestId,
      traceId: req.traceId || "",
      cors: {
        origin: String(req.headers.origin || ""),
        allowedOrigins: env.corsOrigins,
      },
      parser: {
        json: true,
        urlencoded: true,
      },
      ts: new Date().toISOString(),
    });
  });
  // Diagnostic echo endpoint — development only, never mounted in production.
  if (env.nodeEnv !== "production") {
    app.post("/api/test/echo", (req, res) => {
      res.json({
        status: "ok",
        requestId: req.requestId,
        body: req.body ?? null,
        ts: new Date().toISOString(),
      });
    });
  }
  app.get("/api/auth/providers", (req, res) => {
    res.json(buildAuthProvidersPayload(req));
  });
  app.get("/auth/providers", (req, res) => {
    res.json(buildAuthProvidersPayload(req));
  });
  app.get("/api/ai/health", setProbeNoStore, async (req, res, next) => {
    try {
      let configOk = true;
      let configIssues = [];
      try {
        validateAiStartupConfig();
      } catch (error) {
        configOk = false;
        configIssues = Array.isArray(error?.issues) ? error.issues : [{ code: "llm_config_invalid", severity: "error" }];
      }
      const diagnostics = await runAiSelfDiagnosis({
        timeoutMs: Math.max(1500, Math.min(30000, Number(req.query.timeoutMs || env.llmCriticalTimeoutMs))),
      });
      const healthy = configOk && diagnostics.rootCause?.ok === true;
      res.status(healthy ? 200 : 503).json({
        status: healthy ? "ok" : "degraded",
        requestId: req.requestId,
        configOk,
        configIssues,
        diagnostics,
      });
    } catch (error) {
      next(error);
    }
  });
  app.get("/api/routes", setProbeNoStore, allowOpsAccess, (_req, res) => {
    const routes = listRoutes(app);
    res.json({
      status: "ok",
      count: routes.length,
      routes,
    });
  });
  app.get("/api/neurobot/llm/status", setProbeNoStore, allowOpsAccess, async (_req, res, next) => {
    try {
      const snapshot = await getAiRoutingSnapshot();
      const providers = snapshot?.providers || snapshot;
      const queue = snapshot?.queue || null;
      res.json({
        status: "ok",
        generatedAt: new Date().toISOString(),
        routing: {
          mode: env.routingMode,
          llmMode: env.llmMode,
          primary: env.primaryProvider,
          fallback: env.fallbackProvider,
          priority: env.providerPriority,
        },
        providers,
        queue,
      });
    } catch (error) {
      next(error);
    }
  });
  app.get("/api/neurobot/llm/diagnostics", setProbeNoStore, allowOpsAccess, async (req, res, next) => {
    try {
      const timeoutMs = Math.max(800, Math.min(6000, Number(req.query.timeoutMs || 2200)));
      const diagnostics = await runAiSelfDiagnosis({ timeoutMs });
      res.status(diagnostics.rootCause.ok ? 200 : 503).json({
        status: diagnostics.rootCause.ok ? "ok" : "degraded",
        ...diagnostics,
      });
    } catch (error) {
      next(error);
    }
  });
  app.get("/api/metrics", setProbeNoStore, allowProbeAccess({ allowSecret: true }), (_req, res) => {
    res.type("text/plain").send(renderPrometheusMetrics());
  });
  app.get("/api/livez", setProbeNoStore, livezRateLimit, allowProbeAccess({ allowSecret: true }), async (_req, res) => {
    try {
      const { http, payload } = await getLiveness();
      res.status(http).json(payload);
    } catch {
      res.status(500).json({ status: "fatal", uptime: Math.floor(process.uptime()) });
    }
  });
  app.get(
    "/api/readyz",
    setProbeNoStore,
    readyzRateLimit,
    allowProbeAccess({ allowSecret: true }),
    async (_req, res) => {
    try {
      const { http, payload } = await getReadiness();
      res.status(http).json(payload);
    } catch {
      res.status(503).json({ status: "not_ready", db: "down", auth: "down", responseTime: 0 });
    }
    }
  );
  // Auth routes are already mounted at both /auth and /api/auth — verify/refresh work natively
  app.use("/auth", apiReadRateLimit, authRoutes);
  app.use("/api/auth", apiReadRateLimit, authRoutes);
  app.use("/mission", requireCsrf, requireAuth, mutationRateLimit, missionRoutes);
  app.use("/api/mission", requireCsrf, requireAuth, mutationRateLimit, missionRoutes);
  app.use("/user", requireCsrf, requireAuth, mutationRateLimit, productUserRoutes);
  app.use("/api/user", requireCsrf, requireAuth, mutationRateLimit, productUserRoutes);
  app.use("/api/users", requireCsrf, requireAuth, mutationRateLimit, userRoutes);
  // Telemetry endpoint — excluded from CSRF + auth to avoid 403 on analytics events
  // Debounced: batched silently, analytics only
  app.post("/api/intelligence/telemetry/event", (req, res) => {
    // Accept silently — analytics only, no auth/CSRF needed
    res.json({ status: "ok", result: { xpGain: 0, profile: null, intent: "learning", complexity: 0 } });
  });
  // Unknown telemetry sub-paths are not implemented: answer 404 instead of a fake "ok".
  app.use("/api/intelligence/telemetry", (req, res) => {
    res.status(404).json({ status: "error", code: "not_found" });
  });
  app.use("/api/notifications", requireCsrf, requireAuth, intelligenceRateLimit, notificationRoutes);
  app.use("/api/scans", requireCsrf, requireAuth, intelligenceRateLimit, scanRoutes);
  app.use("/api/osint", requireCsrf, requireAuth, osintRateLimit, osintRoutes);
  app.use("/api/dashboard", requireCsrf, requireAuth, intelligenceRateLimit, dashboardRoutes);
  app.use("/api/platform", requireCsrf, requireAuth, apiReadRateLimit, platformRoutes);
  // Labs routes — public endpoints (no auth required)
  app.use("/labs", labsRoutes);
  app.use("/api/labs", labsRoutes);
  app.use("/api/missions", requireCsrf, requireAuth, intelligenceRateLimit, missionsRoutes);
app.use("/api/progress", requireCsrf, requireAuth, intelligenceRateLimit, progressRoutes);
  // Course catalog and learning tracks are public, read-only content: no user
  // data is returned, and the Learn page has to work for signed-out visitors.
  // The route files apply optionalAuth so a session is still read when present.
  app.use("/api/courses", requireCsrf, intelligenceRateLimit, coursesRoutes);
  app.use("/api/lessons", requireCsrf, intelligenceRateLimit, lessonAssessmentRoutes);
  // Lesson progress lives on the server, keyed to the account: a learner who
  // clears the browser or changes device keeps what they did, and a completion
  // certificate has something the server itself wrote to stand on.
  app.use("/api/lesson-progress", requireCsrf, intelligenceRateLimit, lessonProgressRoutes);

  // The automated review is the record behind the READY label and the lesson
  // disclosure. It is run by the service, not by a browser: the route requires
  // LESSON_REVIEW_TOKEN and refuses when the server has none configured.
  app.use("/api/lesson-review", lessonReviewRoutes);

  // Completion certificates: issued only from checked work the server recorded, and
  // verifiable at a public address. It is a record of work done here, not a
  // certification or an accreditation, and the copy on every surface says so.
  app.use("/api/certificates", requireCsrf, intelligenceRateLimit, certificateRoutes);

  // Practice labs the server can check itself: a live DNS lookup and a hash
  // recomputed over the bytes it served. No sandbox, no client claims trusted.
  app.use("/api/practice-labs", requireCsrf, intelligenceRateLimit, practiceLabRoutes);
  // The daily report: counts the server can derive from rows it wrote, plus one
  // next action derived from what is unfinished. Zeros are returned honestly.
  app.use("/api/report", requireCsrf, intelligenceRateLimit, reportRoutes);
  app.use("/api/learning", requireCsrf, intelligenceRateLimit, learningRoutes);
  app.use("/recommendations", requireAuth, apiReadRateLimit, recommendationsRoutes);
  app.use("/api/recommendations", requireAuth, apiReadRateLimit, recommendationsRoutes);
  app.use("/api/adaptive", requireCsrf, requireAuth, intelligenceRateLimit, adaptiveRoutes);
  app.use("/mission-control", requireAuth, apiReadRateLimit, missionControlRoutes);
  app.use("/api/mission-control", requireAuth, apiReadRateLimit, missionControlRoutes);
  // Compliance / GDPR routes
  app.use("/api/compliance", requireAuth, complianceRoutes);
  // Port scan with persisted history — requires cookie auth
  app.use("/api/scan", requireCsrf, requireAuth, intelligenceRateLimit, scanHistoryRoutes);
  // Tool routes — require authentication to prevent abuse
  // Anonymous demo port scan: strict rate limit + SSRF guard inside the route.
  app.use("/api/tools/portscan/demo", portScanDemoRoutes);
  app.use("/api/tools/portscan", requireAuth, portScanRoutes);
  app.use("/api/tools/subdomains", requireAuth, subdomainRoutes);
  app.use("/api/tools/headers", requireAuth, httpHeaderRoutes);
  app.use("/api/tools/tlscert", requireAuth, tlsCertRoutes);
  app.use("/api/tools/dns", requireAuth, dnsRoutes);
  app.use("/api/tools/certtransparency", requireAuth, certTransparencyRoutes);
  app.use("/api/tools/robots", requireAuth, robotsSitemapRoutes);
  app.use("/api/tools/revdns", requireAuth, reverseDnsRoutes);
  app.use("/api/tools/email-headers", requireAuth, emailHeaderRoutes);
  app.use("/api/tools/rdap", requireAuth, rdapRoutes);
  app.use("/api/tools/geoip", requireAuth, geoipRoutes);
  // Debug routes — email status, test email, env check (no auth required).
  // Public diagnostic endpoints: mounted in development only, never in production.
  if (env.nodeEnv !== "production") {
    app.use("/api/debug", debugRoutes);
  }

  // Zorvix AI — public (rate-limited inside route) so unauthenticated students can use the mentor
  app.use("/api/ai/zorvix", zorvixAiRoutes);
  app.use("/api/neurobot/chat", chatRateLimit, chatAbuseDetection);
  app.use("/api/neurobot", requireCsrf, requireAuth, neurobotRateLimit, neurobotRoutes);
  app.use("/api/files", requireCsrf, requireAuth, fileUploadRateLimit, fileRoutes);
  // The news and blog feeds are public, read-only content for the public /blog page:
  // no user data, cached and rate-limited. Every other intelligence route stays gated.
  app.use("/api/intelligence", intelligenceRateLimit, publicIntelligenceRouter);
  app.use("/api/intelligence", requireCsrf, requireAuth, intelligenceRateLimit, intelligenceRoutes);
  app.use("/pyapi", requireCsrf, osintRateLimit, pyApiCompatRoutes);
  app.use("/api", (req, res) => {
    res.status(404).json({
      error: "API route not found",
      code: "api_not_found",
      requestId: req.requestId,
      path: req.originalUrl,
    });
  });
  app.use((req, res) => {
    res.status(404).json({
      error: "Route not found",
      code: "route_not_found",
      requestId: req.requestId,
      path: req.originalUrl,
    });
  });
  app.use(errorHandler);

  return app;
};
