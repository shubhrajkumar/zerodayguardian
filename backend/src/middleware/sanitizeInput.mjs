import { sanitizeText } from "../utils/security.mjs";

// sanitizeText collapses every run of whitespace into one space and cuts at
// 4000 characters. That is right for names, subjects and search terms, and
// wrong for the routes whose input is a document:
//  - the email header tool reads a pasted header block, where line breaks and
//    tabs are the structure;
//  - a lesson answer or an evidence submission may be up to 20000 characters
//    by its own schema, so flattening and cutting it before the grader sees it
//    can lose a required point or a submitted value.
// Those paths keep their body untouched. They do no HTML and no shell work;
// the answer routes only compare text and store the submission, and the client
// renders every value as text.
const RAW_BODY_PATHS = ["/api/tools/email-headers"];
const RAW_BODY_PATTERNS = [/^\/api\/lessons\/[^/]+\/[^/]+\/(answer|evidence)$/];

const isRawBodyPath = (req) => {
  const path = String(req?.path || req?.originalUrl || "");
  const [pathname] = path.split("?");
  if (RAW_BODY_PATHS.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) return true;
  return RAW_BODY_PATTERNS.some((pattern) => pattern.test(pathname));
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
