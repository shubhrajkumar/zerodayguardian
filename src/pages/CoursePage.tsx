/**
 * CoursePage — the lesson reader for a single course, at /learn/:courseSlug.
 *
 * Reads GET /api/courses/:slug. Degrades honestly: a course whose lessons have
 * no written body yet says so instead of rendering empty sections.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock3 } from "lucide-react";
import { apiGetJson } from "@/lib/apiClient";

type LessonKnowledgeCheck = {
  question?: string;
  options?: string[];
  answer?: string;
  explanation?: string;
  correctIndex?: number | null;
};

type LessonReference = { title?: string; url?: string };

type VersionSpecificEntry = {
  tool?: string;
  version?: string;
  checkedOn?: string;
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
  objectives?: string[];
  deepDive?: string;
  demonstration?: { text?: string; expectedOutput?: string };
  guidedPractice?: { steps?: string[]; expectedResult?: string; ifItFails?: string };
  mission?: string;
  reflection?: string;
  versionSpecific?: VersionSpecificEntry[];
  references?: LessonReference[];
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
  updatedAt?: string;
  contentVersion?: string;
  modules?: CourseModule[];
};

const PARAGRAPH_TARGET_CHARS = 350;

type LessonBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "code"; lines: string[] };

// Split an over-long paragraph at sentence boundaries so a lesson reads as short
// paragraphs instead of one wall of text. Never cuts mid-sentence.
// Split at sentence boundaries by slicing the string, never by collecting regex
// matches: collecting matches drops any text the engine skips over, which is how
// "On Ubuntu 24.04" once lost its opening words.
const splitSentences = (text: string): string[] => {
  const sentences: string[] = [];
  const boundary = /[.!?](?=\s)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = boundary.exec(text)) !== null) {
    const end = match.index + 1;
    sentences.push(text.slice(lastIndex, end));
    lastIndex = end;
  }
  if (lastIndex < text.length) sentences.push(text.slice(lastIndex));
  return sentences.filter((sentence) => sentence.length > 0);
};

const splitParagraph = (text: string): string[] => {
  if (text.length <= PARAGRAPH_TARGET_CHARS) return [text];
  const sentences = splitSentences(text);
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    const next = `${current}${sentence}`;
    if (current.trim() && next.trim().length > PARAGRAPH_TARGET_CHARS) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = next;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length > 0 ? chunks : [text];
};

const toBlocks = (body: string): LessonBlock[] => {
  const parts = String(body || "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  const blocks: LessonBlock[] = [];
  for (const part of parts) {
    const lines = part.split("\n").filter((line) => line.trim().length > 0);

    if (part.startsWith("```")) {
      blocks.push({ kind: "code", lines: lines.filter((line) => !line.startsWith("```")) });
      continue;
    }
    if (lines.length > 1 && lines.every((line) => /^(?:\s{2,}|\t)\S/.test(line))) {
      blocks.push({ kind: "code", lines: lines.map((line) => line.replace(/^(?:\s{2,}|\t)/, "")) });
      continue;
    }
    if (/^#{1,6}\s+/.test(part)) {
      blocks.push({ kind: "heading", text: part.replace(/^#{1,6}\s+/, "") });
      continue;
    }
    if (lines.every((line) => /^[-*]\s+/.test(line))) {
      blocks.push({ kind: "list", ordered: false, items: lines.map((line) => line.replace(/^[-*]\s+/, "")) });
      continue;
    }
    if (lines.every((line) => /^\d+[.)]\s+/.test(line))) {
      blocks.push({ kind: "list", ordered: true, items: lines.map((line) => line.replace(/^\d+[.)]\s+/, "")) });
      continue;
    }

    for (const chunk of splitParagraph(part.replace(/\n/g, " "))) {
      blocks.push({ kind: "paragraph", text: chunk });
    }
  }
  return blocks;
};

// Inline **bold** and `code` only. No markdown library, no HTML injection.
const renderInline = (text: string): ReactNode[] => {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      nodes.push(
        <strong key={`strong-${key++}`} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else {
      nodes.push(
        <code key={`code-${key++}`} className="rounded bg-white/10 px-1 py-0.5 font-mono text-[0.85em] text-cyan-100">
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
};

const renderBlock = (block: LessonBlock, key: string) => {
  if (block.kind === "heading") {
    return (
      <h3 key={key} className="text-base font-semibold text-white">
        {renderInline(block.text)}
      </h3>
    );
  }
  if (block.kind === "code") {
    return (
      <pre
        key={key}
        className="overflow-x-auto rounded-xl border border-white/8 bg-black/40 p-3 font-mono text-[12px] leading-6 text-cyan-100"
      >
        <code>{block.lines.join("\n")}</code>
      </pre>
    );
  }
  if (block.kind === "list") {
    const items = block.items.map((item, index) => (
      <li key={`${key}-item-${index}`}>{renderInline(item)}</li>
    ));
    return block.ordered ? (
      <ol key={key} className="list-decimal space-y-1 pl-5 text-sm leading-7 text-slate-200">
        {items}
      </ol>
    ) : (
      <ul key={key} className="list-disc space-y-1 pl-5 text-sm leading-7 text-slate-200">
        {items}
      </ul>
    );
  }
  return (
    <p key={key} className="text-sm leading-7 text-slate-200">
      {renderInline(block.text)}
    </p>
  );
};

// Two blocks per section, with a position label and a thin progress line, so a
// reader can see where they are in a lesson instead of facing one long scroll.
const LessonBody = ({ body, references }: { body: string; references?: Array<{ title?: string; url?: string }> }) => {
  const blocks = useMemo(() => toBlocks(body), [body]);
  const sections = useMemo(() => {
    const grouped: LessonBlock[][] = [];
    for (let index = 0; index < blocks.length; index += 2) {
      grouped.push(blocks.slice(index, index + 2));
    }
    return grouped.length > 0 ? grouped : [[]];
  }, [blocks]);
  const [activeSection, setActiveSection] = useState(1);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const updateActive = () => {
      let next = 1;
      sectionRefs.current.forEach((node, index) => {
        if (!node) return;
        if (node.getBoundingClientRect().top <= 160) next = index + 1;
      });
      setActiveSection(next);
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, [sections.length]);

  const current = Math.min(activeSection, sections.length);
  const progress = Math.round((current / sections.length) * 100);
  const referenceLinks = (references || []).filter((ref) => ref && ref.url);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">
            Section {current} of {sections.length}
          </p>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className="h-1 rounded-full bg-emerald-400/80 transition-all duration-300"
            style={{ width: `${Math.max(progress, 6)}%` }}
          />
        </div>
      </div>
      {sections.map((section, sectionIndex) => (
        <section
          key={`lesson-section-${sectionIndex}`}
          data-section-index={sectionIndex}
          ref={(node) => {
            sectionRefs.current[sectionIndex] = node;
          }}
          className="space-y-3"
        >
          {sectionIndex > 0 ? (
            <div className="flex items-center gap-3 pt-1">
              <span className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">
                Section {sectionIndex + 1}
              </span>
              <span className="h-px flex-1 bg-white/10" />
            </div>
          ) : null}
          {section.map((block, blockIndex) => renderBlock(block, `s${sectionIndex}-b${blockIndex}`))}
        </section>
      ))}
      {referenceLinks.length > 0 ? (
        <div className="pt-2">
          <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-[var(--theme-text-muted)]">References</p>
          <ul className="mt-2 space-y-1">
            {referenceLinks.map((ref, index) => (
              <li key={`${ref.url}-${index}`} className="text-sm leading-6">
                <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-cyan-300 hover:underline">
                  {ref.title || ref.url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
};

const LESSON_EYEBROW = "terminal-font text-[10px] uppercase tracking-[0.16em] text-[var(--theme-text-muted)]";

const formatDate = (value?: string | Date | null) => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const ProseBlocks = ({ text }: { text: string }) => {
  const blocks = useMemo(() => toBlocks(text), [text]);
  return <div className="space-y-3">{blocks.map((block, index) => renderBlock(block, `prose-${index}`))}</div>;
};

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
  const updatedDate = course.updatedAt ? new Date(course.updatedAt) : null;
  const trustParts: string[] = [];
  if (updatedDate && !Number.isNaN(updatedDate.getTime())) {
    trustParts.push(
      `Last updated ${updatedDate.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`
    );
  }
  if (course.contentVersion) trustParts.push(`Content v${course.contentVersion}`);
  if (course.difficulty) trustParts.push(levelLabel(course.difficulty));
  const displayModuleCount = typeof course.moduleCount === "number" ? course.moduleCount : modules.length;
  if (displayModuleCount > 0) trustParts.push(`${displayModuleCount} modules`);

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
          {trustParts.length > 0 ? (
            <p className="terminal-font mt-3 text-[11px] uppercase tracking-[0.2em] text-[var(--theme-text-muted)]">{trustParts.join(" · ")}</p>
          ) : null}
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
                    const practicalMission = (lesson.mission || lesson.practice || "").trim();
                    const versionSpecific = (lesson.versionSpecific || []).filter((entry) => entry && (entry.tool || entry.version));
                    const referenceLinks = (lesson.references || []).filter((ref) => ref && ref.url);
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
                            {lesson.objective || lesson.objectives?.length ? (
                              <div>
                                <p className={LESSON_EYEBROW}>Learning objectives</p>
                                {lesson.objective ? (
                                  <p className="mt-2 text-sm leading-6 text-slate-300/85">{lesson.objective}</p>
                                ) : null}
                                {lesson.objectives?.length ? (
                                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-7 text-slate-200">
                                    {lesson.objectives.map((item, index) => (
                                      <li key={`${lesson.slug}-objective-${index}`}>{renderInline(item)}</li>
                                    ))}
                                  </ul>
                                ) : null}
                              </div>
                            ) : null}

                            <div>
                              <p className={LESSON_EYEBROW}>Concept</p>
                              <div className="mt-2">
                                <LessonBody body={lesson.body || ""} />
                              </div>
                            </div>

                            {lesson.deepDive?.trim() ? (
                              <div>
                                <p className={LESSON_EYEBROW}>Technical deep dive</p>
                                <div className="mt-2">
                                  <ProseBlocks text={lesson.deepDive} />
                                </div>
                              </div>
                            ) : null}

                            {lesson.demonstration?.text?.trim() ? (
                              <div>
                                <p className={LESSON_EYEBROW}>Demonstration</p>
                                <div className="mt-2">
                                  <ProseBlocks text={lesson.demonstration.text} />
                                </div>
                                {lesson.demonstration.expectedOutput?.trim() ? (
                                  <div className="mt-3">
                                    <p className={LESSON_EYEBROW}>Expected output</p>
                                    <pre className="mt-2 overflow-x-auto rounded-xl border border-white/8 bg-black/40 p-3 font-mono text-[12px] leading-6 text-cyan-100">
                                      <code>{lesson.demonstration.expectedOutput}</code>
                                    </pre>
                                  </div>
                                ) : null}
                              </div>
                            ) : null}

                            {lesson.guidedPractice?.steps?.length ? (
                              <div>
                                <p className={LESSON_EYEBROW}>Guided practice</p>
                                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-7 text-slate-200">
                                  {lesson.guidedPractice.steps.map((step, index) => (
                                    <li key={`${lesson.slug}-step-${index}`}>{renderInline(step)}</li>
                                  ))}
                                </ol>
                                {lesson.guidedPractice.expectedResult?.trim() ? (
                                  <p className="mt-3 text-sm leading-6 text-slate-200">
                                    <span className={LESSON_EYEBROW}>Expected result </span>
                                    {lesson.guidedPractice.expectedResult}
                                  </p>
                                ) : null}
                                {lesson.guidedPractice.ifItFails?.trim() ? (
                                  <p className="mt-2 text-sm leading-6 text-slate-200">
                                    <span className={LESSON_EYEBROW}>If it fails </span>
                                    {lesson.guidedPractice.ifItFails}
                                  </p>
                                ) : null}
                              </div>
                            ) : null}

                            {lesson.knowledgeCheck?.question ? (
                              <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                                <p className={LESSON_EYEBROW}>Knowledge check</p>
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

                            {practicalMission ? (
                              <div className="rounded-2xl border border-emerald-300/20 bg-emerald-400/5 px-4 py-3">
                                <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-[var(--theme-text-muted)]">Practical mission</p>
                                <div className="mt-2">
                                  <ProseBlocks text={practicalMission} />
                                </div>
                              </div>
                            ) : null}

                            {lesson.reflection?.trim() ? (
                              <div>
                                <p className={LESSON_EYEBROW}>Review and reflection</p>
                                <div className="mt-2">
                                  <ProseBlocks text={lesson.reflection} />
                                </div>
                              </div>
                            ) : null}

                            {versionSpecific.length ? (
                              <div className="flex flex-wrap gap-2">
                                {versionSpecific.map((entry, index) => (
                                  <span
                                    key={`${lesson.slug}-version-${index}`}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-[var(--theme-text-muted)]"
                                  >
                                    <span className={LESSON_EYEBROW}>Version-specific</span>
                                    <span>{[entry.tool, entry.version].filter(Boolean).join(" ")}</span>
                                    {formatDate(entry.checkedOn) ? <span>· checked {formatDate(entry.checkedOn)}</span> : null}
                                  </span>
                                ))}
                              </div>
                            ) : null}

                            {referenceLinks.length > 0 ? (
                              <div className="pt-2">
                                <p className={LESSON_EYEBROW}>References</p>
                                <ul className="mt-2 space-y-1">
                                  {referenceLinks.map((ref, index) => (
                                    <li key={`${ref.url}-${index}`} className="text-sm leading-6">
                                      <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-cyan-300 hover:underline">
                                        {ref.title || ref.url}
                                      </a>
                                    </li>
                                  ))}
                                </ul>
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
