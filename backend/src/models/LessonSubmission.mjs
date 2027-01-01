import mongoose from "mongoose";

// What a learner submitted: an answer to a checked question, or evidence for the
// independent task. Stored with the label that says how far it was verified.
const LessonSubmissionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, default: null },
    courseSlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    lessonSlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    contentVersion: { type: String, default: "" },
    type: { type: String, enum: ["answer", "evidence"], required: true },
    questionId: { type: String, default: "" },
    response: { type: String, default: "" },
    correct: { type: Boolean, default: null },
    label: { type: String, enum: ["checked_by_site", "your_own_word", "not_graded"], default: "not_graded" },
    feedback: { type: String, default: "" },
    at: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true, collection: "lesson_submissions" }
);

export const LessonSubmission =
  mongoose.models.LessonSubmission || mongoose.model("LessonSubmission", LessonSubmissionSchema);
