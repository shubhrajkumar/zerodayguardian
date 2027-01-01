import mongoose from "mongoose";

// One row per review of one lesson revision. Keyed by the triple so a lesson
// rewritten later can never inherit an older review's date.
const LessonReviewEventSchema = new mongoose.Schema(
  {
    courseSlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    lessonSlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    contentVersion: { type: String, required: true, trim: true },
    kind: { type: String, enum: ["automated", "human"], required: true, index: true },
    at: { type: Date, default: Date.now, index: true },
    by: { type: String, default: "automated-review", trim: true },
    scope: { type: [String], default: [] },
    notes: { type: String, default: "" },
  },
  { timestamps: true, collection: "lesson_review_events" }
);

LessonReviewEventSchema.index(
  { courseSlug: 1, lessonSlug: 1, contentVersion: 1, kind: 1, at: -1 },
  { unique: false }
);

export const LessonReviewEvent =
  mongoose.models.LessonReviewEvent || mongoose.model("LessonReviewEvent", LessonReviewEventSchema);
