import { Router } from "express";
import { LessonProgress } from "../models/LessonProgress.mjs";
import { TaskCompletion } from "../models/TaskCompletion.mjs";
import { MissionProgress } from "../models/MissionProgress.mjs";
import { Course } from "../models/Course.mjs";
import { requireAuth } from "../middleware/auth.mjs";

const router = Router();

// Every number on the daily report comes from a row the server wrote. Nothing here
// is estimated, and a day with no activity returns zeros - zeros are true.
//
// The day boundary is the learner's, not the server's: the client sends its offset
// in minutes and the server uses it only to decide where "today" starts. It never
// changes a count.
const dayWindow = (offsetMinutes) => {
  const offset = Number.isFinite(offsetMinutes) ? Math.max(-840, Math.min(840, offsetMinutes)) : 0;
  const now = new Date();
  const local = new Date(now.getTime() + offset * 60000);
  const startLocalMidnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  const start = new Date(startLocalMidnight - offset * 60000);
  const end = new Date(start.getTime() + 24 * 60 * 60000);
  return { start, end };
};

const dayKey = (date, offsetMinutes) => {
  const local = new Date(date.getTime() + offsetMinutes * 60000);
  return `${local.getUTCFullYear()}-${String(local.getUTCMonth() + 1).padStart(2, "0")}-${String(local.getUTCDate()).padStart(2, "0")}`;
};

router.get("/today", requireAuth, async (req, res) => {
  try {
    const offset = Number(req.query.tzOffsetMinutes);
    const { start, end } = dayWindow(offset);

    const [lessonsToday, tasksToday, missionsToday, allTasks, allLessons] = await Promise.all([
      LessonProgress.find({ userId: req.user.sub, lastSeenAt: { $gte: start, $lt: end } }).lean(),
      TaskCompletion.find({ userId: req.user.sub, completedAt: { $gte: start, $lt: end } }).lean(),
      MissionProgress.find({ userId: req.user.sub, updatedAt: { $gte: start, $lt: end } }).lean(),
      TaskCompletion.find({ userId: req.user.sub }).select({ completedAt: 1, xp: 1 }).lean(),
      LessonProgress.find({ userId: req.user.sub }).select({ completedAt: 1, lastSeenAt: 1, completed: 1, courseSlug: 1 }).lean(),
    ]);

    const lessonsCompletedToday = lessonsToday.filter((row) => row.completed).length;
    const tasksFinishedToday = tasksToday.length;
    const xpToday =
      tasksToday.reduce((sum, row) => sum + Number(row.xp || 0), 0) +
      missionsToday.reduce((sum, row) => sum + Number(row.xpEarned || 0), 0);

    // The streak counts back from today over days that have a row with activity.
    const activeDays = new Set();
    for (const row of allTasks) if (row.completedAt) activeDays.add(dayKey(new Date(row.completedAt), offset));
    for (const row of allLessons) {
      const stamp = row.completedAt || row.lastSeenAt;
      if (stamp) activeDays.add(dayKey(new Date(stamp), offset));
    }
    let streak = 0;
    const cursor = new Date(start.getTime());
    while (activeDays.has(dayKey(cursor, offset))) {
      streak += 1;
      cursor.setTime(cursor.getTime() - 24 * 60 * 60000);
    }

    // What to do next, derived from what is unfinished rather than written by hand.
    const nextAction = await (async () => {
      if (lessonsToday.length === 0) {
        const firstCourse = await Course.findOne({ isPublished: true }).sort({ createdAt: 1 }).lean();
        return {
          kind: "open_lesson",
          label: firstCourse ? `Open a lesson in ${firstCourse.title || firstCourse.slug}` : "Open a lesson",
          route: firstCourse ? `/learn/${firstCourse.slug}` : "/learn",
        };
      }
      if (tasksFinishedToday === 0) {
        return { kind: "day_task", label: "Finish a Day 1 or Day 2 task", route: "/program/day/1" };
      }
      const startedCourses = new Set(lessonsToday.map((row) => row.courseSlug));
      for (const courseSlug of startedCourses) {
        const course = await Course.findOne({ slug: courseSlug }).lean();
        if (!course) continue;
        const slugs = [];
        for (const module of course.modules || []) {
          for (const lesson of module.lessons || []) if (lesson?.slug) slugs.push(String(lesson.slug).toLowerCase());
        }
        const done = new Set(
          allLessons.filter((row) => row.courseSlug === courseSlug && row.completed).map((row) => String(row.lessonSlug || "").toLowerCase())
        );
        const remaining = slugs.filter((slug) => !done.has(slug));
        if (remaining.length) {
          return {
            kind: "continue_course",
            label: `Continue ${course.title || courseSlug}: ${remaining.length} lesson${remaining.length === 1 ? "" : "s"} left`,
            route: `/learn/${courseSlug}`,
          };
        }
      }
      return { kind: "done", label: "Everything you opened today is finished", route: "/learn" };
    })();

    return res.json({
      success: true,
      window: { start: start.toISOString(), end: end.toISOString(), tzOffsetMinutes: Number.isFinite(offset) ? offset : 0 },
      report: {
        lessonsCompletedToday,
        lessonsOpenedToday: lessonsToday.length,
        tasksFinishedToday,
        xpToday,
        streakDays: streak,
        nextAction,
      },
      // Said on the page as well: the day boundary is the device's, not the server's.
      timezoneNote: "Counted from your device's timezone.",
      sources: {
        lessons: "lesson_progress rows for the day",
        tasks: "task_completions rows completed in the day",
        xp: "task_completions.xp plus mission_progress.xpEarned for the day",
        streak: "consecutive days with a task completion or lesson progress row",
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to build today's report" });
  }
});

export default router;
