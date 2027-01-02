// Lesson readiness is computed from what the lesson actually contains, on the
// server, and stored with the reason it is not ready. Nothing a client sends can
// set it: every route strips a supplied readiness object before saving.

import { lessonScreensBySlug } from "../data/lessonScreens.mjs";

export const READINESS_STATES = ["incomplete", "written", "ready"];

// The lesson the server serves is the lesson that gets scored. Some lessons keep
// their screens on the course document and some are shipped in
// src/data/lessonScreens.mjs; scoring an empty stored copy said a written lesson
// was missing everything.
export const resolveScreens = (lesson = {}) => {
  // A Mongoose sub-document carries internal fields, so its Object.values are never
  // empty even when the lesson holds nothing. Convert it to a plain object first.
  const rawScreens = lesson.screens;
  const stored = rawScreens && typeof rawScreens.toObject === "function" ? rawScreens.toObject() : rawScreens || {};
  // A field counts as content only if it actually holds some. Objects used to be
  // stringified here, and "{}" reads as non-empty, so a stored lesson carrying an
  // empty evidence object looked written and the bundled screens were ignored.
  // An object is not content just because it has keys: the stored lesson carries
  // sub-documents with default fields (evidence {required:false, kind:"", rubric:""}),
  // and judging by key presence made an empty lesson look written. Only a non-empty
  // string, a non-empty array or an object with real content inside counts.
  const hasContent = (value, depth = 0) => {
    if (depth > 4) return false;
    if (Array.isArray(value)) return value.some((item) => hasContent(item, depth + 1));
    if (value && typeof value === "object") {
      return Object.values(value).some((item) => hasContent(item, depth + 1));
    }
    if (typeof value === "boolean" || typeof value === "number") return false;
    return String(value ?? "").trim().length > 0;
  };
  const storedHasContent = Object.values(stored).some(hasContent);
  const bundled = lessonScreensBySlug?.[String(lesson.slug || "").toLowerCase()];
  if (storedHasContent) {
    return { screens: stored, contentVersion: String(lesson.contentVersion || "") };
  }
  if (bundled?.screens) {
    return { screens: bundled.screens, contentVersion: String(bundled.contentVersion || lesson.contentVersion || "") };
  }
  return { screens: stored, contentVersion: String(lesson.contentVersion || "") };
};

export const wordCount = (value) =>
  String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

const hasAnswerKey = (question = {}) => {
  if (question.type === "short_answer") {
    return Array.isArray(question.acceptedAnswers) && question.acceptedAnswers.some((a) => String(a || "").trim());
  }
  return Array.isArray(question.correctOptionIds) && question.correctOptionIds.some((id) => String(id || "").trim());
};

const hasContent = (screens = {}) =>
  Boolean(
    String(screens.objective || "").trim() ||
      String(screens.tryIt || "").trim() ||
      String(screens.explanation || "").trim() ||
      (Array.isArray(screens.questions) && screens.questions.length) ||
      String(screens.independentTask || "").trim() ||
      String(screens.nextStep || "").trim()
  );

/**
 * @param {object} lesson        the lesson document or plain object
 * @param {object} context       { contentVersion, latestAutomatedReview }
 * @returns {{status: string, missing: string[], computedAt: Date, computedBy: string}}
 */
export const computeLessonReadiness = (lesson = {}, context = {}) => {
  const resolved = resolveScreens(lesson);
  const screens = resolved.screens;
  // The version follows the content that was actually scored: a bundled lesson is
  // reviewed as its bundled version, not as the empty document's stored version.
  const contentVersion = String(resolved.contentVersion || context.contentVersion || lesson.contentVersion || "");
  const latestAutomatedReview = context.latestAutomatedReview || null;
  const missing = [];

  if (!String(screens.objective || "").trim()) missing.push("objective");
  if (!String(screens.tryIt || "").trim()) missing.push("try_it");

  const explanation = String(screens.explanation || "").trim();
  if (!explanation) {
    missing.push("explanation");
  } else if (wordCount(explanation) > 200) {
    missing.push("explanation_over_200_words");
  }

  const questions = Array.isArray(screens.questions) ? screens.questions : [];
  const checkedQuestions = questions.filter((q) => q && q.label === "checked_by_site" && hasAnswerKey(q));
  if (checkedQuestions.length < 2) missing.push("checked_questions");

  if (!String(screens.independentTask || "").trim()) missing.push("independent_task");

  const evidence = screens.evidence || {};
  if (!evidence.required || !evidence.kind || !String(evidence.rubric || "").trim()) missing.push("evidence");

  const mistakes = Array.isArray(screens.mistakes) ? screens.mistakes : [];
  const usableMistakes = mistakes.filter((m) => m && String(m.mistake || "").trim() && String(m.why || "").trim());
  if (usableMistakes.length < 2) missing.push("common_mistakes");

  if (!String(screens.nextStep || "").trim()) missing.push("next_step");

  let status = "incomplete";
  if (missing.length === 0) status = "ready";
  else if (hasContent(screens)) status = "written";

  // A lesson is only ready if its automated review covers the content that is
  // actually there now. An older review cannot vouch for a newer revision.
  if (status === "ready") {
    if (!latestAutomatedReview) {
      status = "written";
      missing.push("automated_review");
    } else if (contentVersion && latestAutomatedReview.contentVersion !== contentVersion) {
      status = "written";
      missing.push("review_older_than_content");
    }
  }

  return {
    status,
    missing,
    computedAt: new Date(),
    computedBy: "server",
  };
};

export const LABELS = ["checked_by_site", "your_own_word", "not_graded"];

// The words the learner sees. His directive names them exactly.
export const LABEL_TEXT = {
  checked_by_site: "CHECKED BY THE SITE",
  your_own_word: "YOUR OWN WORD",
  not_graded: "NOT GRADED",
};

export const simulatedText = (simulated) => (simulated ? "SIMULATED" : "");
