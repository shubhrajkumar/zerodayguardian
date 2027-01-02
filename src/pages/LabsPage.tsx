import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * The labs page, restored with its own structure and only true content.
 *
 * Every entry says what you do and what it checks. A lab that works today
 * carries a link. A lab that is being built carries neither a link nor a badge:
 * it is a card with a name and one line, exactly like the home page catalogue.
 * Adding a real lab is one entry in this array, so the page works the same with
 * two labs or ten.
 */
type Lab = {
  name: string;
  what: string;
  checks: string;
  to?: string;
};

const labs: Lab[] = [
  {
    name: "TCP port check",
    what: "Enter a host you own and run a TCP connect check against 23 common ports from our server.",
    checks: "Which ports answer, which are filtered and which are closed, with the time each one took.",
    to: "/labs/demo-nmap",
  },
  {
    name: "DNS records",
    what: "Look up the A, AAAA, MX, TXT and NS records of a domain.",
    checks: "What each record points to, and which mail and name servers a domain actually uses.",
    to: "/labs/dns",
  },
  {
    name: "File hash",
    what: "Paste or upload a file and take its SHA-256 fingerprint.",
    checks: "Whether two files are byte-identical, and whether a published hash matches the file you have.",
    to: "/labs/hash",
  },
];

const LabsPage = () => {
  return (
    <div className="zdg-home min-h-screen">
      <section className="relative z-10 border-b border-[color:var(--ds-border)]">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="ds-label ds-ink-2">Labs</p>
          <h1 className="ds-display ds-ink mt-4 max-w-2xl">Practice on real systems</h1>
          <p className="ds-body ds-ink-2 mt-4 max-w-2xl">
            Each lab says what you do and what it checks. Nothing here is simulated, and nothing is marked
            ready before it runs.
          </p>
        </div>
      </section>

      <section className="relative z-10">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {labs.map((lab) =>
              lab.to ? (
                <Link key={lab.name} to={lab.to} className="ds-card flex flex-col p-6">
                  <h2 className="ds-card-title ds-ink">{lab.name}</h2>
                  <p className="ds-small ds-ink-2 mt-3">{lab.what}</p>
                  <p className="ds-small ds-ink-2 mt-2">{lab.checks}</p>
                  <span className="ds-small ds-accent mt-6 inline-flex items-center gap-2">
                    Open the lab
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              ) : (
                <div key={lab.name} className="ds-card flex flex-col p-6">
                  <h2 className="ds-card-title ds-ink">{lab.name}</h2>
                  <p className="ds-small ds-ink-2 mt-3">{lab.what}</p>
                  <p className="ds-small ds-ink-2 mt-2">{lab.checks}</p>
                </div>
              )
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LabsPage;
