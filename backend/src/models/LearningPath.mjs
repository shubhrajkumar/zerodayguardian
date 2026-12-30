import mongoose from "mongoose";

/**
 * LearningPath — a published track on /learn.
 *
 * The Learn page (src/pages/LearnPage.tsx) reads GET /api/learning/paths and
 * expects each item to carry: id, slug, title, description, difficulty, track,
 * version, is_active. `level` is exposed as `difficulty` by the route so the
 * document keeps a clean name while the frontend contract stays unchanged.
 *
 * A path does not store its courses inline: it lists course slugs, so a course
 * can appear in more than one track without being duplicated.
 */
const LearningPathSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    description: { type: String, required: true, trim: true },
    summary: { type: String, default: "", maxlength: 200 },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
      index: true,
    },
    // Short label shown as a badge on the track card (e.g. "Reconnaissance").
    track: { type: String, required: true, trim: true },
    // Display order on the Learn page. Lower comes first.
    order: { type: Number, default: 0, min: 0 },
    version: { type: Number, default: 1, min: 1 },
    estimatedHours: { type: Number, default: 0, min: 0 },
    // Slugs of Course documents that belong to this path, in reading order.
    courseSlugs: [{ type: String, trim: true, lowercase: true }],
    // Mission numbers from src/data/missionCatalog.ts that this path prepares you for.
    missionNumbers: [{ type: Number, min: 1, max: 60 }],
    tags: [{ type: String, trim: true, lowercase: true }],
    isActive: { type: Boolean, default: true, index: true },
    isPublished: { type: Boolean, default: false, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    publishedAt: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
    collection: "learning_paths",
  }
);

LearningPathSchema.index({ isPublished: 1, isActive: 1, order: 1 });
LearningPathSchema.index({ level: 1, isPublished: 1 });

export const LearningPath =
  mongoose.models.LearningPath || mongoose.model("LearningPath", LearningPathSchema);
