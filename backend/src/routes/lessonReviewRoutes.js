import { Router } from "express";
import { Course } from "../models/Course.mjs";
import { reviewLesson } from "../services/automatedReview.mjs";
import { requireAuth } from "../middleware/auth.mjs";
import { LessonReviewEvent } from "../models/LessonReviewEvent.mjs";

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

// A recheck that corrects a record the server itself now knows is wrong. It takes
// no event id and offers no general delete: the server recomputes the review, and
// only if the stored automated event for the same content version disagrees with
// the recomputation does it delete that stored event and record the fresh one.
router.post("/:courseSlug/:lessonSlug/recheck", requireAuth, async (req, res) => {
  try {
    const courseSlug = String(req.params.courseSlug || "").trim().toLowerCase();
    const lessonSlug = String(req.params.lessonSlug || "").trim().toLowerCase();

    const before = await LessonReviewEvent.find({ courseSlug, lessonSlug, kind: "automated" })
      .sort({ at: -1 })
      .lean();

    const result = await reviewLesson({ courseSlug, lessonSlug });
    if (!result.ok) {
      return res.status(404).json({ success: false, code: result.code });
    }

    const fresh = await LessonReviewEvent.findOne({
      courseSlug,
      lessonSlug,
      kind: "automated",
      contentVersion: result.contentVersion,
    })
      .sort({ at: -1 })
      .lean();

    const replaced = [];
    for (const event of before) {
      const sameVersion = String(event.contentVersion || "") === String(result.contentVersion || "");
      const disagrees =
        sameVersion &&
        fresh &&
        String(event._id) !== String(fresh._id) &&
        (String(event.notes || "") !== String(fresh.notes || "") ||
          JSON.stringify(event.scope || []) !== JSON.stringify(fresh.scope || []));
      if (disagrees) {
        await LessonReviewEvent.deleteOne({ _id: event._id });
        replaced.push({
          _id: String(event._id),
          notes: event.notes,
          scope: event.scope,
          at: event.at,
        });
      }
    }

    return res.json({
      success: true,
      courseSlug,
      lessonSlug,
      status: result.status,
      missing: result.missing,
      deleted: replaced,
      kept: fresh
        ? { _id: String(fresh._id), notes: fresh.notes, scope: fresh.scope, at: fresh.at }
        : null,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Recheck failed" });
  }
});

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
