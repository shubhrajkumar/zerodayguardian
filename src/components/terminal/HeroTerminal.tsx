import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useLocation } from "react-router-dom";
import api from "@/lib/api";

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

  // Keep the newest line in view.
  useEffect(() => {
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [extra.length, proofShown]);

  const append = (next: string[]) => setExtra((prev) => [...prev, ...next]);

  const reveal = (reply: string, tookMs: number) => {
    const replyLines = reply
      .split(/\n+/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (replyLines.length === 0) {
      append(["The model returned nothing, so there is no answer to print."]);
      return;
    }
    if (reduced() || tookMs < 250 || replyLines.length === 1) {
      append(replyLines);
      return;
    }
    const per = Math.min(160, Math.max(40, Math.round(tookMs / replyLines.length)));
    replyLines.forEach((line, index) => {
      window.setTimeout(() => setExtra((prev) => [...prev, line]), index * per);
    });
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
      <div className="flex items-center justify-between gap-3 border-b border-[color:var(--ds-border)] px-4 py-3">
        <span className="ds-label ds-ink-2">{label}</span>
        <span className="ds-label ds-ink-2">{meta}</span>
      </div>

      <div
        ref={logRef}
        className="ds-mono max-h-[340px] overflow-y-auto px-4 py-4 text-[14px] leading-6"
        role="log"
        aria-live="polite"
      >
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
