/**
 * LessonQuestion — one assessed question from the lesson standard.
 *
 * Grading happens on the server (POST /api/lessons/:course/:lesson/answer).
 * The client never receives the answer key, so a correct answer here can only
 * come from the server's decision, never from a comparison done in the browser.
 */
import { useState } from "react";
import { apiFetch } from "@/lib/apiClient";

export type LessonQuestionData = {
  id: string;
  prompt: string;
  type?: "single_choice" | "multi_choice" | "short_answer" | "long_answer";
  options?: Array<{ id?: string; text?: string }>;
  explanation?: string;
  label?: "checked_by_site" | "your_own_word" | "not_graded";
};

const LABEL_TEXT: Record<string, string> = {
  checked_by_site: "CHECKED BY THE SITE",
  your_own_word: "YOUR OWN WORD",
  not_graded: "NOT GRADED",
};

type Props = {
  courseSlug: string;
  lessonSlug: string;
  question: LessonQuestionData;
};

const LessonQuestion = ({ courseSlug, lessonSlug, question }: Props) => {
  const [choice, setChoice] = useState<string>("");
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [result, setResult] = useState<{ correct: boolean; feedback: string; label: string } | null>(null);
  const [error, setError] = useState("");

  const isLong = question.type === "long_answer";
  const isText = question.type === "short_answer" || isLong;
  const graded = (question.label || "checked_by_site") === "checked_by_site";

  const submit = async () => {
    const response = isText ? text.trim() : choice;
    if (!response) {
      setError("Choose an answer first.");
      return;
    }
    setState("sending");
    setError("");
    try {
      const res = await apiFetch(`/api/lessons/${encodeURIComponent(courseSlug)}/${encodeURIComponent(lessonSlug)}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: question.id, response }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState("error");
        setError(String(body?.message || "This answer could not be checked right now."));
        return;
      }
      setResult({ correct: Boolean(body.correct), feedback: String(body.feedback || ""), label: String(body.label || LABEL_TEXT.checked_by_site) });
      setState("done");
    } catch {
      setState("error");
      setError("This answer could not be checked right now.");
    }
  };

  return (
    <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">Question</p>
        <span className="rounded-full border border-white/10 px-2 py-0.5 terminal-font text-[9px] uppercase tracking-[0.14em] text-slate-400">
          {LABEL_TEXT[question.label || "checked_by_site"]}
        </span>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-200">{question.prompt}</p>

      {isText ? (
        isLong ? (
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            disabled={state === "done"}
            rows={5}
            placeholder="Type your answer"
            className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm leading-6 text-slate-100 outline-none focus:border-emerald-600/60"
          />
        ) : (
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            disabled={state === "done"}
            placeholder="Type your answer"
            className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-600/60"
          />
        )
      ) : (
        <ul className="mt-3 space-y-1.5">
          {(question.options || []).map((option, index) => {
            const id = String(option.id ?? index);
            return (
              <li key={id}>
                <label className="flex cursor-pointer items-start gap-2 text-sm text-slate-300">
                  <input
                    type="radio"
                    name={`${lessonSlug}-${question.id}`}
                    value={id}
                    checked={choice === id}
                    onChange={() => setChoice(id)}
                    disabled={state === "done"}
                    className="mt-1"
                  />
                  <span>{option.text}</span>
                </label>
              </li>
            );
          })}
        </ul>
      )}

      {graded ? (
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={submit}
            disabled={state === "sending" || state === "done"}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
          >
            {state === "sending" ? "Checking..." : state === "done" ? "Checked" : "Check answer"}
          </button>
          {error ? <span className="text-xs text-amber-300">{error}</span> : null}
        </div>
      ) : (
        <p className="mt-3 text-xs text-slate-500">This question is not graded by the site.</p>
      )}

      {result ? (
        <div className={`mt-3 rounded-lg border px-3 py-2 text-sm ${result.correct ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-200" : "border-amber-500/30 bg-amber-500/5 text-amber-200"}`}>
          <p className="font-semibold">{result.correct ? "Correct" : "Not quite"}</p>
          {result.feedback ? <p className="mt-1 text-slate-300">{result.feedback}</p> : null}
        </div>
      ) : null}
    </div>
  );
};

export default LessonQuestion;
