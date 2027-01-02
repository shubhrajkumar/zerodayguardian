import { useEffect, useMemo, useState } from "react";

/**
 * The site's terminal surface. It shows only lines the caller actually got:
 * nothing here invents output.
 *
 * The reveal is capped by the time the real request took, so the animation can
 * never pretend something took longer than it did. Under reduced motion the
 * full output appears at once.
 */
type TerminalPanelProps = {
  lines: string[];
  /** How long the real request took, in milliseconds. */
  durationMs: number;
  label?: string;
  meta?: string;
  className?: string;
};

const MAX_REVEAL_MS = 2400;

const TerminalPanel = ({ lines, durationMs, label, meta, className }: TerminalPanelProps) => {
  const stable = useMemo(() => lines.filter((line) => line.length > 0), [lines]);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(stable.length);
      return;
    }
    const total = Math.min(Math.max(durationMs, 300), MAX_REVEAL_MS);
    const per = Math.max(60, Math.round(total / Math.max(1, stable.length)));
    let index = 0;
    setShown(0);
    const timer = window.setInterval(() => {
      index += 1;
      setShown(index);
      if (index >= stable.length) window.clearInterval(timer);
    }, per);
    return () => window.clearInterval(timer);
  }, [stable, durationMs]);

  return (
    <div className={`ds-card overflow-hidden ${className ?? ""}`}>
      {(label || meta) && (
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--ds-border)] px-4 py-3">
          <span className="ds-label ds-ink-2">{label}</span>
          <span className="ds-label ds-ink-2">{meta}</span>
        </div>
      )}
      <div className="ds-mono px-4 py-4 text-[14px] leading-6" role="log" aria-live="polite">
        {stable.slice(0, shown).map((line, index) => (
          <p key={`${index}-${line.slice(0, 12)}`} className={index === 0 ? "ds-ink-2" : "ds-ink"}>
            {line}
          </p>
        ))}
        <span className="ds-terminal-caret" aria-hidden="true" />
      </div>
    </div>
  );
};

export default TerminalPanel;
