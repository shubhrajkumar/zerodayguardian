import { Bug, Globe, Radar, Shield } from "lucide-react";

/**
 * Where the program can take you: four directions, their level and the skills
 * they lean on. These are information, not entries: no card here opens a page,
 * because no per-path page exists. The version this replaces sent all four to
 * the sign-in page, which was the fault worth fixing, not the cards themselves.
 */
const paths = [
  {
    icon: Radar,
    title: "Ethical Hacker",
    level: "Beginner to advanced",
    line: "Recon, web security and penetration testing.",
    skills: ["Recon", "Web security", "Vulnerability assessment"],
  },
  {
    icon: Bug,
    title: "Bug Bounty Hunter",
    level: "Intermediate",
    line: "Finding and reporting real vulnerabilities responsibly.",
    skills: ["Vuln research", "Exploit analysis", "Report writing"],
  },
  {
    icon: Shield,
    title: "SOC Analyst",
    level: "Beginner to intermediate",
    line: "Monitoring, detection and incident response.",
    skills: ["Threat detection", "SIEM", "Incident response"],
  },
  {
    icon: Globe,
    title: "OSINT Investigator",
    level: "All levels",
    line: "Digital investigations, intel gathering and footprint analysis.",
    skills: ["Intel gathering", "Footprinting", "Data correlation"],
  },
];

const CareerPathsSection = () => (
  <section className="relative z-10 border-t border-[color:var(--ds-border)]">
    <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
      <h2 className="ds-section ds-ink">Where this can take you</h2>
      <p className="ds-body ds-ink-2 mt-3 max-w-2xl">
        Four directions the program's work points at, and the skills each one leans on.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {paths.map((path, index) => {
          const Icon = path.icon;
          return (
            <div
              key={path.title}
              className="ds-card zdg-feature flex flex-col p-6"
              data-motion="tilt glow"
              data-identity={index % 2 === 0 ? "learn" : "tools"}
            >
              <span className="zdg-feature__icon">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="ds-card-title ds-ink mt-4">{path.title}</h3>
              <p className="ds-label ds-ink-2 mt-1">{path.level}</p>
              <p className="ds-small ds-ink-2 mt-3 flex-1">{path.line}</p>
              <p className="ds-small ds-ink-2 mt-4">{path.skills.join(" · ")}</p>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export default CareerPathsSection;
