import { Router } from "express";
import { z } from "zod";
import { optionalAuth } from "../middleware/auth.mjs";
import { validateQuery } from "../middleware/validate.mjs";
import { LearningPath } from "../models/LearningPath.mjs";
import { logWarn } from "../utils/logger.mjs";

const router = Router();

const pathsQuerySchema = z.object({
  level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  track: z.string().trim().max(60).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(50),
});

const escapeRegex = (value = "") => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Shape the Learn page already reads (LearningPathItem in src/pages/LearnPage.tsx).
 * Extra fields are additive and ignored by the page today.
 */
const toPathResponse = (path) => ({
  id: String(path._id),
  slug: path.slug,
  title: path.title,
  description: path.description,
  difficulty: path.level,
  track: path.track,
  version: path.version,
  is_active: Boolean(path.isPublished && path.isActive),
  order: path.order,
  estimated_hours: path.estimatedHours,
  course_slugs: path.courseSlugs || [],
  mission_numbers: path.missionNumbers || [],
  tags: path.tags || [],
});

// GET /learning — Root handler returning learning index
router.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Learning API",
    endpoints: {
      paths: "/api/learning/paths",
    },
  });
});

// GET /learning/paths — Published learning tracks from MongoDB
router.get("/paths",
  optionalAuth,
  validateQuery(pathsQuerySchema),
  async (req, res) => {
    try {
      const query = req.validatedQuery;
      const filter = { isPublished: true, isActive: true };

      if (query.level) filter.level = query.level;
      if (query.track) filter.track = new RegExp(`^${escapeRegex(query.track)}$`, "i");

      const [paths, total] = await Promise.all([
        LearningPath.find(filter)
          .sort({ order: 1, title: 1 })
          .limit(query.limit)
          .lean(),
        LearningPath.countDocuments(filter),
      ]);

      return res.json({
        success: true,
        paths: paths.map(toPathResponse),
        total,
      });
    } catch (err) {
      // Do not answer with an empty array here: an empty array makes the Learn
      // page claim "no tracks yet" when the real problem is the database.
      logWarn("Learning paths lookup failed", {
        requestId: req.requestId || "",
        message: String(err?.message || err),
      });
      return res.status(503).json({
        success: false,
        code: "learning_catalog_unavailable",
        error: "Learning catalog is temporarily unavailable",
      });
    }
  }
);

export default router;
