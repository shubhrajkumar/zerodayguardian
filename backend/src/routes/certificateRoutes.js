import { Router } from "express";
import { Course } from "../models/Course.mjs";
import { LessonSubmission } from "../models/LessonSubmission.mjs";
import { Certificate, newCertificateCode } from "../models/Certificate.mjs";
import { requireAuth } from "../middleware/auth.mjs";
import { requireCsrf } from "../middleware/csrf.mjs";

const router = Router();

// The revision the certificate attests to: the course's own version when it has
// one, otherwise the distinct lesson versions in order, so a change to any lesson
// later cannot be mistaken for the course that was completed.
const courseContentVersion = (course) => {
  const own = String(course.contentVersion || "").trim();
  if (own) return own;
  const versions = new Set();
  for (const module of course.modules || []) {
    for (const lesson of module.lessons || []) {
      const v = String(lesson?.contentVersion || "").trim();
      if (v) versions.add(v);
    }
  }
  return [...versions].sort().join(",");
};

const lessonSlugsOf = (course) => {
  const slugs = [];
  for (const module of course.modules || []) {
    for (const lesson of module.lessons || []) {
      if (lesson?.slug) slugs.push(String(lesson.slug).toLowerCase());
    }
  }
  return slugs;
};

// A lesson counts only when the server itself recorded a checked answer that was
// correct. Reading a lesson, or progress the browser claims, is not enough: the
// certificate says "completed the checked work", so the checked work has to exist
// on the server.
const outstandingLessons = async (userId, courseSlug, lessonSlugs) => {
  if (!lessonSlugs.length) return ["no_lessons"];
  const rows = await LessonSubmission.find({
    userId,
    courseSlug,
    type: "answer",
    correct: true,
  })
    .select({ lessonSlug: 1 })
    .lean();
  const done = new Set(rows.map((row) => String(row.lessonSlug || "").toLowerCase()));
  return lessonSlugs.filter((slug) => !done.has(slug));
};

// The certificate for the signed-in learner and course, issued now if the checked
// work is complete and not issued before.
router.post("/:courseSlug", requireAuth, requireCsrf, async (req, res) => {
  try {
    const courseSlug = String(req.params.courseSlug || "").trim().toLowerCase();
    const course = await Course.findOne({ slug: courseSlug }).lean();
    if (!course) {
      return res.status(404).json({ success: false, code: "course_not_found" });
    }

    const existing = await Certificate.findOne({ userId: req.user.sub, courseSlug }).lean();
    if (existing) {
      return res.json({
        success: true,
        alreadyIssued: true,
        certificate: {
          code: existing.code,
          courseSlug: existing.courseSlug,
          courseTitle: existing.courseTitle,
          recipientName: existing.recipientName,
          lessonsChecked: existing.lessonsChecked,
          contentVersion: existing.contentVersion || "",
          issuedAt: existing.issuedAt,
        },
      });
    }

    const lessonSlugs = lessonSlugsOf(course);
    const outstanding = await outstandingLessons(req.user.sub, courseSlug, lessonSlugs);
    if (outstanding.length) {
      return res.status(409).json({
        success: false,
        code: "checked_work_incomplete",
        outstanding,
        message:
          "A completion certificate is issued only when every lesson in the course has a checked answer recorded on the server.",
      });
    }

    const recipientName = String(req.body?.recipientName || req.user.name || "").trim().slice(0, 120);
    if (!recipientName) {
      return res.status(400).json({ success: false, code: "name_required" });
    }

    const certificate = await Certificate.create({
      code: newCertificateCode(),
      userId: req.user.sub,
      courseSlug,
      courseTitle: String(course.title || courseSlug),
      recipientName,
      lessonsChecked: lessonSlugs.length,
      contentVersion: courseContentVersion(course),
      issuedAt: new Date(),
    });

    return res.json({
      success: true,
      alreadyIssued: false,
      certificate: {
        code: certificate.code,
        courseSlug: certificate.courseSlug,
        courseTitle: certificate.courseTitle,
        recipientName: certificate.recipientName,
        lessonsChecked: certificate.lessonsChecked,
        contentVersion: certificate.contentVersion,
        issuedAt: certificate.issuedAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to issue certificate" });
  }
});

// The certificates the signed-in learner holds.
router.get("/mine", requireAuth, async (req, res) => {
  try {
    const rows = await Certificate.find({ userId: req.user.sub, revokedAt: null })
      .sort({ issuedAt: -1 })
      .lean();
    return res.json({
      success: true,
      certificates: rows.map((row) => ({
        code: row.code,
        courseSlug: row.courseSlug,
        courseTitle: row.courseTitle,
        recipientName: row.recipientName,
        lessonsChecked: row.lessonsChecked,
        contentVersion: row.contentVersion || "",
        issuedAt: row.issuedAt,
      })),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to read certificates" });
  }
});

// Public verification. It returns what the certificate says and nothing else about
// the person: no account, no email, no id.
router.get("/verify/:code", async (req, res) => {
  try {
    const code = String(req.params.code || "").trim();
    const row = await Certificate.findOne({ code, revokedAt: null }).lean();
    if (!row) {
      return res.status(404).json({ success: false, code: "certificate_not_found" });
    }
    return res.json({
      success: true,
      certificate: {
        code: row.code,
        courseSlug: row.courseSlug,
        courseTitle: row.courseTitle,
        recipientName: row.recipientName,
        lessonsChecked: row.lessonsChecked,
        contentVersion: row.contentVersion || "",
        issuedAt: row.issuedAt,
        statement:
          "Completed the checked work in this course. This is a record of work done on this site, not a certification or an accreditation.",
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to verify certificate" });
  }
});

export default router;
