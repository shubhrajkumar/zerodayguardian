// Evidence the server can actually check.
//
// A lesson can ask for a value the server recomputes itself: the SHA-256 of a given
// text, its byte length, its base64. The learner submits the value; the server works
// out the expected one from the lesson definition and compares. Nothing is trusted
// from the browser and no network or key is involved.
//
// When a lesson asks for evidence of any other kind, this module says so and the
// route falls back to storing the text as YOUR OWN WORD. It never returns a pass for
// something it did not check.
import crypto from "node:crypto";

export const CHECKABLE_KINDS = ["computed_value"];

const normalise = (value, mode) => {
  const text = String(value == null ? "" : value).trim();
  return mode === "lower_trim" ? text.toLowerCase() : text;
};

// Editors add a trailing newline whether you want one or not, so a check that asks
// for the size or hash of a typed text accepts the text with and without it.
export const expectedValues = (check = {}) => {
  const primary = computeExpected(check);
  if (primary == null) return [];
  if (check.acceptTrailingNewline !== true) return [primary];
  const withNewline = computeExpected({ ...check, input: `${String(check.input == null ? "" : check.input)}\n` });
  return withNewline && withNewline !== primary ? [primary, withNewline] : [primary];
};

export const computeExpected = (check = {}) => {
  const operation = String(check.operation || "").toLowerCase();
  const input = String(check.input == null ? "" : check.input);

  if (operation === "sha256") return crypto.createHash("sha256").update(input, "utf8").digest("hex");
  if (operation === "sha1") return crypto.createHash("sha1").update(input, "utf8").digest("hex");
  if (operation === "md5") return crypto.createHash("md5").update(input, "utf8").digest("hex");
  if (operation === "byte_length") return String(Buffer.byteLength(input, "utf8"));
  if (operation === "base64") return Buffer.from(input, "utf8").toString("base64");
  return null;
};

/**
 * @returns {{ checkable: boolean, correct?: boolean, expected?: string, error?: string }}
 */
export const checkEvidence = (evidence = {}, response) => {
  if (!evidence || evidence.kind !== "computed_value") return { checkable: false };
  const check = evidence.check || {};
  const expectedList = expectedValues(check);
  if (!expectedList.length) return { checkable: false, error: "check_unavailable" };
  if (typeof response !== "string" || !response.trim()) return { checkable: true, correct: false, error: "invalid_submission" };

  const mode = String(check.normalise || "lower_trim");
  const given = normalise(response, mode);
  const matched = expectedList.find((expected) => normalise(expected, mode) === given);
  return { checkable: true, correct: Boolean(matched), expected: matched };
};
