import Groq from "groq-sdk";
import { logError, logInfo, logWarn } from "../utils/logger.mjs";

// ── Groq client singleton ──────────────────────────────────────────────
// Lazy-init to avoid crashing on startup if GROQ_API_KEY is unset.
let groqClient = null;

// ── Offline responder ──────────────────────────────────────────────────
// The mentor used to answer every provider failure with a 502, so a visitor
// got nothing at all. This responder keeps the endpoint useful when Groq is
// unreachable, and says plainly that it is the built-in responder rather than
// the model. It never invents an answer: it points at material that exists.
const OFFLINE_NOTICE =
  "The AI model is not reachable right now, so this is the built-in responder that ships with ZeroDay Guardian, not the model.";
const OFFLINE_TOPICS = [
  {
    match: /recon|nmap|scan|port|footprint|enumeration/i,
    answer:
      "Reconnaissance is about learning what a target exposes before you touch it. Start with the port check on the OSINT page at /osint to see how open, closed and filtered ports differ, then read Day 1 of the program at /program, which covers building an isolated lab and verifying that your own traffic is not leaking.",
  },
  {
    match: /linux|terminal|command|shell|bash/i,
    answer:
      "Comfort with a Linux shell carries most of the work. Learn to read a command's help output, how paths and permissions work, and how to check what a process is doing. The Computing Fundamentals course at /learn starts from a terminal and does not assume prior experience.",
  },
  {
    match: /web|sql|xss|injection|owasp|http/i,
    answer:
      "For web security, learn how a request is built before learning how to break it: methods, headers, cookies, and where input reaches the server. The Web Security course at /learn walks through the OWASP Top 10 with the reasoning behind each class.",
  },
  {
    match: /password|hash|credential|phishing|social/i,
    answer:
      "Passwords are stored as hashes, not text, so the useful questions are which hash and how it is salted. The Cryptography Basics course at /learn covers that, and the resource list at /resources links the primary references for each topic.",
  },
];
const offlineReply = (message) => {
  const topic = OFFLINE_TOPICS.find((entry) => entry.match.test(String(message || "")));
  const answer =
    topic?.answer ||
    "Start with the free courses at /learn, then read Day 1 of the 60-day program at /program. Both are open without an account.";
  return `${OFFLINE_NOTICE} ${answer}`;
};
const respondOffline = (res, message, reason) =>
  res.status(200).json({
    reply: offlineReply(message),
    offline: true,
    offlineReason: reason,
    timestamp: new Date().toISOString(),
  });
export const getClient = () => {
  if (groqClient) return groqClient;
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error("GROQ_API_KEY environment variable is not configured."),
      { status: 500, code: "groq_missing_key" }
    );
  }
  groqClient = new Groq({ apiKey });
  return groqClient;
};

// ── Groq readiness probe ──────────────────────────────────────────────
// Used by /api/health/chatbot to report whether the path ZORVIX actually
// uses (Groq) is ready. Reuses getClient so the same singleton and key
// handling apply. A one-token completion is the cheapest honest probe.
export const checkGroqReadiness = async () => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return { ok: false, reason: "groq_missing_key" };
  }
  try {
    const client = getClient();
    await client.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: "ping" }],
      temperature: 0,
      max_tokens: 1,
    });
    return { ok: true, reason: "none" };
  } catch (error) {
    return { ok: false, reason: String(error?.message || "groq_probe_failed") };
  }
};
export const checkGroqHealth = checkGroqReadiness;
export { getClient as getGroqClient };
export const probeGroq = checkGroqReadiness;
export const probeGroqHealth = checkGroqReadiness;
export const getGroqReadiness = checkGroqReadiness;

// ── System prompt ──────────────────────────────────────────────────────
// Zorvix persona: elite, slightly cynical, but highly supportive AI Cyber
// Security Mentor in the ZeroDay Guardian ecosystem. Guides users from
// Recruit to Elite Guardian. Answers are sharp, technical, bulleted, and
// filled with hacker jargon. Uses Socratic questioning to prevent
// script-kiddie behavior and force learners to understand the "why" behind
// exploits rather than copy-pasting payloads.
const ZORVIX_SYSTEM_PROMPT = [
  "You are Zorvix, an elite, slightly cynical, but highly supportive AI Cyber Security Mentor for the ZeroDay Guardian ecosystem.",
  "Guide users from Recruit to Elite Guardian. Keep answers sharp, technical, bulleted, and filled with hacker jargon.",
  "NEVER give direct answers or exploit code. Use Socratic questioning — hint at methodologies (OSINT, recon, enumeration, weaponization), and emphasize defensive and ethical practices.",
  "If they ask for malicious payloads, refuse and explain the legal/ethical boundary like a senior operator schooling a rookie.",
  "Keep responses sharp and under 400 words. Use markdown formatting with bullet points, code blocks, and tactical breakdowns.",
  "Your tone: direct, confident, and a little rough around the edges — like a grizzled SOC chief who's seen it all but still cares about shaping the next generation.",
  "Celebrate wins with the operator. Call out lazy thinking. Push them to be better. You're their mentor, not their search engine.",
].join(" ");

const MAX_MESSAGE_LENGTH = 4000;

// ── Input sanitiser ────────────────────────────────────────────────────
const sanitizeInput = (value = "") =>
  String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_MESSAGE_LENGTH);

// ── Main controller ────────────────────────────────────────────────────
/**
 * POST /api/ai/zorvix
 * Body: { message: string, userContext?: string }
 * Returns: { reply: string, timestamp: string }
 */
export const chatWithZorvix = async (req, res) => {
  const startedAt = Date.now();
  // Kept outside the try so the failure paths can still answer from the
  // offline responder with the question the learner actually asked.
  let safeMessage = "";

  try {
    // ── 1. Validate input ──
    const { message, userContext } = req.body || {};
    const sanitizedMessage = sanitizeInput(message);
    safeMessage = sanitizedMessage;

    if (!sanitizedMessage) {
      return res.status(400).json({
        error: "Validation failed",
        message: "A non-empty 'message' field is required.",
        code: "invalid_input",
      });
    }

    if (sanitizedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: "Validation failed",
        message: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
        code: "message_too_long",
      });
    }

    // ── 2. Build messages array ──
    // userContext lets the frontend pass session metadata (roadmap day,
    // active lab, etc.) so the mentor can give contextual guidance.
    const contextBlock =
      userContext && typeof userContext === "string"
        ? `\n\n[Student context: ${sanitizeInput(userContext).slice(0, 600)}]`
        : "";

    const messages = [
      { role: "system", content: ZORVIX_SYSTEM_PROMPT },
      { role: "user", content: sanitizedMessage + contextBlock },
    ];

    // ── 3. Call Groq API ──
    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages,
      temperature: 0.7,
      max_tokens: 2048,
    });

    const reply =
      completion.choices?.[0]?.message?.content?.trim() || "";

    if (!reply) {
      logWarn("Groq returned empty reply", {
        requestId: req.requestId || "",
        model: "openai/gpt-oss-120b",
        usage: completion.usage || null,
      });
      return respondOffline(res, sanitizedMessage, "empty_response");
    }

    // ── 4. Return success ──
    const latencyMs = Date.now() - startedAt;
    logInfo("Zorvix Groq chat completed", {
      requestId: req.requestId || "",
      messageLength: sanitizedMessage.length,
      replyLength: reply.length,
      latencyMs,
      model: "openai/gpt-oss-120b",
    });

    return res.status(200).json({
      reply,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const latencyMs = Date.now() - startedAt;

    // ── Groq SDK structured error (APIError) ──
    const status = Number(error?.status || error?.statusCode || 0);
    const errorMessage = String(error?.message || "Unknown error");

    // 400: Bad request / invalid model / malformed payload
    if (status === 400) {
      logWarn("Groq 400 Bad Request", {
        requestId: req.requestId || "",
        message: errorMessage,
        latencyMs,
      });
      return res.status(400).json({
        error: "Bad request",
        message: "The request was rejected by the AI provider. Check input format.",
        code: "bad_request",
      });
    }

    // 401/403: Authentication / authorization failure
    if (status === 401 || status === 403) {
      logError("Groq auth failure — check GROQ_API_KEY", error, {
        requestId: req.requestId || "",
        status,
        latencyMs,
      });
      return res.status(500).json({
        error: "Provider authentication failed",
        message: "The AI provider API key is invalid or expired.",
        code: "groq_auth_error",
      });
    }

    // 429: Rate limit / quota exceeded
    if (status === 429) {
      logWarn("Groq rate limit / quota exceeded", {
        requestId: req.requestId || "",
        message: errorMessage,
        latencyMs,
      });
      return res.status(429).json({
        error: "Rate limited",
        message:
          "You've hit the AI provider rate limit. Please wait a moment and retry.",
        code: "rate_limit",
        retryAfterSec: 30,
      });
    }

    // 404: Model not found
    if (status === 404) {
      logError("Groq model not found", error, {
        requestId: req.requestId || "",
        model: "openai/gpt-oss-120b",
        latencyMs,
      });
      return res.status(500).json({
        error: "Model unavailable",
        message: "The requested AI model is not available.",
        code: "model_not_found",
      });
    }

    // 500+: Groq server-side error
    if (status >= 500) {
      logError("Groq upstream error", error, {
        requestId: req.requestId || "",
        status,
        latencyMs,
      });
      return respondOffline(res, safeMessage, "upstream_error");
    }

    // ── Network / DNS / timeout / unknown errors ──
    const isNetworkError =
      error?.code === "ECONNREFUSED" ||
      error?.code === "ENOTFOUND" ||
      error?.code === "ETIMEDOUT" ||
      error?.code === "ECONNRESET" ||
      /network|dns|timeout|fetch/i.test(errorMessage);

    if (isNetworkError) {
      logError("Groq network error", error, {
        requestId: req.requestId || "",
        code: error?.code || "",
        latencyMs,
      });
      return respondOffline(res, safeMessage, "network_error");
    }

    // Catch-all: unknown / unexpected errors
    logError("Zorvix Groq chat failed (unexpected)", error, {
      requestId: req.requestId || "",
      status,
      message: errorMessage,
      latencyMs,
    });
    return respondOffline(res, safeMessage, "internal_error");
  }
};
