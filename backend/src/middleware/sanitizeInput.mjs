import { sanitizeText } from "../utils/security.mjs";

// sanitizeText collapses every run of whitespace into one space and cuts at
// 4000 characters. That is right for names, subjects and search terms, and
// wrong for the one route whose input is a document: the email header tool
// reads a pasted header block, where line breaks and tabs are the structure.
// Those paths keep their body untouched; they do no database writes, no HTML
// and no shell work, they only parse text and compare fields, and the client
// renders every value as text.
const RAW_BODY_PATHS = ["/api/tools/email-headers"];

const isRawBodyPath = (req) => {
  const path = String(req?.path || req?.originalUrl || "");
  return RAW_BODY_PATHS.some((prefix) => path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`));
};

const cleanValue = (value) => {
  if (typeof value === "string") return sanitizeText(value);
  if (Array.isArray(value)) return value.map((entry) => cleanValue(entry));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, cleanValue(entry)]));
  }
  return value;
};

export const sanitizeInput = (req, _res, next) => {
  if (req.body && typeof req.body === "object" && !isRawBodyPath(req)) req.body = cleanValue(req.body);
  if (req.query && typeof req.query === "object") req.query = cleanValue(req.query);
  next();
};
