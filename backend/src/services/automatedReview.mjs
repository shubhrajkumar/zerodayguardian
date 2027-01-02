import { Course } from "../models/Course.mjs";
import { computeLessonReadiness, resolveScreens } from "./lessonReadiness.mjs";
import { recordReviewEvent } from "./lessonReviews.mjs";
import { LessonReviewEvent } from "../models/LessonReviewEvent.mjs";
import { lessonScreensBySlug } from "../data/lessonScreens.mjs";

// What an automated review can actually look at, and therefore the only things it
// is allowed to say it checked. Each entry is a named component of the lesson
// standard with the test that decides whether it was there to review.
const CHECKS = [
  ["objective", (s) => String(s.objective || "").trim().length > 0],
  ["try_it", (s) => String(s.tryIt || "").trim().length > 0],
  ["explanation", (s) => String(s.explanation || "").trim().length > 0],
  ["explanation_length", (s) => String(s.explanation || "").trim().split(/\s+/).filter(Boolean).length <= 200],
  [
    "checked_questions",
    (s) =>
      (Array.isArray(s.questions) ? s.questions : []).filter(
        (q) =>
          q &&
          q.label === "checked_by_site" &&
          ((Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.some((a) => String(a || "").trim())) ||
            (Array.isArray(q.correctOptionIds) && q.correctOptionIds.some((id) => String(id || "").trim())))
      ).length >= 2,
  ],
  ["independent_task", (s) => String(s.independentTask || "").trim().length > 0],
  ["evidence_rubric", (s) => Boolean(s.evidence && s.evidence.required && s.evidence.kind && String(s.evidence.rubric || "").trim())],
  [
    "common_mistakes",
    (s) =>
      (Array.isArray(s.mistakes) ? s.mistakes : []).filter(
        (m) => m && String(m.mistake || "").trim() && String(m.why || "").trim()
      ).length >= 2,
  ],
  ["next_step", (s) => String(s.nextStep || "").trim().length > 0],
];

export const REVIEW_SCOPE_NAMES = CHECKS.map(([name]) => name);

const findLesson = (course, lessonSlug) => {
  for (const module of course.modules || []) {
    for (const lesson of module.lessons || []) {
      if (lesson.slug === lessonSlug) return lesson;
    }
  }
  return null;
};

/**
 * Run the automated review for one lesson and record what it found.
 *
 * It records the result it actually got. A lesson that fails a component is
 * recorded as failing it, with the missing list in the notes, and readiness stays
 * "written" or "incomplete" - this never turns a failing lesson into a ready one.
 * The scope lists only the components that were actually present to check, so the
 * disclosure can say what was looked at and nothing more.
 */
export const reviewLesson = async ({ courseSlug, lessonSlug }) => {
  const course = await Course.findOne({ slug: courseSlug });
  if (!course) return { ok: false, code: "course_not_found" };

  const lesson = findLesson(course, lessonSlug);
  if (!lesson) return { ok: false, code: "lesson_not_found" };

  // The lesson the learner actually reads may be the one the server ships in
  // src/data/lessonScreens.mjs, not the copy stored on the course document. The
  // review has to look at the same screens the learner sees, or it records a
  // lesson as empty when it is full.
  const bundled = lessonScreensBySlug?.[lessonSlug] || null;
  const rawScreens = lesson.screens;
  const storedScreens = rawScreens && typeof rawScreens.toObject === "function" ? rawScreens.toObject() : rawScreens || {};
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
  const storedHasContent = Object.values(storedScreens).some(hasContent);
  const screens = storedHasContent ? storedScreens : bundled?.screens || storedScreens;
  const contentVersion = String(
    (storedHasContent ? lesson.contentVersion : bundled?.contentVersion) || lesson.contentVersion || ""
  );

  const scope = CHECKS.filter(([, test]) => test(screens)).map(([name]) => name);
  const failed = CHECKS.filter(([, test]) => !test(screens)).map(([name]) => name);

  // Readiness is computed on the screens the review actually examined, not on an
  // empty stored object.
  const readiness = computeLessonReadiness({ ...lesson, screens }, {
    contentVersion,
    latestAutomatedReview: null,
  });

  const notes = failed.length
    ? `automated review found ${failed.length} component(s) missing: ${failed.join(", ")}`
    : "automated review found every component present";

  const event = await recordReviewEvent({
    courseSlug,
    lessonSlug,
    contentVersion,
    kind: "automated",
    by: "automated-review",
    scope,
    notes,
  });

  // recordReviewEvent recomputed and stored readiness with this review in hand.
  // Report the stored result, not the pre-review guess: the point of the event is
  // that the status and the disclosure read the same record.
  const updatedCourse = await Course.findOne({ slug: courseSlug }).lean();
  const updatedLesson = updatedCourse ? findLesson(updatedCourse, lessonSlug) : null;
  const stored = updatedLesson?.readiness || null;

  return {
    ok: true,
    courseSlug,
    lessonSlug,
    contentVersion,
    status: stored?.status || readiness.status,
    missing: Array.isArray(stored?.missing) ? stored.missing : readiness.missing,
    scope,
    failed,
    notes,
    eventId: String(event?._id || ""),
    reviewedAt: event?.at || null,
  };
};

// Reviews that are running right now, keyed by lesson and content version, so two
// simultaneous first requests cannot both write an event for the same version.
const inFlight = new Map();

/**
 * Make sure the lesson has an automated review for its current content version,
 * running one if it does not. This is what keeps the record self-maintaining: the
 * first person to open a lesson is the moment it gets reviewed, and every later
 * visitor reads the same record and the same date.
 *
 * It never throws. A review that cannot be recorded must not stop the lesson from
 * being served; the caller simply serves what is already there.
 */
export const ensureReviewForLesson = async ({ courseSlug, lessonSlug }) => {
  const key = `${courseSlug}:${lessonSlug}`;
  try {
    const course = await Course.findOne({ slug: courseSlug }).lean();
    if (!course) return null;
    const lesson = findLesson(course, lessonSlug);
    if (!lesson) return null;

    // The version that matters is the one of the content that will be reviewed -
    // the bundled screens when the stored copy is empty. Using the stored version
    // here made the route find an old review for an empty document and stop.
    const resolved = resolveScreens(lesson);
    const contentVersion = String(resolved.contentVersion || lesson.contentVersion || "");
    const existing = await LessonReviewEvent.findOne({
      courseSlug,
      lessonSlug,
      kind: "automated",
      contentVersion,
    })
      .sort({ at: -1 })
      .lean();
    if (existing) return existing;

    const pending = inFlight.get(key);
    if (pending) return await pending;

    const run = (async () => {
      const result = await reviewLesson({ courseSlug, lessonSlug });
      if (!result.ok) return null;
      return await LessonReviewEvent.findOne({
        courseSlug,
        lessonSlug,
        kind: "automated",
        contentVersion,
      })
        .sort({ at: -1 })
        .lean();
    })();

    inFlight.set(key, run);
    try {
      return await run;
    } finally {
      inFlight.delete(key);
    }
  } catch (err) {
    return null;
  }
};
