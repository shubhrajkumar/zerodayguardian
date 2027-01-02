import { ArrowRight, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { PROGRAM_TOTAL_DAYS } from "@/data/programStatus";
import TerminalPanel from "@/components/terminal/TerminalPanel";

/**
 * First screen: one message, two actions, one piece of real proof.
 *
 * The proof panel is a real scan run from the site's own server on 2 Jan 2027
 * at 17:17 against github.com: 3 open, 20 filtered, 0 closed, 9810ms, with SSH
 * 22, HTTP 80 and HTTPS 443 open, which is what github.com actually serves.
 * It is labelled with its host, its date and the tool's own limits.
 *
 * The background is CSS only, transform and opacity only, and stops entirely
 * under prefers-reduced-motion. No canvas, no animation library.
 */
const PROOF_LINES = [
  "$ zdg-portcheck --tcp-connect github.com",
  "3 open · 20 filtered · 0 closed",
  "23 ports checked in 9810ms",
  "22 SSH · open",
  "80 HTTP · open",
  "443 HTTPS · open",
  "Run from our server, not a simulation. TCP connect only: no version detection, no banner grab, no OS fingerprint.",
];

const LandingHero = () => {
  return (
    <section className="relative z-10 overflow-hidden">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 pt-20 md:pb-28 md:pt-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="ds-label ds-ink-2">Free to read, no account needed</p>

          <h1 className="ds-display ds-ink zdg-wordmark mt-5 max-w-2xl">ZeroDayGuardian</h1>

          <p className="ds-body ds-ink-2 mt-5 max-w-xl">
            Learn cybersecurity on a real program, not a video list: a written course track and a{" "}
            {PROGRAM_TOTAL_DAYS}-day path of missions. Day 1 is readable now, free, without an account, and the
            port check beside this runs from our own server against a real host.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/learn" className="ds-btn ds-btn-primary" data-motion="glow">
              Start learning free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/labs/demo-nmap" className="ds-btn ds-btn-secondary" data-motion="glow">
              <Terminal className="h-4 w-4" aria-hidden="true" />
              Run the port check
            </Link>
          </div>
        </div>

        <figure className="ds-card overflow-hidden" data-motion="tilt glow">
          <div className="flex items-center justify-between gap-3 border-b border-[color:var(--ds-border)] px-4 py-3">
            <span className="ds-label ds-ink-2">Port check, real output</span>
            <span className="ds-label ds-ink-2">2 Jan 2027</span>
          </div>
          <TerminalPanel
            durationMs={9810}
            className="rounded-none border-0"
            lines={PROOF_LINES}
          />
          <figcaption className="border-t border-[color:var(--ds-border)] px-4 py-3">
            <Link to="/labs/demo-nmap" className="ds-btn ds-btn-quiet px-0">
              Check a host you own
            </Link>
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default LandingHero;
