/**
 * Shared OTP Service
 *
 * Provides OTP generation, in-memory storage, and Resend API email delivery.
 *
 * Used by:
 *  - authService.mjs (sendResetOtp / resetPassword)
 *  - scripts/otp-server.mjs (standalone OTP server)
 *  - OTP route handlers (mounted in app.mjs)
 */
import { Resend } from "resend";
import nodemailer from "nodemailer";
import { env } from "../config/env.mjs";
import { logInfo, logWarn } from "../utils/logger.mjs";

// ── In-memory OTP store ──
const otpStore = new Map();
const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const CLEANUP_INTERVAL_MS = 30_000;
let lastMailFailure = null;

// Start cleanup timer (non-blocking, allows process to exit)
setInterval(() => {
  const now = Date.now();
  for (const [email, entry] of otpStore.entries()) {
    if (!entry || Number(entry.expiresAt || 0) <= now) {
      otpStore.delete(email);
    }
  }
}, CLEANUP_INTERVAL_MS).unref();

// ── Helpers ──

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const normalizeEmail = (value = "") => String(value || "").trim().toLowerCase();

const isValidEmail = (value = "") => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const maskEmail = (value = "") => {
  const [local, domain] = String(value || "").split("@");
  if (!local || !domain) return value;
  const visibleLocal =
    local.length <= 2
      ? `${local[0] || "*"}*`
      : `${local.slice(0, 2)}${"*".repeat(Math.max(1, local.length - 2))}`;
  return `${visibleLocal}@${domain}`;
};

// Brevo is preferred when its API key and sender are set.
const brevoConfigured = () =>
  Boolean(env.brevoApiKey && env.brevoSenderEmail);

// Resend is used only when it is fully configured.
const resendConfigured = () =>
  Boolean(env.authEmailEnabled && env.resendApiKey && env.authEmailFrom);

// Gmail SMTP fallback. env.authEmailUser and env.authEmailAppPassword already
// fall back to GMAIL_USER / GMAIL_PASS in config/env.mjs.
const smtpConfigured = () =>
  Boolean(env.authEmailUser && env.authEmailAppPassword);

const mailConfigured = () => brevoConfigured() || resendConfigured() || smtpConfigured();

// ── Public API ──

/**
 * Generate and store an OTP for the given email.
 * Stores in both in-memory Map and (if available) the user's MongoDB document.
 *
 * @param {string} email
 * @returns {{ otp: string, expiresAt: number, expiresInMinutes: number }}
 */
export const createOtp = (email) => {
  const safeEmail = normalizeEmail(email);
  const otp = generateOtp();
  const expiresAt = Date.now() + OTP_EXPIRY_MS;
  const expiresInMinutes = Math.round(OTP_EXPIRY_MS / 60000);

  otpStore.set(safeEmail, { otp, expiresAt });

  logInfo("[OTP] Created OTP", {
    email: maskEmail(safeEmail),
    expiresInMinutes,
  });

  return { otp, expiresAt, expiresInMinutes };
};

/**
 * Verify an OTP for the given email.
 * Checks in-memory store first. On success, deletes the OTP from memory.
 *
 * @param {string} email
 * @param {string} otp
 * @returns {boolean} true if valid
 */
export const verifyOtp = (email, otp) => {
  const safeEmail = normalizeEmail(email);
  const safeOtp = String(otp || "").trim();

  const entry = otpStore.get(safeEmail);
  if (!entry) return false;

  if (Number(entry.expiresAt) <= Date.now()) {
    otpStore.delete(safeEmail);
    return false;
  }

  if (entry.otp !== safeOtp) return false;

  // Valid — consume the OTP
  otpStore.delete(safeEmail);
  return true;
};

/**
 * Get OTP expiry timestamp for an email (from in-memory store).
 * @param {string} email
 * @returns {number|null}
 */
export const getOtpExpiry = (email) => {
  const safeEmail = normalizeEmail(email);
  const entry = otpStore.get(safeEmail);
  return entry ? Number(entry.expiresAt) : null;
};

/**
 * Peek at the stored OTP (for development preview mode).
 * @param {string} email
 * @returns {string|null}
 */
export const peekOtp = (email) => {
  const safeEmail = normalizeEmail(email);
  const entry = otpStore.get(safeEmail);
  return entry ? entry.otp : null;
};

/**
 * Delete an OTP from memory (e.g., after reset completes via MongoDB path).
 * @param {string} email
 */
export const deleteOtp = (email) => {
  const safeEmail = normalizeEmail(email);
  otpStore.delete(safeEmail);
};

/**
 * Send an OTP email via Resend API.
 *
 * @param {string} email
 * @param {string} otp
 * @param {number} expiresInMinutes
 * @returns {Promise<void>}
 */
const recordMailFailure = (provider, providerStatus, reason) => {
  lastMailFailure = { provider, providerStatus, reason, at: new Date().toISOString() };
};

export const sendOtpEmail = async (email, otp, expiresInMinutes) => {
  const safeEmail = normalizeEmail(email);

  if (!mailConfigured()) {
    throw Object.assign(
      new Error("Email service is not configured"),
      { status: 500, code: "mail_not_configured" }
    );
  }

  const safeOtp = String(otp || "").trim();
  const fromName = env.authEmailFromName || "ZeroDay Guardian Security";
  const subject = "ZeroDay Guardian | Your verification code";
  const text = [
    "ZeroDay Guardian Security",
    "",
    `Your verification code is: ${safeOtp}`,
    `This code expires in ${expiresInMinutes} minutes.`,
    "",
    "Enter this code in the app to continue.",
    "If you did not request this code, you can safely ignore this email.",
    "",
    `${env.appBaseUrl}`,
  ].join("\n");
  const html = `
      <div style="margin:0;padding:24px;background:#f3f6fb;font-family:Arial,sans-serif;color:#0f172a">
        <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #dbe4f0;border-radius:16px;overflow:hidden">
          <div style="padding:20px 24px;background:linear-gradient(135deg,#0f172a,#0f766e);color:#ffffff">
            <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;opacity:.82">ZeroDay Guardian Security</div>
            <h2 style="margin:8px 0 0;font-size:22px;line-height:1.3">Your Verification Code</h2>
          </div>
          <div style="padding:24px">
            <p style="margin:0 0 14px;font-size:14px;line-height:1.6">Use the verification code below to continue.</p>
            <div style="margin:18px 0;padding:18px;border:1px dashed #94a3b8;border-radius:14px;background:#f8fafc;text-align:center">
              <div style="font-size:30px;font-weight:700;letter-spacing:8px;color:#0f172a">${safeOtp}</div>
            </div>
            <p style="margin:0 0 10px;font-size:14px;line-height:1.6">This code expires in <strong>${expiresInMinutes} minutes</strong>.</p>
            <p style="margin:0 0 10px;font-size:14px;line-height:1.6">If you did not request this code, you can safely ignore this email.</p>
            <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:#475569">Requested from ZeroDay Guardian Security</p>
          </div>
        </div>
      </div>`.trim();

  // ── Brevo transactional API (preferred when configured) ──
  if (brevoConfigured()) {
    const brevoSenderName = "ZeroDayGuardian";
    const brevoSenderEmail = env.brevoSenderEmail;

    logInfo("[OTP] Sending OTP email via Brevo", {
      provider: "brevo",
      email: maskEmail(safeEmail),
      expiresInMinutes,
    });

    let brevoStatus = null;
    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": env.brevoApiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: brevoSenderName, email: brevoSenderEmail },
          to: [{ email: safeEmail }],
          subject,
          textContent: text,
          htmlContent: html,
        }),
      });
      brevoStatus = response.status;

      if (!response.ok) {
        const errorBody = await response.text().catch(() => "");
        throw new Error(`Brevo API error ${response.status}: ${String(errorBody).slice(0, 300)}`);
      }

      const data = await response.json().catch(() => ({}));
      logInfo("[OTP] Email sent successfully via Brevo", {
        provider: "brevo",
        status: brevoStatus,
        email: maskEmail(safeEmail),
        messageId: data?.messageId,
      });
    } catch (sendError) {
      logWarn("[OTP] Brevo email delivery failed", {
        provider: "brevo",
        status: brevoStatus,
        email: maskEmail(safeEmail),
        message: String(sendError?.message || "unknown_error"),
      });
      console.error("[OTP] Brevo delivery error:", JSON.stringify({
        provider: "brevo",
        status: brevoStatus,
        message: String(sendError?.message || "unknown_error"),
      }));
      throw sendError;
    }
    return;
  }

  // ── Gmail SMTP fallback (used when Brevo and Resend are not configured) ──
  if (!resendConfigured()) {
    const smtpUser = env.authEmailUser;
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: env.authEmailAppPassword,
      },
    });

    logInfo("[OTP] Sending OTP email via Gmail SMTP", {
      email: maskEmail(safeEmail),
      expiresInMinutes,
    });

    try {
      const info = await transporter.sendMail({
        from: `${fromName} <${smtpUser}>`,
        to: safeEmail,
        subject,
        text,
        html,
      });

      logInfo("[OTP] Email sent successfully via Gmail SMTP", {
        email: maskEmail(safeEmail),
        messageId: info?.messageId,
      });
    } catch (sendError) {
      logWarn("[OTP] Gmail SMTP email delivery failed", {
        email: maskEmail(safeEmail),
        message: String(sendError?.message || "unknown_error"),
        code: String(sendError?.code || ""),
      });
      console.error("[OTP] Gmail SMTP delivery error:", JSON.stringify({
        message: String(sendError?.message || "unknown_error"),
        code: String(sendError?.code || ""),
      }));
      throw sendError;
    }
    return;
  }

  const resend = new Resend(env.resendApiKey);
  const fromAddress = env.resendFromEmail || env.authEmailFrom || "onboarding@resend.dev";

  logInfo("[OTP] Sending OTP email via Resend", {
    email: maskEmail(safeEmail),
    expiresInMinutes,
  });

  try {
    const { data, error } = await resend.emails.send({
      from: `${fromName} <${fromAddress}>`,
      to: [safeEmail],
      subject,
      text,
      html,
    });

    if (error) {
      throw Object.assign(new Error(error.message), {
        code: error.name || "resend_error",
      });
    }

    logInfo("[OTP] Email sent successfully via Resend", {
      email: maskEmail(safeEmail),
      messageId: data?.id,
    });
  } catch (sendError) {
    logWarn("[OTP] Resend email delivery failed", {
      email: maskEmail(safeEmail),
      message: String(sendError?.message || "unknown_error"),
      code: String(sendError?.code || ""),
    });
    console.error("[OTP] Resend delivery error:", JSON.stringify({
      message: String(sendError?.message || "unknown_error"),
      code: String(sendError?.code || ""),
    }));
    throw sendError;
  }
};

/**
 * Check if email service is configured for sending emails.
 * @returns {boolean}
 */
export const getMailHealth = () => ({
  configured: mailConfigured(),
  providers: {
    brevo: brevoConfigured(),
    resend: resendConfigured(),
    smtp: smtpConfigured(),
  },
  lastFailure: lastMailFailure,
});

export const isMailConfigured = () => mailConfigured();

/**
 * Express route handler: POST /send
 * Generates OTP, stores in memory, sends via email.
 */
export const sendOtpHandler = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!isValidEmail(email)) {
    res.status(400).json({ status: "error", message: "Valid email is required." });
    return;
  }

  // ── Crash-safe env var guard ──
  if (!mailConfigured()) {
    const missing = "SMTP (AUTH_EMAIL_USER + AUTH_EMAIL_APP_PASSWORD) or Resend (RESEND_API_KEY + AUTH_EMAIL_FROM)";
    console.error("[OTP] ❌ [CRITICAL] Missing Email Environment Variables: " + missing);
    if (env.authOtpPreviewEnabled) {
      const { otp, expiresInMinutes } = createOtp(email);
      logWarn("[OTP] Email not configured — returning OTP in preview mode", {
        email: maskEmail(email),
        delivery: "preview",
      });
      res.json({
        status: "ok",
        sent: false,
        delivery: "preview",
        destination: maskEmail(email),
        expiresInMinutes,
        message: `Email service is not configured. OTP would have been sent to ${maskEmail(email)}.`,
        otp,
      });
      return;
    }
    res.status(503).json({
      status: "error",
      code: "mail_not_configured",
      message: "Email service is temporarily unavailable due to misconfiguration.",
    });
    return;
  }

  const { otp, expiresInMinutes } = createOtp(email);

  const result = await sendOtpEmail(email, otp, expiresInMinutes);
  if (result?.sent) {
    res.json({
      status: "ok",
      sent: true,
      delivery: "email",
      destination: maskEmail(email),
      expiresInMinutes,
      message: "Verification code sent successfully.",
      provider: result.provider,
      providerStatus: result.providerStatus,
    });
    return;
  }
  logWarn("[OTP] Email delivery failed — returning error to client", {
    email: maskEmail(email),
    provider: result?.provider,
    providerStatus: result?.providerStatus,
    reason: result?.reason,
  });
  console.error("[OTP] Email delivery error:", JSON.stringify({
    provider: result?.provider,
    providerStatus: result?.providerStatus,
    reason: result?.reason,
  }));

  deleteOtp(email);
  res.status(502).json({
    status: "error",
    message: "Failed to send verification email.",
    code: "mail_delivery_failed",
    emailSent: false,
    reason: result?.reason || "unknown_error",
    provider: result?.provider,
    providerStatus: result?.providerStatus,
  });
};

/**
 * Express route handler: POST /verify
 * Validates OTP against in-memory store.
 */
export const verifyOtpHandler = (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const otp = String(req.body?.otp || "").trim();

  if (!isValidEmail(email) || !/^\d{6}$/.test(otp)) {
    res.status(400).json({ status: "error", message: "Valid email and 6-digit OTP are required." });
    return;
  }

  const valid = verifyOtp(email, otp);
  if (!valid) {
    res.status(400).json({ status: "error", message: "Invalid or expired OTP." });
    return;
  }

  res.json({ status: "ok", message: "OTP verified successfully." });
};

/**
 * Express route handler: GET /health
 */
export const otpHealthHandler = (_req, res) => {
  res.json({ status: "ok", activeOtps: otpStore.size, mailConfigured: isMailConfigured() });
};

/**
 * Get the number of active OTPs in memory.
 * @returns {number}
 */
export const getActiveOtpCount = () => otpStore.size;