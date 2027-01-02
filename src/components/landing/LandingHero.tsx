import { ArrowRight, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { PROGRAM_TOTAL_DAYS } from "@/data/programStatus";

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
const LandingHero = () => {
  return (
    <section className="relative z-10 overflow-hidden">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 pt-20 md:pb-28 md:pt-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="ds-label ds-ink-2">Free to read, no account needed</p>

          <h1 className="ds-display ds-ink mt-5 max-w-2xl">
            Learn cyber security for free, on a real program
          </h1>

          <p className="ds-body ds-ink-2 mt-5 max-w-xl">
            A written course track and a {PROGRAM_TOTAL_DAYS}-day program with every day listed. Day 1 is written
            and readable without an account. The port check beside this runs from our own server.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/learn" className="ds-btn ds-btn-primary">
              Start learning free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/labs/demo-nmap" className="ds-btn ds-btn-secondary">
              <Terminal className="h-4 w-4" aria-hidden="true" />
              Run the port check
            </Link>
          </div>
        </div>

        <figure className="ds-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-[color:var(--ds-border)] px-4 py-3">
            <span className="ds-label ds-ink-2">Port check, real output</span>
            <span className="ds-label ds-ink-2">2 Jan 2027</span>
          </div>
          <div className="ds-mono px-4 py-4 text-[14px] leading-6">
            <p className="ds-ink-2">$ zdg-portcheck --tcp-connect github.com</p>
            <p className="ds-ink mt-3">
              3 open · 20 filtered · 0 closed
            </p>
            <p className="ds-ink-2 mt-1">23 ports checked in 9810ms</p>
            <p className="ds-ink mt-3">22 SSH · open</p>
            <p className="ds-ink">80 HTTP · open</p>
            <p className="ds-ink">443 HTTPS · open</p>
            <p className="ds-ink-2 mt-4">
              Run from our server, not a simulation. TCP connect only: no version detection, no banner grab, no OS
              fingerprint.
            </p>
          </div>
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
