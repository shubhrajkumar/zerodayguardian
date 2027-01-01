// Answer grading, in one place and free of express, mongoose and any session.
//
// The route calls this; nothing else may decide whether an answer is right. It is
// a plain module so the decisions can be run and checked directly with node.
//
// Every result is { ok: true, correct } or { ok: false, error }, where error is one
// of unknown_question, not_graded or invalid_submission. The caller maps those to
// HTTP codes; this file never decides a status code.

export const normalize = (value) => String(value || "").trim().toLowerCase().replace(/\s+/g, " ");

/**
 * @param {object} question the question with its answer key
 * @param {unknown} response what the learner submitted
 */
export const gradeAnswer = (question = {}, response) => {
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
