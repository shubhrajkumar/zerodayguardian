import { lessonScreensBySlug } from "../data/lessonScreens.mjs";

// A bundled lesson that Mongo does not have yet needs a home in the course.
// The placement is explicit here rather than guessed from the slug.
const BUNDLED_PLACEMENT = {
  "text-is-a-mapping-hex-and-base64": { moduleSlug: "what-a-computer-actually-does", order: 4 },
};

export const stripAnswerKeys = (screens) => {
  if (!screens || typeof screens !== "object") return screens;
  const out = { ...screens };
  if (Array.isArray(out.questions)) {
    out.questions = out.questions.map((question) => {
      if (!question || typeof question !== "object") return question;
      const { correctOptionIds, acceptedAnswers, requiredPoints, ...rest } = question;
      return rest;
    });
  }
  if (out.evidence && typeof out.evidence === "object") {
    const { check, ...rest } = out.evidence;
    out.evidence = rest;
  }
  return out;
};

export const mergeBundledLessons = (course) => {
  const courseSlug = course?.slug;
  const bundled = Object.values(lessonScreensBySlug || {}).filter(
    (entry) => entry && entry.courseSlug === courseSlug && entry.lessonSlug,
  );
  const present = new Set();

  const modules = (course?.modules || []).map((module) => ({
    ...module,
    lessons: (module.lessons || []).map((lesson) => {
      present.add(lesson.slug);
      const entry = lessonScreensBySlug?.[lesson.slug];
      if (!entry || entry.courseSlug !== courseSlug) {
        return { ...lesson, screens: stripAnswerKeys(lesson.screens) };
      }
      return {
        ...lesson,
        title: entry.title || lesson.title,
        objective: entry.screens?.objective ?? lesson.objective,
        contentVersion: entry.contentVersion ?? lesson.contentVersion,
        screens: stripAnswerKeys(entry.screens),
        source: "bundled",
      };
    }),
  }));

  for (const entry of bundled) {
    if (present.has(entry.lessonSlug)) continue;
    const placement = BUNDLED_PLACEMENT[entry.lessonSlug];
    const target = placement ? modules.find((module) => module.slug === placement.moduleSlug) : null;
    if (!target) continue;
    present.add(entry.lessonSlug);
    target.lessons.push({
      slug: entry.lessonSlug,
      title: entry.title,
      order: placement.order,
      objective: entry.screens?.objective ?? null,
      contentVersion: entry.contentVersion ?? null,
      screens: stripAnswerKeys(entry.screens),
      source: "bundled",
    });
  }

  for (const module of modules) {
    module.lessons.sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0));
  }

  return {
    ...course,
    modules,
    lessonCount: modules.reduce((total, module) => total + module.lessons.length, 0),
  };
};
