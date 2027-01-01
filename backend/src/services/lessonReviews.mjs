import { Course } from "../models/Course.mjs";
import { LessonReviewEvent } from "../models/LessonReviewEvent.mjs";
import { computeLessonReadiness } from "./lessonReadiness.mjs";

// Writing an automated review event and recomputing readiness are one operation,
// so the stored status and the date shown on the page can never disagree.
export const recordReviewEvent = async ({
  courseSlug,
  lessonSlug,
  contentVersion,
  kind = "automated",
  by = "automated-review",
  scope = [],
  notes = "",
}) => {
  const event = await LessonReviewEvent.create({
    courseSlug,
    lessonSlug,
    contentVersion: String(contentVersion || ""),
    kind,
    by,
    scope,
    notes,
  });

  const course = await Course.findOne({ slug: courseSlug });
  if (!course) return event;

  const latestAutomatedReview = await LessonReviewEvent.findOne({
    courseSlug,
    lessonSlug,
    kind: "automated",
  })
    .sort({ at: -1 })
    .lean();

  let touched = false;
  for (const module of course.modules || []) {
    for (const lesson of module.lessons || []) {
      if (lesson.slug !== lessonSlug) continue;
      lesson.readiness = computeLessonReadiness(lesson, {
        contentVersion: lesson.contentVersion,
        latestAutomatedReview,
      });
      touched = true;
    }
  }

  if (touched) {
    course.markModified("modules");
    await course.save();
  }

  return event;
};

export const latestAutomatedReviewFor = async (courseSlug, lessonSlug) =>
  LessonReviewEvent.findOne({ courseSlug, lessonSlug, kind: "automated" }).sort({ at: -1 }).lean();
