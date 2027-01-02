import { Router } from "express";
import { z } from "zod";
import { LessonProgress } from "../models/LessonProgress.mjs";
import { requireAuth } from "../middleware/auth.mjs";
import { requireCsrf } from "../middleware/csrf.mjs";

const router = Router();

const slug = z.string().trim().min(1).max(120);

const progressBody = z.object({
  screenIndex: z.number().int().min(0).max(500).optional(),
  screensTotal: z.number().int().min(0).max(500).optional(),
  completed: z.boolean().optional(),
});

const importBody = z.object({
  items: z
    .array(
      z.object({
        lessonSlug: slug,
        screenIndex: z.number().int().min(0).max(500).optional(),
        screensTotal: z.number().int().min(0).max(500).optional(),
        completed: z.boolean().optional(),
      })
    )
    .max(200),
});

const shape = (row) => ({
  lessonSlug: row.lessonSlug,
  screenIndex: row.screenIndex || 0,
  screensTotal: row.screensTotal || 0,
  completed: Boolean(row.completed),
  completedAt: row.completedAt || null,
  lastSeenAt: row.lastSeenAt || null,
});

// Everything this learner has done in one course, plus the two counts a page can
// print without guessing.
router.get("/:courseSlug", requireAuth, async (req, res) => {
  try {
    const courseSlug = slug.parse(req.params.courseSlug).toLowerCase();
    const rows = await LessonProgress.find({ userId: req.user.sub, courseSlug }).lean();
    const lessons = rows.map(shape);
    return res.json({
      success: true,
      courseSlug,
      lessons,
      completedLessons: lessons.filter((item) => item.completed).length,
      startedLessons: lessons.length,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: "Invalid course", code: "invalid_course" });
    }
    return res.status(500).json({ success: false, error: "Failed to read lesson progress" });
  }
});

// One-time migration of progress that only ever lived in a browser. It never
// overwrites a row the server already holds, so a learner who has since worked on
// another device does not lose the newer record to an old local one.
router.post("/:courseSlug/import", requireAuth, requireCsrf, async (req, res) => {
  try {
    const courseSlug = slug.parse(req.params.courseSlug).toLowerCase();
    const { items } = importBody.parse(req.body || {});
    const now = new Date();
    let imported = 0;

    for (const item of items) {
      const lessonSlug = item.lessonSlug.trim().toLowerCase();
      if (!lessonSlug) continue;
      const existing = await LessonProgress.findOne({ userId: req.user.sub, courseSlug, lessonSlug }).lean();
      if (existing) continue;
      const completed = Boolean(item.completed);
      await LessonProgress.create({
        userId: req.user.sub,
        courseSlug,
        lessonSlug,
        screenIndex: item.screenIndex || 0,
        screensTotal: item.screensTotal || 0,
        completed,
        completedAt: completed ? now : null,
        lastSeenAt: now,
      });
      imported += 1;
    }

    return res.json({ success: true, courseSlug, imported });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: "Invalid import", code: "invalid_import" });
    }
    return res.status(500).json({ success: false, error: "Failed to import lesson progress" });
  }
});

// Written by the lesson page as a learner moves through it. Completion is one-way:
// once a lesson is completed it stays completed.
router.post("/:courseSlug/:lessonSlug", requireAuth, requireCsrf, async (req, res) => {
  try {
    const courseSlug = slug.parse(req.params.courseSlug).toLowerCase();
    const lessonSlug = slug.parse(req.params.lessonSlug).toLowerCase();
    const body = progressBody.parse(req.body || {});

    const now = new Date();
    const existing = await LessonProgress.findOne({ userId: req.user.sub, courseSlug, lessonSlug });
    const completedNow = Boolean(body.completed) || Boolean(existing?.completed);

    const update = {
      screenIndex: body.screenIndex ?? existing?.screenIndex ?? 0,
      screensTotal: body.screensTotal ?? existing?.screensTotal ?? 0,
      completed: completedNow,
      completedAt: existing?.completedAt || (completedNow ? now : null),
      lastSeenAt: now,
    };

    const row = await LessonProgress.findOneAndUpdate(
      { userId: req.user.sub, courseSlug, lessonSlug },
      { $set: update },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json({ success: true, progress: shape(row) });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: "Invalid progress", code: "invalid_progress" });
    }
    return res.status(500).json({ success: false, error: "Failed to save lesson progress" });
  }
});

export default router;
