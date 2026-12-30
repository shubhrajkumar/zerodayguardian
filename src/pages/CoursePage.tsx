/**
 * CoursePage — the lesson reader for a single course, at /learn/:courseSlug.
 *
 * Reads GET /api/courses/:slug. Degrades honestly: a course whose lessons have
 * no written body yet says so instead of rendering empty sections.
 */
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock3 } from "lucide-react";
import { apiGetJson } from "@/lib/apiClient";

type LessonKnowledgeCheck = {
  question?: string;
  options?: string[];
  answer?: string;
  explanation?: string;
};

type Lesson = {
  title: string;
  slug: string;
  order?: number;
  objective?: string;
  body?: string;
  practice?: string;
  knowledgeCheck?: LessonKnowledgeCheck;
  estimatedMinutes?: number;
};

type CourseModule = {
  title: string;
  slug: string;
  order?: number;
  description?: string;
  lessons?: Lesson[];
};

type CourseDetail = {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty?: string;
  category?: string;
  status?: string;
  moduleCount?: number;
  totalDuration?: number;
  modules?: CourseModule[];
};

const paragraphs = (body: string) =>
  String(body || "")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

const levelLabel = (value?: string) => {
  const normalized = String(value || "").trim();
  if (!normalized) return "";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase();
};

const CoursePage = () => {
  const { courseSlug = "" } = useParams<{ courseSlug: string }>();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    let active = true;
    setState("loading");
    setCourse(null);

    apiGetJson<{ course: CourseDetail }>(`/api/courses/${encodeURIComponent(courseSlug)}`)
      .then((value) => {
        if (!active) return;
        setCourse(value?.course || null);
        setState(value?.course ? "ready" : "missing");
      })
      .catch(() => {
        if (!active) return;
        setState("missing");
      });

    return () => {
      active = false;
    };
  }, [courseSlug]);

  if (state === "loading") {
    return (
      <div className="container grid-bg mx-auto px-4 py-10 page-shell md:py-12">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="skeleton-block h-10 w-56 rounded-2xl" />
          <div className="skeleton-block h-64 rounded-[28px]" />
        </div>
      </div>
    );
  }

  if (state === "missing" || !course) {
    return (
      <div className="container grid-bg mx-auto px-4 py-10 page-shell md:py-12">
        <div className="mx-auto max-w-3xl space-y-4">
          <Link to="/learn" className="terminal-font inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to Learn
          </Link>
          <div className="cyber-card rounded-[28px] p-6 md:p-8">
            <h1 className="glow-text text-2xl font-semibold text-white">This course is not available</h1>
            <p className="mt-3 text-sm leading-6 text-slate-300/85">
              Either the link is wrong or the course is not published yet. The Learn page lists everything that is live right now.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const modules = course.modules || [];
  const allLessons = modules.flatMap((module) => module.lessons || []);
  const writtenLessons = allLessons.filter((lesson) => (lesson.body || "").trim().length > 0);
  const courseStatus: "written" | "partial" | "outline" =
    writtenLessons.length === 0 ? "outline" : writtenLessons.length === allLessons.length ? "written" : "partial";
  const statusCopy: Record<typeof courseStatus, { label: string; tone: string; text: string }> = {
    written: {
      label: "Written",
      tone: "border-emerald-300/22 bg-emerald-400/10 text-emerald-100",
      text: "Every lesson in this course has its written text published.",
    },
    partial: {
      label: "Partially written",
      tone: "border-amber-400/20 bg-amber-400/8 text-amber-200",
      text: `${writtenLessons.length} of ${allLessons.length} lessons are written. The rest are outline only and say so.`,
    },
    outline: {
      label: "Outline only",
      tone: "border-white/10 bg-white/[0.04] text-slate-300",
      text: "The outline is final, the written lessons are not produced yet. Nothing on this page is a placeholder.",
    },
  };
  const status = statusCopy[courseStatus];

  return (
    <div className="container grid-bg mx-auto px-4 py-10 page-shell md:py-12">
      <div className="mx-auto max-w-4xl space-y-5">
        <Link to="/learn" className="terminal-font inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Learn
        </Link>

        <header className="cyber-card rounded-[28px] p-6 md:p-8">
          <p className="terminal-font text-[11px] uppercase tracking-[0.2em] text-slate-400">Course</p>
          <h1 className="glow-text mt-2 text-3xl font-bold text-white md:text-4xl">{course.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-xs uppercase tracking-[0.16em] text-slate-400">
            <span className={`rounded-full border px-3 py-1 ${status.tone}`}>{status.label}</span>
            {course.difficulty ? (
              <span className="rounded-full border border-white/8 bg-white/[0.03] px-3 py-1">{levelLabel(course.difficulty)}</span>
            ) : null}
            <span className="rounded-full border border-white/8 bg-white/[0.03] px-3 py-1">{modules.length} modules</span>
            <span className="rounded-full border border-white/8 bg-white/[0.03] px-3 py-1">{writtenLessons.length} written lessons</span>
            {course.totalDuration ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1">
                <Clock3 className="h-3.5 w-3.5" /> {Math.max(1, Math.round(course.totalDuration / 60))}h
              </span>
            ) : null}
          </div>
          <p className="mt-5 text-base leading-7 text-slate-200">{course.description}</p>
        </header>

        {courseStatus === "outline" ? (
          <div className="rounded-[28px] border border-amber-400/20 bg-amber-400/5 p-6">
            <p className="text-base font-semibold text-white">The lessons for this course are not written yet</p>
            <p className="mt-2 text-sm leading-6 text-slate-300/85">
              The course outline below is final. Written lessons are being published course by course, starting with Computing Fundamentals.
              Nothing here is a placeholder: what you see is everything that exists today.
            </p>
          </div>
        ) : null}

        <div className="space-y-4">
          {modules.map((module, moduleIndex) => {
            const lessons = module.lessons || [];
            return (
              <section key={module.slug} className="cyber-card rounded-[28px] p-5 md:p-6">
                <p className="terminal-font text-[11px] uppercase tracking-[0.2em] text-slate-400">
                  Module {moduleIndex + 1}
                </p>
                <h2 className="mt-2 text-xl font-semibold text-white">{module.title}</h2>

                <div className="mt-4 space-y-3">
                  {lessons.map((lesson, lessonIndex) => {
                    const written = (lesson.body || "").trim().length > 0;
                    return (
                      <details key={lesson.slug} className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                        <summary className="cursor-pointer text-sm font-semibold text-white">
                          {moduleIndex + 1}.{lessonIndex + 1} {lesson.title}
                          {written ? null : (
                            <span className="ml-2 terminal-font text-[10px] uppercase tracking-[0.16em] text-amber-300/80">outline</span>
                          )}
                        </summary>

                        {written ? (
                          <div className="mt-4 space-y-4">
                            {lesson.objective ? (
                              <p className="text-sm leading-6 text-slate-300/85">
                                <span className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">Objective </span>
                                {lesson.objective}
                              </p>
                            ) : null}

                            {paragraphs(lesson.body || "").map((paragraph, index) => (
                              <p key={`${lesson.slug}-p-${index}`} className="text-sm leading-7 text-slate-200">
                                {paragraph}
                              </p>
                            ))}

                            {lesson.practice ? (
                              <div className="rounded-2xl border border-emerald-300/20 bg-emerald-400/5 px-4 py-3">
                                <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-emerald-200/80">Practice</p>
                                <p className="mt-2 text-sm leading-6 text-slate-200">{lesson.practice}</p>
                              </div>
                            ) : null}

                            {lesson.knowledgeCheck?.question ? (
                              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                                <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">Knowledge check</p>
                                <p className="mt-2 text-sm leading-6 text-slate-200">{lesson.knowledgeCheck.question}</p>
                                {lesson.knowledgeCheck.options?.length ? (
                                  <ul className="mt-2 space-y-1 text-sm text-slate-300/85">
                                    {lesson.knowledgeCheck.options.map((option) => (
                                      <li key={`${lesson.slug}-opt-${option}`}>{option}</li>
                                    ))}
                                  </ul>
                                ) : null}
                                {lesson.knowledgeCheck.answer ? (
                                  <details className="mt-3">
                                    <summary className="cursor-pointer terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-400">
                                      Show answer
                                    </summary>
                                    <p className="mt-2 text-sm leading-6 text-slate-200">{lesson.knowledgeCheck.answer}</p>
                                    {lesson.knowledgeCheck.explanation ? (
                                      <p className="mt-2 text-sm leading-6 text-slate-300/85">{lesson.knowledgeCheck.explanation}</p>
                                    ) : null}
                                  </details>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        ) : (
                          <p className="mt-3 text-sm leading-6 text-slate-400">
                            Not written yet. The lesson title is fixed; the text is still being produced.
                          </p>
                        )}
                      </details>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CoursePage;
