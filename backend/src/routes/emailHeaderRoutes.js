import { Router } from "express";
import rateLimit from "express-rate-limit";
import { analyseEmailHeaders } from "../services/emailHeaders.mjs";

const router = Router();

const headerRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  keyGenerator: (req) => req.ip || req.connection?.remoteAddress || "unknown",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      status: "error",
      code: "email_header_rate_limited",
      error: "Too many header analyses. Please wait and retry.",
    });
  },
});

// Nothing is fetched here: the analysis runs on the header block the caller pastes,
// so there is no target to guard and no way for this route to reach the network.
router.post("/", headerRateLimit, (req, res) => {
  const raw = typeof req.body?.headers === "string" ? req.body.headers : typeof req.body?.raw === "string" ? req.body.raw : "";
  if (!raw.trim()) {
    return res.status(400).json({
      status: "error",
      code: "missing_headers",
      error: "Paste the message headers in the headers field.",
    });
  }
  try {
    return res.json({ status: "ok", source: "pasted headers", ...analyseEmailHeaders(raw) });
  } catch (error) {
    if (error?.code === "empty_input") {
      return res.status(400).json({ status: "error", code: "missing_headers", error: "Paste the message headers in the headers field." });
    }
    if (error?.code === "too_large") {
      return res.status(413).json({ status: "error", code: "headers_too_large", error: "That header block is over 64 KB. Paste the headers only, not the whole message." });
    }
    if (error?.code === "no_headers") {
      return res.status(400).json({ status: "error", code: "no_headers_found", error: "No header lines were found in that text. Paste the block above the message body, with one field per line." });
    }
    return res.status(500).json({ status: "error", code: "analysis_failed", error: "The headers could not be analysed." });
  }
});

export default router;
