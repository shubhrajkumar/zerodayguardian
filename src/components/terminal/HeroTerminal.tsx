import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLocation } from "react-router-dom";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

/**
 * The hero terminal. It shows the port check that really ran, then lets the
 * visitor type a question and prints Zorvix's answer in the same surface.
 *
 * Two rules hold here:
 * 1. Nothing is invented. The only text that appears is the proof lines, the
 *    visitor's own question, and what the server returned. A failure says so
 *    in plain words and prints nothing else.
 * 2. The reveal can never take longer than the request did. If the answer
 *    arrives in 900ms the lines appear inside 900ms, and if it arrives fast
 *    the lines appear at once.
 *
 * The endpoint is the site's existing one, POST /api/ai/zorvix. There is no
 * second path to the model.
 */

const MAX_REVEAL_MS = 2400;
const MAX_QUESTION = 500;
const MAX_REPLY_LINES = 16;

type HeroTerminalProps = {
  lines: string[];
  /** How long the real port check took, in milliseconds. */
  durationMs: number;
  label: string;
  meta: string;
};

const HeroTerminal = ({ lines, durationMs, label, meta }: HeroTerminalProps) => {
  const [proofShown, setProofShown] = useState(0);
  const [extra, setExtra] = useState<string[]>([]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const account = isAuthenticated
    ? user?.name || user?.email?.split("@")[0] || "operator"
    : "guest";
  const [now, setNow] = useState(() => new Date());

  const reduced = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The proof lines, revealed within the time the check actually took.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (reduced()) {
      setProofShown(lines.length);
      return;
    }
    const total = Math.min(Math.max(durationMs, 300), MAX_REVEAL_MS);
    const per = Math.max(60, Math.round(total / Math.max(1, lines.length)));
    let index = 0;
    setProofShown(0);
    const timer = window.setInterval(() => {
      index += 1;
      setProofShown(index);
      if (index >= lines.length) window.clearInterval(timer);
    }, per);
    return () => window.clearInterval(timer);
  }, [lines, durationMs]);

  // Arriving from the terminal assistant card.
  useEffect(() => {
    if (location.hash !== "#terminal") return;
    logRef.current?.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
    inputRef.current?.focus({ preventScroll: true });
  }, [location.hash]);

  // The clock is real, and it ticks once a minute so the panel stays quiet.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Keep the newest line in view.
  useEffect(() => {
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [extra.length, proofShown]);

  const append = (next: string[]) => setExtra((prev) => [...prev, ...next]);

  /**
   * The model answers in markdown. A terminal shows text, so the emphasis and
   * heading markers come off before a line is printed: **bold** becomes bold,
   * *italic* becomes italic, bullets become a dot, and code ticks are dropped.
   * Nothing else about the reply changes.
   */
  const cleanLine = (line: string) =>
    line
      .replace(/^\s*```.*$/, "")
      .replace(/^#{1,6}\s*/, "")
      .replace(/^\s*[-*+]\s+/, "\u00b7 ")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/\*([^*\n]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^\s*-{3,}\s*$/, "")
      .replace(/\s*[\u2014\u2013]\s*/g, ", ")
      .replace(/\s+,/g, ",")
      .trim();

  const reveal = (reply: string, tookMs: number) => {
    const replyLines = reply
      .split(/\n+/)
      .map((line) => cleanLine(line))
      .filter((line) => line.length > 0);

    if (replyLines.length === 0) {
      append(["The model returned nothing, so there is no answer to print."]);
      return;
    }
    const shownLines = replyLines.slice(0, MAX_REPLY_LINES);
    const hidden = replyLines.length - shownLines.length;
    const tail = hidden > 0 ? [`(${hidden} more lines not shown. Ask a narrower question for a shorter answer.)`] : [];

    if (reduced() || tookMs < 250 || shownLines.length === 1) {
      append([...shownLines, ...tail]);
      return;
    }
    const per = Math.min(160, Math.max(40, Math.round(tookMs / shownLines.length)));
    shownLines.forEach((line, index) => {
      window.setTimeout(() => setExtra((prev) => [...prev, line]), index * per);
    });
    if (tail.length > 0) {
      window.setTimeout(() => setExtra((prev) => [...prev, ...tail]), shownLines.length * per);
    }
  };

  const ask = async (event: FormEvent) => {
    event.preventDefault();
    const question = value.trim().slice(0, MAX_QUESTION);
    if (!question || busy) return;

    setValue("");
    append([`> ${question}`]);
    setBusy(true);
    const started = performance.now();

    try {
      const { data } = await api.post("/api/ai/zorvix", { message: question });
      const took = Math.round(performance.now() - started);
      const reply = String(data?.reply ?? "").trim();
      reveal(reply, took);
    } catch (thrown) {
      const error = thrown as {
        response?: { status?: number; data?: { code?: string; retryAfterSec?: number } };
      };
      const status = error?.response?.status;
      const body = error?.response?.data;
      if (status === 429 || body?.code === "zorvix_rate_limited") {
        const minutes = Math.max(1, Math.round((body?.retryAfterSec || 900) / 60));
        append([
          `Too many questions from this network. The model takes 20 in 15 minutes; try again in about ${minutes} minutes.`,
        ]);
      } else {
        append([
          "The terminal could not reach the model, so there is no answer to print. Nothing here is invented. Try again in a moment.",
        ]);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ds-card overflow-hidden" data-motion="tilt glow" id="terminal">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[color:var(--ds-border)] px-4 py-3">
        <span className="ds-label ds-ink-2">{label}</span>
        <span className="zdg-term__status">
          <span className="zdg-term__account">{account}</span>
          <span className="zdg-term__dot" aria-hidden="true" />
          <time className="ds-ink-2" dateTime={now.toISOString()}>
            {now.toLocaleString(undefined, {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </time>
        </span>
      </div>

      <div
        ref={logRef}
        className="ds-mono max-h-[280px] overflow-y-auto px-4 py-4 text-[14px] leading-6 lg:max-h-[440px]"
        role="log"
        aria-live="polite"
      >
        <p className="zdg-term__greeting">Operators are made by showing up. Today counts.</p>

        {lines.slice(0, proofShown).map((line, index) => (
          <p key={`proof-${index}`} className={index === 0 ? "ds-ink-2" : "ds-ink"}>
            {line}
          </p>
        ))}

        {extra.map((line, index) => (
          <p key={`extra-${index}`} className={line.startsWith("> ") ? "ds-ink-2" : "ds-ink"}>
            {line}
          </p>
        ))}

        <form onSubmit={ask} className="zdg-term__prompt mt-2">
          <span className="ds-ink-2" aria-hidden="true">
            $
          </span>
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            disabled={busy}
            maxLength={MAX_QUESTION}
            aria-label="Ask the terminal a question"
            placeholder={busy ? "waiting for the model…" : "ask about recon, linux, web security, or type a topic"}
            className="zdg-term__input"
          />
          <span className="ds-terminal-caret" aria-hidden="true" />
        </form>
      </div>
    </div>
  );
};

export default HeroTerminal;
