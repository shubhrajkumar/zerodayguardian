import { ArrowRight, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { PROGRAM_TOTAL_DAYS } from "@/data/programStatus";
import HeroTerminal from "@/components/terminal/HeroTerminal";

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
      <div className="zdg-hero-glow" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl gap-8 px-4 pb-16 pt-14 md:pb-20 md:pt-16 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="ds-label ds-ink-2">Free to read, no account needed</p>

          <h1 className="ds-display ds-ink zdg-wordmark mt-5 max-w-2xl">ZeroDayGuardian</h1>

          <p className="zdg-promise ds-ink mt-8 max-w-xl">
            A real cybersecurity program you can start in the next five minutes.
          </p>

          <p className="ds-body ds-ink-2 mt-4 max-w-xl">
            Read Day 1 of the {PROGRAM_TOTAL_DAYS}-day program, free and without an account, or run a real port
            check from our server against a host you own and read the raw output. Both are one click from here.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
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

        <figure>
          <HeroTerminal
            lines={PROOF_LINES}
            durationMs={9810}
            label="Port check, real output"
            meta="2 Jan 2027"
          />
          <figcaption className="mt-3 px-1">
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
