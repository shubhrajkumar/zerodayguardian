import mongoose from "mongoose";

// Server-side lesson progress: one row per learner per lesson.
//
// This is the record a completion certificate can honestly stand on. It is
// written when a learner opens or finishes a lesson and read back on load, so
// progress survives a cleared browser, a second device or a different machine.
// Nothing about a learner's progress lives only in the browser once this is in
// use: the browser copy is a cache and a migration source, not the record.
const LessonProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true, ref: "User" },
    courseSlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    lessonSlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    screenIndex: { type: Number, default: 0, min: 0 },
    screensTotal: { type: Number, default: 0, min: 0 },
    completed: { type: Boolean, default: false, index: true },
    completedAt: { type: Date, default: null },
    lastSeenAt: { type: Date, default: Date.now },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
    collection: "lesson_progress",
  }
);

LessonProgressSchema.index({ userId: 1, courseSlug: 1, lessonSlug: 1 }, { unique: true });
LessonProgressSchema.index({ userId: 1, courseSlug: 1, completed: 1 });

export const LessonProgress =
  mongoose.models.LessonProgress || mongoose.model("LessonProgress", LessonProgressSchema);
export default LessonProgress;
