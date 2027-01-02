import { Router } from "express";
import { Course } from "../models/Course.mjs";
import { reviewLesson } from "../services/automatedReview.mjs";

const router = Router();

const expectedToken = () => String(process.env.LESSON_REVIEW_TOKEN || "").trim();

// Running a review writes a review event: a record of what the site actually
// checked and when. That is not something a learner or a visitor may trigger, so
// it needs the service token. With no token configured the route refuses outright
// rather than falling back to an open door.
const authorize = (req, res) => {
  const expected = expectedToken();
  // Reviews now run on read, so this route is only an optional manual re-run.
  // Without a configured token it is simply closed: nothing depends on it.
  if (!expected) {
    res.status(404).json({ success: false, error: "Not found", code: "review_route_closed" });
    return false;
  }
  const provided = String(req.get("x-review-token") || "");
  if (provided !== expected) {
    res.status(403).json({ success: false, error: "Not allowed", code: "review_token_invalid" });
    return false;
  }
  return true;
};

// One lesson.
router.post("/:courseSlug/:lessonSlug", async (req, res) => {
  if (!authorize(req, res)) return undefined;
  try {
    const result = await reviewLesson({
      courseSlug: String(req.params.courseSlug || "").trim().toLowerCase(),
      lessonSlug: String(req.params.lessonSlug || "").trim().toLowerCase(),
    });
    if (!result.ok) {
      return res.status(404).json({ success: false, code: result.code, error: "Not found" });
    }
    return res.json({ success: true, review: result });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Review failed" });
  }
});

// Every lesson in a course, one at a time, so a partial failure still reports the
// lessons that were reviewed.
router.post("/:courseSlug", async (req, res) => {
  if (!authorize(req, res)) return undefined;
  try {
    const courseSlug = String(req.params.courseSlug || "").trim().toLowerCase();
    const course = await Course.findOne({ slug: courseSlug }).lean();
    if (!course) return res.status(404).json({ success: false, code: "course_not_found" });

    const results = [];
    for (const module of course.modules || []) {
      for (const lesson of module.lessons || []) {
        if (!lesson?.slug) continue;
        try {
          const result = await reviewLesson({ courseSlug, lessonSlug: lesson.slug });
          results.push({ lessonSlug: lesson.slug, ok: result.ok, status: result.status, missing: result.missing, notes: result.notes });
        } catch (err) {
          results.push({ lessonSlug: lesson.slug, ok: false, error: "review_failed" });
        }
      }
    }
    return res.json({ success: true, courseSlug, reviewed: results.length, results });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Review failed" });
  }
});

export default router;
