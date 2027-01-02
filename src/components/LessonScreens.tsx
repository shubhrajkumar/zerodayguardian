/**
 * LessonScreens — the seven screens of the lesson standard, shown one at a time.
 *
 * Each screen carries one primary action: the next screen, or the evidence
 * submission on the independent-task screen. The disclosure and the labels come
 * from the API, never from this file.
 *
 * Progress is remembered in this browser only, and the page says so. It is not
 * presented as server-side progress.
 */
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/apiClient";
import LessonQuestion, { type LessonQuestionData } from "@/components/LessonQuestion";

export type LessonEvidence = {
  required?: boolean;
  kind?: string;
  rubric?: string;
  label?: string;
};

export type LessonMistake = {
  mistake?: string;
  why?: string;
  consequence?: string;
  avoid?: string;
};

export type LessonScreensData = {
  objective?: string;
  tryIt?: string;
  explanation?: string;
  questions?: LessonQuestionData[];
  independentTask?: string;
  evidence?: LessonEvidence;
  mistakes?: LessonMistake[];
  nextStep?: string;
};

type Props = {
  courseSlug: string;
  lessonSlug: string;
  screens: LessonScreensData;
};

const LABEL_TEXT: Record<string, string> = {
  checked_by_site: "CHECKED BY THE SITE",
  your_own_word: "YOUR OWN WORD",
  not_graded: "NOT GRADED",
};

const evidenceLabelText = (value?: string) => LABEL_TEXT[value || "your_own_word"] || LABEL_TEXT.your_own_word;

const paragraphs = (value?: string) =>
  String(value || "")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

const storageKey = (courseSlug: string, lessonSlug: string) =>
  `zdg:lesson:${courseSlug}:${lessonSlug}:screen`;

const LessonScreens = ({ courseSlug, lessonSlug, screens }: Props) => {
  const steps = useMemo(() => {
    const list: Array<{ title: string; kind: string }> = [];
    if (String(screens.objective || "").trim()) list.push({ title: "WHAT YOU'LL BE ABLE TO DO", kind: "objective" });
    if (String(screens.tryIt || "").trim()) list.push({ title: "TRY THIS FIRST", kind: "tryIt" });
    if (String(screens.explanation || "").trim()) list.push({ title: "WHAT JUST HAPPENED", kind: "explanation" });
    if (Array.isArray(screens.questions) && screens.questions.length) list.push({ title: "KEEP THIS IN MIND", kind: "questions" });
    if (String(screens.independentTask || "").trim()) list.push({ title: "NOW DO IT YOURSELF", kind: "independentTask" });
    if (Array.isArray(screens.mistakes) && screens.mistakes.length) list.push({ title: "WHERE PEOPLE GO WRONG", kind: "mistakes" });
    if (String(screens.nextStep || "").trim()) list.push({ title: "WHAT'S NEXT", kind: "nextStep" });
    return list;
  }, [screens]);

  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(storageKey(courseSlug, lessonSlug)) || "0");
      if (Number.isFinite(saved) && saved > 0) setIndex(Math.min(saved, Math.max(steps.length - 1, 0)));
    } catch {
      /* storage can be unavailable; the lesson still works from screen one */
    }
    setReady(true);
  }, [courseSlug, lessonSlug, steps.length]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(storageKey(courseSlug, lessonSlug), String(index));
    } catch {
      /* ignore */
    }
  }, [courseSlug, lessonSlug, index, ready]);

  const [evidenceText, setEvidenceText] = useState("");
  const [evidenceState, setEvidenceState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [evidenceMessage, setEvidenceMessage] = useState("");
  const [evidenceLabel, setEvidenceLabel] = useState("");

  const submitEvidence = async () => {
    const response = evidenceText.trim();
    if (!response) {
      setEvidenceState("error");
      setEvidenceMessage("Write your evidence first.");
      return;
    }
    setEvidenceState("sending");
    setEvidenceMessage("");
    try {
      const res = await apiFetch(`/api/lessons/${encodeURIComponent(courseSlug)}/${encodeURIComponent(lessonSlug)}/evidence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEvidenceState("error");
        setEvidenceMessage(String(body?.message || "This evidence could not be stored right now. Nothing was saved."));
        return;
      }
      setEvidenceLabel(String(body?.label || ""));
      setEvidenceMessage(String(body?.message || "Stored."));
      setEvidenceState("done");
    } catch {
      setEvidenceState("error");
      setEvidenceMessage("This evidence could not be stored right now. Nothing was saved.");
    }
  };

  if (!steps.length) return null;

  const step = steps[Math.min(index, steps.length - 1)];
  const isLast = index >= steps.length - 1;

  const body = () => {
    if (step.kind === "objective") {
      return <p className="text-base leading-7 text-slate-200">{screens.objective}</p>;
    }
    if (step.kind === "tryIt") {
      return (
        <div className="space-y-3">
          {paragraphs(screens.tryIt).map((part, i) => (
            <p key={i} className="text-sm leading-6 text-slate-200">{part}</p>
          ))}
          <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-cyan-300">Do this before reading on</p>
        </div>
      );
    }
    if (step.kind === "explanation") {
      return (
        <div className="space-y-3">
          {paragraphs(screens.explanation).map((part, i) => (
            <p key={i} className="text-sm leading-6 text-slate-300">{part}</p>
          ))}
        </div>
      );
    }
    if (step.kind === "questions") {
      return (
        <div className="space-y-3">
          {(screens.questions || []).map((question) => (
            <LessonQuestion
              key={question.id}
              courseSlug={courseSlug}
              lessonSlug={lessonSlug}
              question={question}
            />
          ))}
        </div>
      );
    }
    if (step.kind === "independentTask") {
      const evidence = screens.evidence || {};
      return (
        <div className="space-y-3">
          {paragraphs(screens.independentTask).map((part, i) => (
            <p key={i} className="text-sm leading-6 text-slate-200">{part}</p>
          ))}
          <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">Your evidence</p>
              <span className="rounded-full border border-white/10 px-2 py-0.5 terminal-font text-[9px] uppercase tracking-[0.14em] text-slate-400">
                {evidenceLabelText(evidence.label)}
              </span>
            </div>
            {evidence.rubric ? (
              <p className="mt-2 text-xs leading-5 text-slate-400">{evidence.rubric}</p>
            ) : null}
            <textarea
              value={evidenceText}
              onChange={(event) => setEvidenceText(event.target.value)}
              rows={6}
              placeholder="Paste or type what you found."
              className="mt-3 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500/50"
            />
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                onClick={submitEvidence}
                disabled={evidenceState === "sending"}
                className="rounded-xl border border-emerald-500/40 bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
              >
                {evidenceState === "sending" ? "Storing..." : evidenceState === "done" ? "Stored" : "Submit evidence"}
              </button>
              {evidenceLabel && evidenceState === "done" ? (
                <span className="terminal-font text-[9px] uppercase tracking-[0.14em] text-slate-500">{evidenceLabel}</span>
              ) : null}
            </div>
            {evidenceMessage ? (
              <p className={`mt-2 text-xs leading-5 ${evidenceState === "error" ? "text-rose-300" : "text-slate-400"}`}>
                {evidenceMessage}
              </p>
            ) : null}
          </div>
        </div>
      );
    }
    if (step.kind === "mistakes") {
      return (
        <ul className="space-y-3">
          {(screens.mistakes || []).map((item, i) => (
            <li key={i} className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
              <p className="text-sm font-semibold text-slate-200">{item.mistake}</p>
              {item.why ? <p className="mt-1 text-sm leading-6 text-slate-400">{item.why}</p> : null}
              {item.consequence ? (
                <p className="mt-1 text-xs leading-5 text-slate-500">What it costs: {item.consequence}</p>
              ) : null}
              {item.avoid ? (
                <p className="mt-1 text-xs leading-5 text-slate-500">How to avoid it: {item.avoid}</p>
              ) : null}
            </li>
          ))}
        </ul>
      );
    }
    return (
      <div className="space-y-3">
        {paragraphs(screens.nextStep).map((part, i) => (
          <p key={i} className="text-sm leading-6 text-slate-200">{part}</p>
        ))}
      </div>
    );
  };

  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 px-4 py-4">
      <div className="flex items-center justify-between gap-2">
        <p className="terminal-font text-[10px] uppercase tracking-[0.18em] text-cyan-300">{step.title}</p>
        <p className="terminal-font text-[9px] uppercase tracking-[0.14em] text-slate-500">
          Screen {index + 1} of {steps.length}
        </p>
      </div>
      <div className="mt-3">{body()}</div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
          disabled={index === 0}
          className="text-xs text-slate-500 disabled:opacity-40"
        >
          Back
        </button>
        {isLast ? (
          <span className="text-xs text-slate-500">Lesson finished. Your progress is kept in this browser.</span>
        ) : (
          <button
            type="button"
            onClick={() => setIndex((value) => Math.min(steps.length - 1, value + 1))}
            className="rounded-xl border border-emerald-500/40 bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default LessonScreens;
