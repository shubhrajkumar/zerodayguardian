import mongoose from "mongoose";

// ── Lesson standard (directive, 1 January 2027) ─────────────────────────
// A lesson is only "ready" when all eight components exist and a review covers
// the current revision. Readiness is computed on the server and stored with the
// reason it is not ready; no client can set it.

const LessonQuestionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    prompt: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["single_choice", "multi_choice", "short_answer"],
      default: "single_choice",
    },
    options: [{ id: { type: String, trim: true }, text: { type: String, trim: true } }],
    // Answer keys never leave the server.
    correctOptionIds: { type: [{ type: String, trim: true }], default: [], select: false },
    acceptedAnswers: { type: [{ type: String, trim: true }], default: [], select: false },
    explanation: { type: String, default: "" },
    label: {
      type: String,
      enum: ["checked_by_site", "your_own_word", "not_graded"],
      default: "checked_by_site",
    },
  },
  { _id: false }
);

const LessonEvidenceSchema = new mongoose.Schema(
  {
    required: { type: Boolean, default: false },
    kind: {
      type: String,
      enum: ["command_output", "screenshot", "structured_response", "lab_submission"],
      default: "structured_response",
    },
    rubric: { type: String, default: "" },
    label: {
      type: String,
      enum: ["checked_by_site", "your_own_word", "not_graded"],
      default: "your_own_word",
    },
  },
  { _id: false }
);

const LessonScreensSchema = new mongoose.Schema(
  {
    objective: { type: String, default: "" },
    tryIt: { type: String, default: "" },
    explanation: { type: String, default: "" },
    questions: { type: [LessonQuestionSchema], default: [] },
    independentTask: { type: String, default: "" },
    evidence: { type: LessonEvidenceSchema, default: () => ({}) },
    mistakes: {
      type: [
        {
          mistake: { type: String, default: "" },
          why: { type: String, default: "" },
          consequence: { type: String, default: "" },
          recognise: { type: String, default: "" },
        },
      ],
      default: [],
    },
    nextStep: { type: String, default: "" },
  },
  { _id: false }
);

const LessonReadinessSchema = new mongoose.Schema(
  {
    status: { type: String, enum: ["incomplete", "written", "ready"], default: "incomplete" },
    missing: { type: [String], default: [] },
    computedAt: { type: Date, default: null },
    computedBy: { type: String, default: "server" },
  },
  { _id: false }
);

const LessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true, lowercase: true },
  order: { type: Number, default: 0 },
  objective: { type: String, default: "" },
  body: { type: String, default: "" },
  practice: { type: String, default: "" },
  knowledgeCheck: {
    question: { type: String, default: "" },
    options: [{ type: String }],
    answer: { type: String, default: "" },
    explanation: { type: String, default: "" },
  },
  estimatedMinutes: { type: Number, default: 10, min: 1 },
  contentVersion: { type: String, default: "1.0" },
  reviewedAt: { type: Date, default: null },
  reviewedBy: { type: String, default: "" },
  references: { type: [{ title: String, url: String }], default: [] },
  screens: { type: LessonScreensSchema, default: () => ({}) },
  readiness: { type: LessonReadinessSchema, default: () => ({}) },
  simulated: { type: Boolean, default: false },
});

const CourseModuleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true, lowercase: true },
  description: { type: String, default: "" },
  content: { type: String, default: "" },
  type: {
    type: String,
    enum: ["lesson", "quiz", "lab", "challenge", "video", "reading"],
    default: "lesson",
  },
  duration: { type: Number, default: 15, min: 1 }, // minutes
  order: { type: Number, default: 0 },
  points: { type: Number, default: 50, min: 0 },
  resources: [
    {
      title: { type: String, trim: true },
      url: { type: String, trim: true },
    },
  ],
  quizQuestions: [
    {
      question: { type: String, required: true },
      options: [{ type: String }],
      correctAnswer: { type: Number },
      explanation: { type: String, default: "" },
    },
  ],
  labReference: { type: String, default: "" }, // slug of related lab
  // Lessons are the reading unit a learner opens inside a module. Optional:
  // modules that predate this field keep working with content only.
  lessons: [LessonSchema],
});

const CourseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    description: { type: String, required: true, trim: true },
    shortDescription: { type: String, default: "", maxlength: 200 },
    category: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
      default: "Beginner",
      index: true,
    },
    topic: {
      type: String,
      enum: [
        "Web Security", "Network Security", "Cryptography", "Forensics",
        "OSINT", "Reverse Engineering", "Cloud Security", "IoT Security",
        "Social Engineering", "Python for Security", "Linux Security",
        "CTF Preparation", "Blue Team", "Red Team", "General"
      ],
      default: "General",
      index: true,
    },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced", "expert"],
      default: "beginner",
    },
    icon: { type: String, default: "book-open" },
    color: { type: String, default: "#00d4ff" },
    prerequisites: [{ type: String, trim: true }],
    learningOutcomes: [{ type: String, trim: true }],
    tags: [{ type: String, trim: true, lowercase: true }],
    totalDuration: { type: Number, default: 0, min: 0 }, // total minutes
    totalPoints: { type: Number, default: 0, min: 0 },
    moduleCount: { type: Number, default: 0, min: 0 },
    // Stored so the client reads a number the server computed, not one it derived.
    lessonCount: { type: Number, default: 0, min: 0 },
    modules: [CourseModuleSchema],
    isActive: { type: Boolean, default: true, index: true },
    isPublished: { type: Boolean, default: false, index: true },
    enrollmentCount: { type: Number, default: 0, min: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    coverImage: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    publishedAt: { type: Date, default: null },
    contentVersion: { type: String, default: "1.0" },
    reviewedAt: { type: Date, default: null },
    reviewedBy: { type: String, default: "" },
    references: { type: [{ title: String, url: String }], default: [] },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
    collection: "courses",
  }
);

CourseSchema.index({ isPublished: 1, category: 1 });
CourseSchema.index({ topic: 1, isPublished: 1 });
CourseSchema.index({ tags: 1 });
CourseSchema.index({ publishedAt: -1 });
CourseSchema.index({ enrollmentCount: -1 });

// Recompute every lesson's readiness from what is actually stored, whenever the
// lesson content changes. A supplied readiness object is replaced, never trusted.
CourseSchema.pre("save", async function recomputeReadiness(next) {
  try {
    if (!this.isModified("modules")) return next();
    const { LessonReviewEvent } = await import("./LessonReviewEvent.mjs");
    const { computeLessonReadiness } = await import("../services/lessonReadiness.mjs");

    const events = await LessonReviewEvent.find({ courseSlug: this.slug, kind: "automated" })
      .sort({ at: -1 })
      .lean();
    const latestByLesson = new Map();
    for (const event of events) {
      if (!latestByLesson.has(event.lessonSlug)) latestByLesson.set(event.lessonSlug, event);
    }

    this.moduleCount = (this.modules || []).length;
    this.lessonCount = (this.modules || []).reduce(
      (total, module) => total + (Array.isArray(module.lessons) ? module.lessons.length : 0),
      0,
    );

    for (const module of this.modules || []) {
      for (const lesson of module.lessons || []) {
        lesson.readiness = computeLessonReadiness(lesson, {
          contentVersion: lesson.contentVersion,
          latestAutomatedReview: latestByLesson.get(lesson.slug) || null,
        });
      }
    }
    return next();
  } catch (error) {
    return next(error);
  }
});

export const Course = mongoose.models.Course || mongoose.model("Course", CourseSchema);
