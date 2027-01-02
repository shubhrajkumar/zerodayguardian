import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { PROGRAM_TOTAL_DAYS } from "@/data/programStatus";
import { getMissionTitle, getMissionDifficulty } from "@/data/missionCatalog";
import { useAuth } from "@/context/AuthContext";
import { useMissionSystem } from "@/context/MissionSystemApiContext";
import { useGamificationSystem, getLevelLabel, getRankIcon, getNextRank } from "@/lib/gamificationSystem";
import LandingHero from "@/components/landing/LandingHero";
import CareerPathsSection from "@/components/landing/CareerPathsSection";
import { installPointerMotion } from "@/lib/pointerMotion";

/**
 * Signed-in summary. Same scale as the rest of the home page: the next mission
 * is the action, everything else is a label with its value beside it.
 */
const CommandCenterSummary = () => {
  const { user } = useAuth();
  const { totalPoints = 0, completedDays = 0, streak = 0, nextMissionHook } = useMissionSystem();
  const { snapshot } = useGamificationSystem(user?.id, user?.name || undefined);
  const navigate = useNavigate();

  const userLabel = user?.name || user?.email?.split("@")[0] || "Operator";
  const nextRank = getNextRank(snapshot.level);
  const rankLabel = getLevelLabel(snapshot.level);
  const rankIcon = getRankIcon(snapshot.level);

  const stats = [
    { label: "XP", value: totalPoints.toLocaleString() },
    { label: "Days completed", value: completedDays.toString() },
    { label: "Streak", value: `${streak} days` },
  ];

  return (
    <section className="relative z-10 border-t border-[color:var(--ds-border)] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="ds-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="ds-label ds-ink-2">Signed in as</p>
              <p className="ds-card-title ds-ink mt-2">{userLabel}</p>
              <p className="ds-small ds-ink-2 mt-1">
                {rankIcon} {rankLabel}
                {nextRank ? ` · next: ${nextRank.title}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(nextMissionHook?.route || "/program")}
              className="ds-btn ds-btn-primary"
            >
              {nextMissionHook?.ctaLabel || "Continue the program"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <dl className="mt-6 grid grid-cols-3 gap-3">
            {stats.map((item) => (
              <div key={item.label} className="rounded-[var(--ds-radius)] border border-[color:var(--ds-border)] p-3">
                <dt className="ds-label ds-ink-2">{item.label}</dt>
                <dd className="ds-body ds-ink mt-1 font-semibold">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

/**
 * Background: a slow perspective grid with one scan line, CSS only.
 * Transform and opacity only so it composites; it stops entirely when the
 * visitor asks for reduced motion; it sits behind the content at 7% opacity.
 */
const HomeBackground = () => (
  <div className="zdg-bg" aria-hidden="true">
    <div className="zdg-bg__grid" />
    <div className="zdg-bg__scan" />
  </div>
);


/**
 * The whole program as a syllabus. Every day has a real title and difficulty
 * from the mission catalogue, so the page shows the full scope of the product.
 * Only Day 1 is written, so only Day 1 is an entry a visitor can open. The
 * other days are the path, not a promise that they are ready to start.
 */
const ProgramMap = () => {
  const days = Array.from({ length: PROGRAM_TOTAL_DAYS }, (_, index) => index + 1);

  return (
    <section className="relative z-10 border-t border-[color:var(--ds-border)]">
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <h2 className="ds-section ds-ink">The 60-day program</h2>
        <p className="ds-body ds-ink-2 mt-3 max-w-2xl">
          Every day below has its own title, objective and difficulty. Day 1 is written and open to read now.
        </p>

        <ol className="mt-10 grid gap-x-8 gap-y-0 sm:grid-cols-2 lg:grid-cols-3">
          {days.map((day) => (
            <li key={day} className="border-t border-[color:var(--ds-border)] py-3">
              <div className="flex items-baseline gap-3">
                <span className="ds-label ds-ink-2 w-10 shrink-0">{String(day).padStart(2, "0")}</span>
                <div className="min-w-0">
                  <p className="ds-small ds-ink">{getMissionTitle(day)}</p>
                  <p className="ds-label ds-ink-2 mt-1">{getMissionDifficulty(day)}</p>
                </div>
              </div>
              {day === 1 ? (
                <Link to="/program" className="ds-btn ds-btn-quiet mt-2 px-0">
                  Open Day 1
                </Link>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};


/**
 * The catalogue: one card per feature the platform provides, in his order.
 *
 * Cards that open a working page today carry a link. Cards for features that
 * are not open to a visitor yet carry no link, no button and no badge: the
 * name and one line, and nothing that invites a click that goes nowhere.
 * /osint, /assistant and the labs all sit behind sign-in today, so they are
 * named here and not linked.
 */
const features: { title: string; line: string; to?: string; identity: "learn" | "tools" }[] = [
  {
    title: "The 60-day program",
    line: "Sixty days, each with a title, an objective and a difficulty. Day 1 is written and readable.",
    to: "/program",
    identity: "learn",
  },
  {
    title: "Port scanning",
    line: "A real TCP connect check from our server against 23 common ports. No account needed.",
    to: "/labs/demo-nmap",
    identity: "tools",
  },
  {
    title: "Courses and reading",
    line: "Written courses, from computing fundamentals through Linux and networking to security.",
    to: "/learn",
    identity: "learn",
  },
  {
    title: "Blog and news",
    line: "A live cybersecurity news feed with short summaries, refreshed through the day.",
    to: "/blog",
    identity: "learn",
  },
  {
    title: "OSINT tools",
    line: "Lookups for domains, addresses, certificates and email headers, each one naming its source.",
    identity: "tools",
  },
  {
    title: "Practice labs",
    line: "Hands-on exercises to work through what a lesson has just taught.",
    identity: "tools",
  },
  {
    title: "The terminal assistant",
    line: "A chat that answers questions and points you to the lesson or the tool that fits.",
    identity: "tools",
  },
  {
    title: "Flashcards",
    line: "Decks built from the lessons, for the terms and ports worth remembering.",
    identity: "learn",
  },
];

const FeatureCatalogue = () => (
  <section className="relative z-10 border-t border-[color:var(--ds-border)]">
    <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
      <h2 className="ds-section ds-ink">What the platform provides</h2>
      <p className="ds-body ds-ink-2 mt-3 max-w-2xl">
        Every part of it, each with its own page.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) =>
          feature.to ? (
            <Link key={feature.title} to={feature.to} className="ds-card flex flex-col p-6" data-motion="tilt glow" data-identity={feature.identity}>
              <h3 className="ds-card-title ds-ink">{feature.title}</h3>
              <p className="ds-small ds-ink-2 mt-3 flex-1">{feature.line}</p>
              <span className="ds-small ds-accent mt-6 inline-flex items-center gap-2">
                Open
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ) : (
            <div key={feature.title} className="ds-card flex flex-col p-6" data-identity={feature.identity}>
              <h3 className="ds-card-title ds-ink">{feature.title}</h3>
              <p className="ds-small ds-ink-2 mt-3 flex-1">{feature.line}</p>
            </div>
          )
        )}
      </div>
    </div>
  </section>
);

const HomePage = () => {
  const { isAuthenticated, authState } = useAuth();

  useEffect(() => installPointerMotion(), []);

  return (
    <div className="zdg-home relative min-h-screen">
      <HomeBackground />
      <LandingHero />
      <FeatureCatalogue />
      <ProgramMap />
      <CareerPathsSection />
      {isAuthenticated && authState === "authenticated" && <CommandCenterSummary />}
    </div>
  );
};

export default HomePage;
