/**
 * seedLearningContent.mjs
 *
 * Inserts the built-in Learn catalog (courses + learning tracks) into MongoDB.
 *
 * Why this exists: GET /api/learning/paths used to return a hardcoded empty
 * array, and nothing in the repository ever wrote a Course document, so the
 * Learn page had nothing to show on any deployment.
 *
 * Design rules:
 *  - Insert only. Existing documents are never overwritten unless the caller
 *    passes overwrite: true, so content edited in the database stays edited.
 *  - Idempotent. The slug is the key, so running this twice inserts nothing the
 *    second time and a redeploy cannot create duplicates.
 *  - Non-fatal. Every document is written inside its own try/catch and errors
 *    are returned, never thrown, because this runs during server boot.
 *
 * Modes:
 *  - "if-empty"      (boot) write only when the collection has no documents
 *  - "upsert-missing" (CLI) write the documents whose slug is not in the database
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Course } from "../models/Course.mjs";
import { LearningPath } from "../models/LearningPath.mjs";
import { Mission } from "../models/Mission.mjs";
import { COURSES, LEARNING_PATHS, MISSIONS } from "./learningContent/index.mjs";

// Fixed publish date so repeated runs produce identical documents.
const PUBLISHED_AT = new Date("2026-12-30T09:00:00.000Z");

const log = (message, data) => {
  console.log(`[seed-learning] ${data ? `${message} ${JSON.stringify(data)}` : message}`);
};

const withCourseDefaults = (course) => {
  const modules = (course.modules || []).map((module, index) => ({
    order: index,
    type: "lesson",
    duration: 20,
    points: 50,
    description: "",
    content: "",
    resources: [],
    quizQuestions: [],
    labReference: "",
    ...module,
  }));

  const totalDuration = modules.reduce((sum, module) => sum + Number(module.duration || 0), 0);
  const totalPoints = modules.reduce((sum, module) => sum + Number(module.points || 0), 0);

  return {
    shortDescription: "",
    icon: "book-open",
    color: "#00d4ff",
    prerequisites: [],
    learningOutcomes: [],
    tags: [],
    enrollmentCount: 0,
    averageRating: 0,
    ...course,
    modules,
    moduleCount: modules.length,
    totalDuration,
    totalPoints,
    isActive: true,
    isPublished: true,
    publishedAt: course.publishedAt || PUBLISHED_AT,
  };
};

const withPathDefaults = (path, courseMinutes = new Map()) => {
  // Track hours are derived from the courses the track contains, so the number
  // can never drift away from the content behind it.
  const totalMinutes = (path.courseSlugs || []).reduce(
    (sum, slug) => sum + Number(courseMinutes.get(slug) || 0),
    0
  );
  return {
    summary: "",
    version: 1,
    courseSlugs: [],
    missionNumbers: [],
    tags: [],
    ...path,
    estimatedHours: Math.round((totalMinutes / 60) * 10) / 10,
    isActive: true,
    isPublished: true,
    publishedAt: path.publishedAt || PUBLISHED_AT,
  };
};

/**
 * Catch catalog mistakes before they reach the database: a duplicate slug, or a
 * track pointing at a course that does not exist.
 */
export const validateCatalog = ({ courses = COURSES, paths = LEARNING_PATHS } = {}) => {
  const problems = [];
  const seen = new Set();
  for (const course of courses) {
    if (seen.has(course.slug)) problems.push(`duplicate course slug: ${course.slug}`);
    seen.add(course.slug);
    if (!Array.isArray(course.modules) || course.modules.length === 0) {
      problems.push(`course has no modules: ${course.slug}`);
    }
  }
  for (const path of paths) {
    for (const slug of path.courseSlugs || []) {
      if (!seen.has(slug)) problems.push(`track ${path.slug} references unknown course: ${slug}`);
    }
  }
  return problems;
};

// Mission category is a display filter on /missions. Release 1 missions are
// mapped explicitly rather than guessed from the title.
const MISSION_CATEGORY = {
  M1: "Recon",
  M2: "Analysis",
  M3: "Analysis",
  M4: "Social Engineering",
  M5: "Analysis",
};

const REVIEW_IN_MONTHS = 6;

const withMissionDefaults = (mission) => {
  const missionId = String(mission.mission_id || "").trim();
  const nextReview = new Date(PUBLISHED_AT);
  nextReview.setMonth(nextReview.getMonth() + REVIEW_IN_MONTHS);
  return {
    slug: missionId.toLowerCase(),
    title: mission.title,
    description: mission.objective,
    type: "story",
    difficulty: mission.skill_level || "beginner",
    category: MISSION_CATEGORY[missionId] || "Analysis",
    points: 50,
    xpReward: 100,
    objectives: (mission.tasks || []).map((task, index) => ({ description: task, order: index + 1 })),
    tags: ["release-1", "beginner"],
    isActive: true,
    missionId,
    linkedCourse: mission.linked_course || "",
    environment: mission.environment || "",
    evidenceRequired: mission.evidence_required || [],
    evaluationWeights: mission.evaluation_weights || {},
    skillRecord: mission.skill_record || [],
    contentStatus: "draft",
    lastReviewed: PUBLISHED_AT,
    nextReview,
  };
};

const writeMissing = async (Model, documents, label, { overwrite = false } = {}) => {
  let inserted = 0;
  let replaced = 0;
  let skipped = 0;
  const errors = [];

  for (const document of documents) {
    try {
      if (overwrite) {
        const result = await Model.updateOne({ slug: document.slug }, { $set: document }, { upsert: true });
        if (result.upsertedCount > 0) inserted += 1;
        else replaced += 1;
        continue;
      }
      const result = await Model.updateOne(
        { slug: document.slug },
        { $setOnInsert: document },
        { upsert: true }
      );
      if (result.upsertedCount > 0) inserted += 1;
      else skipped += 1;
    } catch (error) {
      errors.push({ slug: document.slug, message: String(error?.message || error) });
    }
  }

  log(`${label} seed finished`, { inserted, replaced, skipped, failed: errors.length });
  if (errors.length > 0) log(`${label} seed errors`, errors.slice(0, 5));
  return { inserted, replaced, skipped, failed: errors.length, errors };
};

const COURSE_CONTENT_FIELDS = ["description", "shortDescription", "learningOutcomes", "tags", "modules", "moduleCount", "totalDuration", "totalPoints"];

const plain = (value) => (value === undefined ? null : JSON.parse(JSON.stringify(value)));

// Length used in the dry run: characters for strings, serialized bytes for
// arrays and objects, 0 for a missing value.
const valueLength = (value) => {
  if (value === undefined || value === null) return 0;
  if (typeof value === "string") return value.length;
  return JSON.stringify(value).length;
};

// Hard guard: the update document may only contain the content fields above.
// If anything else appears, the sync refuses to run.
const assertContentOnlyUpdate = (update) => {
  for (const key of Object.keys(update)) {
    if (!COURSE_CONTENT_FIELDS.includes(key)) {
      throw new Error(`sync-content refused: ${key} is not a course content field`);
    }
  }
  if (Object.prototype.hasOwnProperty.call(update, "slug") || Object.prototype.hasOwnProperty.call(update, "_id")) {
    throw new Error("sync-content refused: slug and _id are not content fields");
  }
};

const BACKUP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../backups");

// Dump every current course document to a timestamped JSON file before any
// write. The file is untracked; see .gitignore.
const backupCourses = async () => {
  const courses = await Course.find({}).lean();
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const file = path.join(BACKUP_DIR, `courses-backup-${stamp}.json`);
  const payload = {
    exportedAt: new Date().toISOString(),
    collection: "courses",
    count: courses.length,
    courses,
  };
  fs.writeFileSync(file, JSON.stringify(payload, null, 2));
  log("Course backup written", { file, count: courses.length });
  return { path: file, count: courses.length };
};

const syncCourseContent = async (documents, { dryRun = false } = {}) => {
  const result = { inserted: 0, updated: 0, skipped: 0, failed: 0, errors: [] };

  for (const document of documents) {
    try {
      const existing = await Course.findOne({ slug: document.slug }).lean();
      if (!existing) {
        if (dryRun) {
          log(`DRY RUN ${document.slug} | would insert (no existing document)`);
          for (const field of COURSE_CONTENT_FIELDS) {
            log(
              `DRY RUN ${document.slug} | ${field} | current length 0 | new length ${valueLength(document[field])}`
            );
          }
          result.inserted += 1;
          continue;
        }
        await Course.create(document);
        result.inserted += 1;
        log(`Course ${document.slug}: inserted`);
        continue;
      }

      const changes = COURSE_CONTENT_FIELDS.filter(
        (field) => JSON.stringify(plain(existing[field])) !== JSON.stringify(plain(document[field]))
      );
      if (changes.length === 0) {
        if (dryRun) log(`DRY RUN ${document.slug} | no changes`);
        else log(`Course ${document.slug}: skipped (content unchanged)`);
        result.skipped += 1;
        continue;
      }

      if (dryRun) {
        for (const field of changes) {
          log(
            `DRY RUN ${document.slug} | ${field} | current length ${valueLength(existing[field])} | new length ${valueLength(document[field])}`
          );
        }
        result.updated += 1;
        continue;
      }

      const update = {};
      for (const field of COURSE_CONTENT_FIELDS) update[field] = document[field];
      assertContentOnlyUpdate(update);
      await Course.updateOne({ slug: document.slug }, { $set: update });
      result.updated += 1;
      log(`Course ${document.slug}: updated`);
    } catch (error) {
      result.failed += 1;
      const message = String(error?.message || error);
      result.errors.push({ slug: document.slug, message });
      log(`Course ${document.slug}: failed`, { message });
    }
  }

  log(dryRun ? "Course content dry run finished" : "Course content sync finished", {
    inserted: result.inserted,
    updated: result.updated,
    skipped: result.skipped,
    failed: result.failed,
  });
  return result;
};

/**
 * seedLearningContent({ mode, overwrite })
 *
 * @param {"if-empty"|"upsert-missing"|"sync-content"} [options.mode="if-empty"]
 * @param {boolean} [options.overwrite=false] replace existing documents (destructive)
 */
export const seedLearningContent = async ({ mode = "if-empty", overwrite = false, dryRun = false, course = "" } = {}) => {
  const problems = validateCatalog();
  if (problems.length > 0) {
    log("Catalog validation failed; nothing written", { problems: problems.slice(0, 10) });
    return { skipped: true, validationFailed: true, problems };
  }

  if (mode === "if-empty") {
    const [courseCount, pathCount, missionCount] = await Promise.all([
      Course.countDocuments({}),
      LearningPath.countDocuments({}),
      Mission.countDocuments({ missionId: { $ne: "" } }),
    ]);
    if (courseCount > 0 && pathCount > 0 && missionCount > 0) {
      log("Catalog already has content; nothing to do", { courseCount, pathCount, missionCount });
      return { skipped: true, courseCount, pathCount, missionCount };
    }
    log("Catalog is empty; inserting built-in content", { courseCount, pathCount, missionCount });
  }

  const courses = COURSES.map(withCourseDefaults);

  if (mode === "sync-content") {
    const targetSlug = String(course || "").trim();
    if (!targetSlug || targetSlug.startsWith("--")) {
      throw new Error("sync-content refused: --course <slug> is required; there is no run-all mode");
    }
    const targets = courses.filter((seedCourse) => seedCourse.slug === targetSlug);
    if (targets.length === 0) {
      throw new Error(`sync-content: no seed course matches slug "${targetSlug}"`);
    }
    if (dryRun) {
      log("Content sync dry run: no writes will be made", { courses: targets.map((course) => course.slug) });
      const courseResult = await syncCourseContent(targets, { dryRun: true });
      return { skipped: false, mode, dryRun: true, courses: courseResult };
    }
    const backup = await backupCourses();
    const courseResult = await syncCourseContent(targets, { dryRun: false });
    log("Content sync totals", {
      inserted: courseResult.inserted,
      updated: courseResult.updated,
      skipped: courseResult.skipped,
      failed: courseResult.failed,
      backupFile: backup.path,
    });
    return { skipped: false, mode, backupPath: backup.path, backupCount: backup.count, courses: courseResult };
  }

  const courseMinutes = new Map(courses.map((course) => [course.slug, course.totalDuration]));
  const paths = LEARNING_PATHS.map((path) => withPathDefaults(path, courseMinutes));

  const missions = MISSIONS.map(withMissionDefaults);

  const courseResult = await writeMissing(Course, courses, "Course", { overwrite });
  const pathResult = await writeMissing(LearningPath, paths, "LearningPath", { overwrite });
  const missionResult = await writeMissing(Mission, missions, "Mission", { overwrite });

  return {
    skipped: false,
    courses: courseResult,
    paths: pathResult,
    missions: missionResult,
  };
};
