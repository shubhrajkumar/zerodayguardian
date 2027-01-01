import { Router } from "express";
import { z } from "zod";
import { Course } from "../models/Course.mjs";
import { LessonSubmission } from "../models/LessonSubmission.mjs";
import { LessonReviewEvent } from "../models/LessonReviewEvent.mjs";
import { optionalAuth, requireAuth } from "../middleware/auth.mjs";
import { requireCsrf } from "../middleware/csrf.mjs";
import { LABEL_TEXT } from "../services/lessonReadiness.mjs";

const router = Router();

const answerSchema = z.object({
  questionId: z.string().min(1),
  response: z.union([z.string(), z.array(z.string())]),
});

const evidenceSchema = z.object({
  response: z.string().min(1).max(20000),
});

const normalize = (value) => String(value || "").trim().toLowerCase().replace(/\s+/g, " ");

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

// Grading happens here and only here. The client never receives the answer key.
router.post("/:courseSlug/:lessonSlug/answer", requireAuth, requireCsrf, async (req, res) => {
  const parsed = answerSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: "invalid_submission", message: "A questionId and a response are required." });
  }

  const { courseSlug, lessonSlug } = req.params;
  const { questionId, response } = parsed.data;

  const { course, lesson } = await loadLesson(String(courseSlug).toLowerCase(), String(lessonSlug).toLowerCase());
  if (!course || !lesson) {
    return res.status(404).json({ success: false, error: "lesson_not_found" });
  }

  const question = (lesson.screens?.questions || []).find((item) => item.id === questionId);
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

  // Answer keys are select:false, so they are fetched deliberately here.
  const withKey = await Course.findOne({ slug: course.slug }).select("+modules.lessons.screens.questions.correctOptionIds +modules.lessons.screens.questions.acceptedAnswers").lean();
  const keyedLesson = (withKey?.modules || []).flatMap((m) => m.lessons || []).find((l) => l.slug === lesson.slug);
  const keyedQuestion = (keyedLesson?.screens?.questions || []).find((item) => item.id === questionId);

  if (!keyedQuestion) {
    return res.status(500).json({ success: false, error: "answer_key_unavailable" });
  }

  let correct = false;
  if (question.type === "short_answer") {
    const given = normalize(response);
    correct = given.length > 0 && (keyedQuestion.acceptedAnswers || []).some((answer) => normalize(answer) === given);
  } else if (question.type === "multi_choice") {
    const given = Array.isArray(response) ? [...new Set(response.map(String))].sort() : [];
    const expected = [...new Set((keyedQuestion.correctOptionIds || []).map(String))].sort();
    correct = given.length === expected.length && given.every((value, index) => value === expected[index]);
  } else {
    const given = Array.isArray(response) ? String(response[0] || "") : String(response || "");
    correct = (keyedQuestion.correctOptionIds || []).map(String).includes(given);
  }

  const feedback = correct
    ? "Correct."
    : `Not quite. ${question.explanation || "Re-read the explanation and try again."}`;

  await LessonSubmission.create({
    userId: req.user?.sub || null,
    courseSlug: course.slug,
    lessonSlug: lesson.slug,
    contentVersion: lesson.contentVersion || "",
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
  });
});

router.post("/:courseSlug/:lessonSlug/evidence", requireAuth, requireCsrf, async (req, res) => {
  const parsed = evidenceSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: "invalid_submission", message: "Evidence text is required." });
  }

  const { courseSlug, lessonSlug } = req.params;
  const { course, lesson } = await loadLesson(String(courseSlug).toLowerCase(), String(lessonSlug).toLowerCase());
  if (!course || !lesson) {
    return res.status(404).json({ success: false, error: "lesson_not_found" });
  }

  const evidence = lesson.screens?.evidence || {};
  const label = evidence.label || "your_own_word";

  const submission = await LessonSubmission.create({
    userId: req.user?.sub || null,
    courseSlug: course.slug,
    lessonSlug: lesson.slug,
    contentVersion: lesson.contentVersion || "",
    type: "evidence",
    response: parsed.data.response,
    label,
    feedback: "",
  });

  return res.json({
    success: true,
    id: String(submission._id),
    label: LABEL_TEXT[label] || LABEL_TEXT.your_own_word,
    message:
      label === "checked_by_site"
        ? "Stored. This is checked automatically against the stated rubric."
        : "Stored as your own word. It is not independently verified.",
  });
});

router.get("/:courseSlug/:lessonSlug/reviews", optionalAuth, async (req, res) => {
  const { courseSlug, lessonSlug } = req.params;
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
