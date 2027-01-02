import { Router } from "express";
import { z } from "zod";
import { Course } from "../models/Course.mjs";
import { LessonSubmission } from "../models/LessonSubmission.mjs";
import { LessonReviewEvent } from "../models/LessonReviewEvent.mjs";
import { optionalAuth, requireAuth } from "../middleware/auth.mjs";
import { requireCsrf } from "../middleware/csrf.mjs";
import { LABEL_TEXT } from "../services/lessonReadiness.mjs";
import { lessonScreensBySlug } from "../data/lessonScreens.mjs";
import { gradeAnswer } from "../services/lessonGrading.mjs";
import { checkEvidence } from "../services/evidenceCheck.mjs";
import { ensureReviewForLesson } from "../services/automatedReview.mjs";

const router = Router();

const answerSchema = z.object({
  questionId: z.string().min(1),
  response: z.union([z.string(), z.array(z.string())]),
});

const evidenceSchema = z.object({
  response: z.string().min(1).max(20000),
});

const loadLesson = async (courseSlug, lessonSlug) => {
  const course = await Course.findOne({ slug: courseSlug, isPublished: true }).lean();
  if (!course) return { course: null, lesson: null };
  for (const module of course.modules || []) {
    for (const lesson of module.lessons || []) {
      if (lesson.slug === lessonSlug) return { course, lesson };
    }
  }
  return { course, lesson: null };
};

// The database is the source of truth once a lesson is there. Until it is, the
// lessons the server itself ships in src/data/lessonScreens.mjs are graded from
// that file, so a lesson that says CHECKED BY THE SITE can actually be checked.
// This is a static lookup by course slug and lesson slug: an arbitrary slug finds
// nothing and the route still answers lesson_not_found. Answer keys stay on the
// server on both paths and are never returned to the client.
export const resolveLessonScreens = async (courseSlug, lessonSlug) => {
  const wanted = { courseSlug: String(courseSlug || "").toLowerCase(), lessonSlug: String(lessonSlug || "").toLowerCase() };
  const { course, lesson } = await loadLesson(wanted.courseSlug, wanted.lessonSlug);

  if (course && lesson) {
    // Answer keys are select:false, so they are fetched deliberately here.
    const withKey = await Course.findOne({ slug: course.slug })
      .select("+modules.lessons.screens.questions.correctOptionIds +modules.lessons.screens.questions.acceptedAnswers")
      .lean();
    const keyedLesson = (withKey?.modules || []).flatMap((m) => m.lessons || []).find((l) => l.slug === lesson.slug);
    const storedScreens = (keyedLesson || lesson).screens || {};
    const storedQuestions = Array.isArray(storedScreens.questions) ? storedScreens.questions : [];

    // The lesson can exist in the database and still carry no checked questions yet,
    // which is exactly the state the catalogue is in now: the document has the lesson,
    // the screens were never written into it. When the stored lesson has no questions,
    // the bundled definition for the same course and lesson is used instead. A lesson
    // with questions in the database always wins.
    if (!storedQuestions.length) {
      const bundled = lessonScreensBySlug[wanted.lessonSlug];
      if (bundled && String(bundled.courseSlug || "").toLowerCase() === wanted.courseSlug) {
        return {
          source: "bundled",
          courseSlug: course.slug,
          lessonSlug: lesson.slug,
          contentVersion: lesson.contentVersion || bundled.contentVersion || "",
          screens: bundled.screens || {},
        };
      }
    }

    return {
      source: "database",
      courseSlug: course.slug,
      lessonSlug: lesson.slug,
      contentVersion: lesson.contentVersion || "",
      screens: storedScreens,
    };
  }

  const bundled = lessonScreensBySlug[wanted.lessonSlug];
  if (!bundled || String(bundled.courseSlug || "").toLowerCase() !== wanted.courseSlug) return null;
  return {
    source: "bundled",
    courseSlug: bundled.courseSlug,
    lessonSlug: bundled.lessonSlug,
    contentVersion: bundled.contentVersion || "",
    screens: bundled.screens || {},
  };
};

// Grading happens here and only here. The client never receives the answer key.
router.post("/:courseSlug/:lessonSlug/answer", requireAuth, requireCsrf, async (req, res) => {
  const parsed = answerSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: "invalid_submission", message: "A questionId and a response are required." });
  }

  const { courseSlug, lessonSlug } = req.params;
  const { questionId, response } = parsed.data;

  const resolved = await resolveLessonScreens(courseSlug, lessonSlug);
  if (!resolved) {
    return res.status(404).json({ success: false, error: "lesson_not_found" });
  }

  const question = (resolved.screens.questions || []).find((item) => item.id === questionId);
  if (!question) {
    return res.status(400).json({ success: false, error: "unknown_question" });
  }

  if (question.label !== "checked_by_site") {
    return res.status(400).json({
      success: false,
      error: "not_graded",
      message: "This question is not graded by the site.",
      label: LABEL_TEXT[question.label] || LABEL_TEXT.not_graded,
    });
  }

  // The answer key is already in hand: the database path selected it explicitly and
  // the bundled path carries it in the server-side file. It is never sent back.
  // The decision itself lives in services/lessonGrading.mjs, so it can be run and
  // checked on its own.
  const graded = await gradeAnswer(question, response);
  if (!graded.ok) {
    const status = graded.error === "answer_key_unavailable" ? 500 : 400;
    return res.status(status).json({ success: false, error: graded.error });
  }
  const correct = graded.correct;

  // A long answer is checked on the points the lesson requires, never on the wording,
  // so the learner is told which points were found and which were not, and told
  // plainly that this is an automatic check.
  const feedback =
    graded.method === "required_points"
      ? correct
        ? `All ${graded.partial.total} required points found. This is an automatic check of the points, not a review of your wording.`
        : `${graded.partial.found} of ${graded.partial.total} required points found. Not found: ${graded.missing
            .map((point) => point.text)
            .join("; ")}. This is an automatic check, so an answer that is correct but worded differently can miss points.`
      : correct
        ? "Correct."
        : `Not quite. ${question.explanation || "Re-read the explanation and try again."}`;

  await LessonSubmission.create({
    userId: req.user?.sub || null,
    courseSlug: resolved.courseSlug,
    lessonSlug: resolved.lessonSlug,
    contentVersion: resolved.contentVersion,
    type: "answer",
    questionId,
    response: Array.isArray(response) ? response.join(",") : String(response),
    correct,
    label: "checked_by_site",
    feedback,
  }).catch(() => undefined);

  return res.json({
    success: true,
    correct,
    feedback,
    explanation: question.explanation || "",
    label: LABEL_TEXT.checked_by_site,
    gradedFrom: resolved.source,
    ...(graded.method === "required_points"
      ? { method: graded.method, points: graded.partial, found: graded.found, missing: graded.missing }
      : {}),
  });
});

router.post("/:courseSlug/:lessonSlug/evidence", requireAuth, requireCsrf, async (req, res) => {
  const parsed = evidenceSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: "invalid_submission", message: "Evidence text is required." });
  }

  const { courseSlug, lessonSlug } = req.params;

  const resolved = await resolveLessonScreens(courseSlug, lessonSlug);
  if (!resolved) {
    return res.status(404).json({ success: false, error: "lesson_not_found" });
  }

  const evidence = resolved.screens.evidence || {};

  // When the lesson asks for a value the server can recompute, it is checked here and
  // the label says so. Everything else is stored as the learner's own word, and the
  // label says that instead.
  const verdict = checkEvidence(evidence, parsed.data.response);
  const label = verdict.checkable ? "checked_by_site" : evidence.label || "your_own_word";

  const submission = await LessonSubmission.create({
    userId: req.user?.sub || null,
    courseSlug: resolved.courseSlug,
    lessonSlug: resolved.lessonSlug,
    contentVersion: resolved.contentVersion,
    type: "evidence",
    response: parsed.data.response,
    label,
    correct: verdict.checkable ? Boolean(verdict.correct) : undefined,
    feedback: "",
  }).catch(() => null);

  const message = verdict.checkable
    ? verdict.correct
      ? "Correct. The server recomputed this value from the lesson and it matches."
      : "Not this value. The server recomputed it and it does not match, so this is not counted as done yet."
    : "Stored as your own word. It is not independently verified.";

  return res.json({
    success: true,
    id: submission ? String(submission._id) : null,
    label: LABEL_TEXT[label] || LABEL_TEXT.your_own_word,
    ...(verdict.checkable ? { correct: Boolean(verdict.correct) } : {}),
    message,
  });
});

router.get("/:courseSlug/:lessonSlug/reviews", optionalAuth, async (req, res) => {
  const { courseSlug, lessonSlug } = req.params;

  // The review runs on read: the first time a lesson is opened, its current content
  // version gets an automated review recorded, and every later visit reads that same
  // record and date. A failure here never blocks the lesson - the handler serves
  // whatever record already exists.
  try {
    await ensureReviewForLesson({
      courseSlug: String(courseSlug).toLowerCase(),
      lessonSlug: String(lessonSlug).toLowerCase(),
    });
  } catch (err) {
    /* the disclosure below already handles "no review yet" */
  }

  const events = await LessonReviewEvent.find({
    courseSlug: String(courseSlug).toLowerCase(),
    lessonSlug: String(lessonSlug).toLowerCase(),
  })
    .sort({ at: -1 })
    .limit(20)
    .lean();

  const latestAutomated = events.find((event) => event.kind === "automated") || null;

  return res.json({
    success: true,
    events,
    disclosure: latestAutomated
      ? `Automated review on ${new Date(latestAutomated.at).toISOString().slice(0, 10)}. No human expert has reviewed this lesson yet.`
      : "No automated review has been recorded for this lesson yet.",
  });
});

export default router;
