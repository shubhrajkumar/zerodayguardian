import { Router } from "express";
import { z } from "zod";
import { optionalAuth } from "../middleware/auth.mjs";
import { validateQuery } from "../middleware/validate.mjs";
import { Course } from "../models/Course.mjs";
import { mergeBundledLessons } from "../services/courseLessons.mjs";

const router = Router();

const coursesQuerySchema = z.object({
  category: z.enum(["Beginner", "Intermediate", "Advanced", "Expert"]).optional(),
  topic: z.string().trim().optional(),
  difficulty: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

// GET /courses — Course catalog with filtering and pagination
router.get("/",
  optionalAuth,
  validateQuery(coursesQuerySchema),
  async (req, res) => {
    try {
      const query = req.validatedQuery;
      // A course with modules but no lessons opens onto nothing, so it is not an
      // available product and the catalogue does not offer it. These courses are
      // still published in the database and still need unpublishing there; this
      // is the API refusing to present them, not the data being cleaned up.
      const filter = { isPublished: true, "modules.lessons.0": { $exists: true } };

      if (query.category) filter.category = query.category;
      if (query.topic) filter.topic = query.topic;
      if (query.difficulty) filter.difficulty = query.difficulty;
      if (query.search) {
        filter.$or = [
          { title: { $regex: query.search, $options: "i" } },
          { description: { $regex: query.search, $options: "i" } },
          { tags: { $in: [new RegExp(query.search, "i")] } },
        ];
      }

      const skip = (query.page - 1) * query.limit;

      const [courses, total] = await Promise.all([
        Course.find(filter)
          .select("-modules.content -modules.quizQuestions.correctAnswer")
          .sort({ publishedAt: -1 })
          .skip(skip)
          .limit(query.limit)
          .lean(),
        Course.countDocuments(filter),
      ]);

      // Aggregate available filters
      const [categories, topics, difficulties] = await Promise.all([
        Course.distinct("category", { isPublished: true }),
        Course.distinct("topic", { isPublished: true }),
        Course.distinct("difficulty", { isPublished: true }),
      ]);

      // The list and the detail answer the same way: each course goes through the same
      // bundle merge, so the lesson count a card shows is the number of lessons the
      // course actually carries. Nothing is stored, so nothing can drift.
      return res.json({
        success: true,
        courses: courses.map((c) => {
          const merged = mergeBundledLessons(c);
          return { ...merged, id: String(c._id), lessonCount: merged.lessonCount };
        }),
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
        filters: {
          categories,
          topics,
          difficulties,
        },
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        error: "Failed to fetch courses",
      });
    }
  }
);

// GET /courses/:slug — Single course detail
router.get("/:slug",
  optionalAuth,
  async (req, res) => {
    try {
      const course = await Course.findOne({ slug: req.params.slug }).lean();

      if (!course || !course.isPublished) {
        return res.status(404).json({
          success: false,
          error: "Course not found",
        });
      }

      // One source of truth for display: a lesson the server ships in
      // backend/src/data/lessonScreens.mjs is served from there, with answer keys
      // and the evidence check block stripped. Mongo stays the fallback for
      // lessons the bundle does not define. The empty-course guard and the
      // lessonCount both read the merged list, so a count can never disagree
      // with what actually renders.
      const merged = mergeBundledLessons(course);
      if (merged.lessonCount === 0) {
        return res.status(404).json({
          success: false,
          error: "Course not available",
          message: "This course has no lessons yet, so it is not available.",
        });
      }

      const safeCourse = {
        ...merged,
        id: String(course._id),
      };

      return res.json({
        success: true,
        course: safeCourse,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        error: "Failed to fetch course",
      });
    }
  }
);

export default router;
