/**
 * Single source of truth for request and upload size limits.
 *
 * Before this file the limits disagreed:
 *   - express.json was 1mb for every route
 *   - chat attachments were validated against 25mb
 *   - multer accepted 40mb
 * A 2mb chat attachment (the client's own cap) therefore died at the 1mb JSON
 * parser, and the 25mb chat limit could never be reached.
 */

const MB = 1024 * 1024;

/** Largest file accepted by the authenticated upload route (multer). */
export const MAX_UPLOAD_BYTES = 25 * MB;

/** Largest image the chat pipeline keeps before compressing it. */
export const MAX_IMAGE_BYTES = 5 * MB;

/**
 * Largest attachment accepted on the chat routes. Matches the client cap in
 * src/components/Zorvix.tsx (MAX_ATTACHMENT_BYTES = 2_000_000).
 */
export const MAX_CHAT_ATTACHMENT_BYTES = 2 * MB;

/** Default JSON body limit for every route. */
export const JSON_BODY_LIMIT = "1mb";

/**
 * JSON body limit for the chat routes. Base64 inflates a payload by about 4/3,
 * so a 2mb attachment needs roughly 2.7mb of JSON plus the message envelope.
 */
export const CHAT_JSON_BODY_LIMIT = "4mb";

/** Human-readable label used in error copy. */
export const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0MB";
  const mb = bytes / MB;
  return `${mb >= 1 ? Math.round(mb) : mb.toFixed(1)}MB`;
};
