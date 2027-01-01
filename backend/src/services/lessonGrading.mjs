// Answer grading, in one place and free of express, mongoose and any session.
//
// The route calls this; nothing else may decide whether an answer is right. It is
// a plain module so the decisions can be run and checked directly with node.
//
// Every result is { ok: true, correct } or { ok: false, error }, where error is one
// of unknown_question, not_graded or invalid_submission. The caller maps those to
// HTTP codes; this file never decides a status code.

export const normalize = (value) => String(value || "").trim().toLowerCase().replace(/\s+/g, " ");

// Long answers are matched on the points the lesson says an answer must contain,
// never on the exact wording. Punctuation is dropped and words are compared as
// whole tokens, so "the CPU" and "cpu," match the same point.
export const normalizeWords = (value) =>
  ` ${String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;

const pointFound = (response, point = {}) => {
  const phrases = [point.text, ...(point.anyOf || [])].map(normalizeWords).filter((phrase) => phrase.trim().length > 1);
  const haystack = normalizeWords(response);
  return phrases.some((phrase) => haystack.includes(phrase));
};

/**
 * @param {object} question the question with its answer key
 * @param {unknown} response what the learner submitted
 */
// Graders are looked up by name so another implementation can be registered behind
// the same interface later (a Gemini grader, for example). Point matching is the
// default and the only one registered without a key: it needs no network and no
// per-check cost. A grader that throws, times out or cannot produce a verdict falls
// back to point matching rather than passing the answer.
const graders = new Map();

export const registerGrader = (method, grader) => {
  if (typeof grader === "function") graders.set(String(method), grader);
  return graders.has(String(method));
};

export const listGraders = () => [...graders.keys()];

const requiredPointsGrader = (question, response) => {
  if (typeof response !== "string") return { ok: false, error: "invalid_submission" };
  const points = Array.isArray(question.requiredPoints)
    ? question.requiredPoints.filter((point) => point && (point.text || (point.anyOf || []).length))
    : [];
  if (!points.length) return { ok: false, error: "answer_key_unavailable" };
  if (!response.trim()) return { ok: false, error: "invalid_submission" };

  const found = points.filter((point) => pointFound(response, point)).map((point) => ({ id: point.id || "", text: point.text || "" }));
  const missing = points.filter((point) => !pointFound(response, point)).map((point) => ({ id: point.id || "", text: point.text || "" }));
  const required = Number(question.minPointsToPass) > 0 ? Number(question.minPointsToPass) : points.length;

  return {
    ok: true,
    correct: found.length >= required,
    partial: { found: found.length, total: points.length },
    found,
    missing,
    method: "required_points",
  };
};

registerGrader("required_points", requiredPointsGrader);

export const gradeAnswer = async (question = {}, response) => {
  if (!question || !question.id) return { ok: false, error: "unknown_question" };
  if (question.label !== "checked_by_site") return { ok: false, error: "not_graded" };

  const type = question.type || "single_choice";

  if (type === "short_answer") {
    if (typeof response !== "string" && !Array.isArray(response)) return { ok: false, error: "invalid_submission" };
    const given = normalize(Array.isArray(response) ? response[0] : response);
    if (!given) return { ok: false, error: "invalid_submission" };
    const accepted = (question.acceptedAnswers || []).map(normalize).filter(Boolean);
    if (!accepted.length) return { ok: false, error: "answer_key_unavailable" };
    return { ok: true, correct: accepted.some((answer) => answer === given) };
  }

  if (type === "long_answer") {
    const requested = String(question?.grading?.method || "required_points");
    const grader = graders.get(requested) || graders.get("required_points");
    let verdict = null;
    try {
      // A grader may be synchronous (point matching) or asynchronous (a network
      // grader). Awaiting both keeps one code path.
      verdict = await grader(question, response);
    } catch {
      verdict = null;
    }
    if (!verdict || typeof verdict !== "object" || typeof verdict.ok !== "boolean") verdict = null;
    if (!verdict || verdict.ok === false) {
      if (requested !== "required_points") {
        const fallback = requiredPointsGrader(question, response);
        if (fallback && fallback.ok) return { ...fallback, fellBackFrom: requested };
        return fallback;
      }
      return verdict || { ok: false, error: "grader_unavailable" };
    }
    return { ...verdict, method: verdict.method || requested };
  }

  if (type === "multi_choice") {
    if (!Array.isArray(response)) return { ok: false, error: "invalid_submission" };
    const given = [...new Set(response.map(String))].sort();
    const expected = [...new Set((question.correctOptionIds || []).map(String))].sort();
    if (!expected.length) return { ok: false, error: "answer_key_unavailable" };
    if (!given.length) return { ok: false, error: "invalid_submission" };
    return { ok: true, correct: given.length === expected.length && given.every((value, index) => value === expected[index]) };
  }

  const given = Array.isArray(response) ? String(response[0] || "") : String(response || "");
  if (!given) return { ok: false, error: "invalid_submission" };
  const expected = (question.correctOptionIds || []).map(String);
  if (!expected.length) return { ok: false, error: "answer_key_unavailable" };
  return { ok: true, correct: expected.includes(given) };
};
