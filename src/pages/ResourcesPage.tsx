import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, Radar, ShieldCheck, TerminalSquare } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { Link } from "react-router-dom";
import PlatformHero from "@/components/platform/PlatformHero";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { apiGetJson } from "@/lib/apiClient";
import { useAuth } from "@/context/AuthContext";

type CourseItem = {
  id: string;
  title: string;
  difficulty: string;
  description: string;
  progress: number;
};

type CoursesResponse = {
  courses?: CourseItem[];
};

type LearningPathItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  track: string;
  version: number;
  is_active: boolean;
};

type MissionItem = {
  id: string;
  title: string;
  module_id: string;
  module_title: string;
  path_id: string;
  path_title: string;
  lesson_type: string;
  estimated_minutes: number;
};

type LiveResourceEntry = {
  id: string;
  category: string;
  title: string;
  format: string;
  useCase: string;
  whyHighValue: string;
  linkLabel: string;
  url: string;
  track: string;
};

// Public, account-free references. /resources is linked in the main nav, so a
// signed-out visitor must land on something real, not a sign-in wall. Every URL
// here was checked to resolve before shipping; the account-synced layer (your
// courses, paths and missions) still needs a session.
const PUBLIC_REFERENCES: LiveResourceEntry[] = [
  {
    id: "ref-owasp-top10",
    category: "Threat references",
    title: "OWASP Top 10",
    format: "Reference",
    useCase: "Start every web-security decision here: the ten risk classes with examples of what each one looks like in real code.",
    whyHighValue: "It is the shared vocabulary auditors, reviewers and attackers use, so knowing it lets you read any security report without translating.",
    linkLabel: "Open the OWASP Top 10",
    url: "https://owasp.org/www-project-top-ten/",
    track: "Web security",
  },
  {
    id: "ref-attack",
    category: "Threat references",
    title: "MITRE ATT&CK",
    format: "Knowledge base",
    useCase: "Map an observed behaviour to the tactic and technique it belongs to, then look up what detection covers it.",
    whyHighValue: "It turns a vague incident story into named techniques you can defend against and test for, which is how detection work is scoped in practice.",
    linkLabel: "Open ATT&CK",
    url: "https://attack.mitre.org/",
    track: "Threat modelling",
  },
  {
    id: "ref-cisa-kev",
    category: "Threat references",
    title: "CISA Known Exploited Vulnerabilities",
    format: "Live catalogue",
    useCase: "Check whether a CVE is being exploited in the wild before you argue about priority.",
    whyHighValue: "Exploited-in-the-wild is the one signal that outranks a severity score, and this is the list that settles that question.",
    linkLabel: "Open the KEV catalogue",
    url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    track: "Vulnerability triage",
  },
  {
    id: "ref-nvd",
    category: "Threat references",
    title: "NIST National Vulnerability Database",
    format: "CVE records",
    useCase: "Look up the authoritative record for a CVE: affected versions, CVSS scoring and reference links.",
    whyHighValue: "It is the source the rest of the industry quotes, so checking it directly stops you repeating a vendor summary that has drifted.",
    linkLabel: "Search the NVD",
    url: "https://nvd.nist.gov/",
    track: "Vulnerability triage",
  },
  {
    id: "ref-portswigger",
    category: "Practice ranges",
    title: "PortSwigger Web Security Academy",
    format: "Free labs",
    useCase: "Practise a specific web flaw in a lab built for it, in the same browser you already use.",
    whyHighValue: "Reading about injection does not survive contact with a real parameter; these labs make the flaw happen to you once, which is when it sticks.",
    linkLabel: "Open the Academy",
    url: "https://portswigger.net/web-security",
    track: "Hands-on web",
  },
  {
    id: "ref-juice-shop",
    category: "Practice ranges",
    title: "OWASP Juice Shop",
    format: "Deliberately insecure app",
    useCase: "Run a whole vulnerable application locally and work the full chain from recon to exploitation.",
    whyHighValue: "It is the closest thing to practising on a real target without breaking a law or someone else's system.",
    linkLabel: "Get Juice Shop",
    url: "https://owasp.org/www-project-juice-shop/",
    track: "Hands-on web",
  },
  {
    id: "ref-sigma",
    category: "Detection and hardening",
    title: "SigmaHQ detection rules",
    format: "Rule repository",
    useCase: "Read how a detection for a known technique is actually written, then adapt one to your own logs.",
    whyHighValue: "Detection is where security work becomes measurable, and reading real rules teaches you faster than any explanation of what a rule should do.",
    linkLabel: "Browse Sigma rules",
    url: "https://github.com/SigmaHQ/sigma",
    track: "Detection engineering",
  },
  {
    id: "ref-cis",
    category: "Detection and hardening",
    title: "CIS Benchmarks",
    format: "Hardening guides",
    useCase: "Take the concrete hardening steps for an operating system or service you actually run.",
    whyHighValue: "Most real incidents are a missing baseline setting, not a clever exploit; these are the settings, written as checks you can apply.",
    linkLabel: "Open CIS Benchmarks",
    url: "https://www.cisecurity.org/cis-benchmarks",
    track: "Hardening",
  },
];

const publicGroups = PUBLIC_REFERENCES.reduce<Record<string, LiveResourceEntry[]>>((accumulator, entry) => {
  accumulator[entry.category] = accumulator[entry.category] || [];
  accumulator[entry.category].push(entry);
  return accumulator;
}, {});

const ResourcesPage = () => {
  const { authState, isAuthenticated } = useAuth();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [paths, setPaths] = useState<LearningPathItem[]>([]);
  const [missions, setMissions] = useState<MissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [apiError, setApiError] = useState(false);

  const resourceLibrary = useMemo<LiveResourceEntry[]>(() => {
    const courseEntries = courses.map((course, index) => ({
      id: `course-${course.id}`,
      category: "Guided Courses",
      title: course.title,
      format: `${course.difficulty || "Guided"} course`,
      useCase: course.description || "Build a guided skill foundation with a structured course path.",
      whyHighValue: course.progress > 0
        ? `You already have ${course.progress}% progress here, so continuing this course compounds real momentum instead of starting over.`
        : "Course progress syncs against your live training data, so you can resume without losing context.",
      linkLabel: index === 0 ? "Open learning track" : "Resume course",
      url: "/learn",
      track: course.difficulty || "general",
    }));

    const pathEntries = paths.map((path) => ({
      id: `path-${path.id}`,
      category: "Learning Paths",
      title: path.title,
      format: `${path.difficulty || "Adaptive"} path`,
      useCase: path.description || "Follow a backend-synced learning path that maps directly to your practical journey.",
      whyHighValue: `This ${path.track || "security"} path is versioned in the live backend, so the content reflects the active curriculum instead of a frozen template.`,
      linkLabel: "View path",
      url: "/learn",
      track: path.track || "general",
    }));

    const missionEntries = missions.slice(0, 12).map((mission) => ({
      id: `mission-${mission.id}`,
      category: "Program Missions",
      title: mission.title,
      format: `${mission.lesson_type || "guided"} mission`,
      useCase: `Use this mission inside ${mission.module_title} to translate theory into a validated program step.`,
      whyHighValue: `Missions are pulled from the active program graph for ${mission.path_title}, so your resource feed stays aligned with actual unlockable work.`,
      linkLabel: "Open program mission",
      url: "/program",
      track: mission.path_title || "program",
    }));

    return [...pathEntries, ...courseEntries, ...missionEntries];
  }, [courses, missions, paths]);

  useScrollReveal([resourceLibrary.length, loading, ready]);

  useEffect(() => {
    if (authState === "loading") return;

    if (!isAuthenticated) {
      setCourses([]);
      setPaths([]);
      setMissions([]);
      setLoading(false);
      setReady(true);
      return;
    }

    let active = true;

    const load = async () => {
      setLoading(true);
      setApiError(false);
      const [coursesResult, pathsResult, missionsResult] = await Promise.allSettled([
        apiGetJson<CoursesResponse>("/api/courses"),
        apiGetJson<LearningPathItem[]>("/api/learning/paths"),
        apiGetJson<MissionItem[]>("/api/missions"),
      ]);

      if (!active) return;

      let coursesVal: CourseItem[] = [];
      let pathsVal: LearningPathItem[] = [];
      let missionsVal: MissionItem[] = [];
      let allFailed = true;

      if (coursesResult.status === "fulfilled" && Array.isArray(coursesResult.value.courses)) {
        coursesVal = coursesResult.value.courses;
        allFailed = false;
      }
      if (pathsResult.status === "fulfilled" && Array.isArray(pathsResult.value)) {
        pathsVal = pathsResult.value;
        allFailed = false;
      }
      if (missionsResult.status === "fulfilled" && Array.isArray(missionsResult.value)) {
        missionsVal = missionsResult.value;
        allFailed = false;
      }

      setCourses(coursesVal);
      setPaths(pathsVal);
      setMissions(missionsVal);
      // If all three API calls failed, it's a server error — not empty data
      setApiError(allFailed);
      setLoading(false);
      setReady(true);
    };

    load().catch(() => {
      if (!active) return;
      setCourses([]);
      setPaths([]);
      setMissions([]);
      setApiError(true);
      setLoading(false);
      setReady(true);
    });

    return () => {
      active = false;
    };
  }, [authState, isAuthenticated]);

  const groupedResources = useMemo(() => {
    return resourceLibrary.reduce<Record<string, LiveResourceEntry[]>>((accumulator, resource) => {
      const key = resource.category;
      accumulator[key] = accumulator[key] || [];
      accumulator[key].push(resource);
      return accumulator;
    }, {});
  }, [resourceLibrary]);

  return (
    <div className="container mx-auto px-4 py-12 page-shell">
      <div className="mx-auto max-w-7xl">
        <PlatformHero
          eyebrow="Practical Resources"
          title={
            <>
              Live references for <span className="brand-gradient-text-animated">actual workflow decisions</span>
            </>
          }
          description={isAuthenticated ? "Your resource layer derives from the live backend catalog: active learning paths, synced courses, and program missions that push you back into practice quickly." : "Public references for the work you are actually doing, plus the account layer that syncs your courses, paths and missions once you sign in."}
          pills={[
            isAuthenticated
              ? resourceLibrary.length > 0
                ? `${resourceLibrary.length} live entries`
                : "Filled from the courses you start"
              : `${PUBLIC_REFERENCES.length} public references`,
            isAuthenticated ? "Synced to account" : "No account needed",
            "Program-linked",
            "Practice-ready",
          ]}
          aside={
            <div className="space-y-3 text-sm text-slate-200">
              <p className="text-[11px] uppercase tracking-[0.24em] text-cyan-100/85">Resource standard</p>
              <p>Every entry should answer what it is for, why it matters, and where to practice the skill next.</p>
              <p className="text-cyan-100/85">The goal is faster operator judgment, not a long bookmark list.</p>
            </div>
          }
        />

        <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <GlassCard className="rounded-[28px] p-6">
            <p className="text-[11px] uppercase tracking-[0.22em] text-cyan-100/85">High-value collection</p>
            <h2 className="mt-2 text-2xl font-black text-[var(--theme-text)]">
              {isAuthenticated ? "Curated by live workflow state" : "Curated references, no account needed"}
            </h2>
            <div className="mt-5 grid gap-5">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={`resource-skeleton-${index}`} className="skeleton-block min-h-[220px] rounded-2xl" />
                ))
              ) : !isAuthenticated ? (
                Object.entries(publicGroups).map(([category, items]) => (
                  <div key={`public-${category}`} className="rounded-2xl border border-cyan-300/12 bg-black/20 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-cyan-100/60">{category}</p>
                        <h3 className="mt-2 text-lg font-bold text-[var(--theme-text)]">
                          {items.length} public reference{items.length === 1 ? "" : "s"}
                        </h3>
                      </div>
                      <span className="rounded-full border border-cyan-300/16 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-cyan-100/85">
                        No account needed
                      </span>
                    </div>
                    <div className="mt-4 grid gap-4">
                      {items.map((resource) => (
                        <a
                          key={resource.id}
                          href={resource.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="rounded-2xl border border-cyan-300/16 bg-black/25 p-5 transition hover:border-cyan-300/30 hover:bg-cyan-500/10"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-[11px] uppercase tracking-[0.18em] text-cyan-100/60">{resource.track}</p>
                              <h4 className="mt-2 text-xl font-bold text-[var(--theme-text)]">{resource.title}</h4>
                            </div>
                            <span className="rounded-full border border-cyan-300/16 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-cyan-100/85">
                              {resource.format}
                            </span>
                          </div>
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl border border-cyan-300/10 bg-white/[0.03] p-3">
                              <p className="text-xs text-cyan-100/55">Use case</p>
                              <p className="mt-2 text-sm text-slate-300/82">{resource.useCase}</p>
                            </div>
                            <div className="rounded-xl border border-cyan-300/10 bg-white/[0.03] p-3">
                              <p className="text-xs text-cyan-100/55">Why this matters</p>
                              <p className="mt-2 text-sm text-slate-300/82">{resource.whyHighValue}</p>
                            </div>
                          </div>
                          <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-100">
                            {resource.linkLabel}
                            <ArrowUpRight className="h-4 w-4" />
                          </p>
                        </a>
                      ))}
                    </div>
                    <p className="mt-4 text-xs text-slate-400/80">
                      Sign in to add your own synced layer on top of these: the courses, learning paths and program missions on your account.
                    </p>
                  </div>
                ))
              ) : apiError ? (
                <div className="rounded-2xl border border-amber-300/15 bg-[var(--theme-surface)] p-5 text-center">
                  <p className="text-sm font-semibold text-[var(--theme-text)]">Content unavailable</p>
                  <p className="mt-2 text-sm text-slate-300/82">
                    Please try again in a moment
                  </p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-blue-400/16 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-100 transition hover:bg-blue-500/16"
                  >
                    Retry
                  </button>
                </div>
              ) : Object.entries(groupedResources).length ? (
                Object.entries(groupedResources).map(([category, items]) => (
                  <div key={category} className="rounded-2xl border border-cyan-300/12 bg-black/20 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-cyan-100/60">{category}</p>
                        <h3 className="mt-2 text-lg font-bold text-[var(--theme-text)]">{items.length} operator-ready resource{items.length === 1 ? "" : "s"}</h3>
                      </div>
                      <span className="rounded-full border border-cyan-300/16 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-cyan-100/85">
                        Live library
                      </span>
                    </div>

                    <div className="mt-4 grid gap-4">
                      {items.map((resource) => (
                        <Link
                          key={resource.id}
                          to={resource.url}
                          className="rounded-2xl border border-cyan-300/16 bg-black/25 p-5 transition hover:border-cyan-300/30 hover:bg-cyan-500/10"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-[11px] uppercase tracking-[0.18em] text-cyan-100/60">{resource.track}</p>
                              <h4 className="mt-2 text-xl font-bold text-[var(--theme-text)]">{resource.title}</h4>
                            </div>
                            <span className="rounded-full border border-cyan-300/16 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-cyan-100/85">
                              {resource.format}
                            </span>
                          </div>
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl border border-cyan-300/10 bg-white/[0.03] p-3">
                              <p className="text-xs text-cyan-100/55">Use case</p>
                              <p className="mt-2 text-sm text-slate-300/82">{resource.useCase}</p>
                            </div>
                            <div className="rounded-xl border border-cyan-300/10 bg-white/[0.03] p-3">
                              <p className="text-xs text-cyan-100/55">Why this matters</p>
                              <p className="mt-2 text-sm text-slate-300/82">{resource.whyHighValue}</p>
                            </div>
                          </div>
                          <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-100">
                            {resource.linkLabel}
                            <ArrowUpRight className="h-4 w-4" />
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))
              ) : ready ? (
                <div className="rounded-2xl border border-cyan-300/12 bg-black/20 p-5">
                  <p className="text-sm font-semibold text-[var(--theme-text)]">No live resources synced yet</p>
                  <p className="mt-2 text-sm text-slate-300/82">
                    Your backend is reachable, but it has not returned active paths, courses, or missions for this account yet.
                  </p>
                </div>
              ) : null}
            </div>
          </GlassCard>

          <GlassCard className="rounded-[28px] p-6">
            <p className="text-[11px] uppercase tracking-[0.22em] text-cyan-100/85">How to use this library</p>
            <h2 className="mt-2 text-2xl font-black text-[var(--theme-text)]">A tighter operator loop</h2>

            <div className="mt-5 grid gap-4">
              <div className="rounded-2xl border border-cyan-300/16 bg-black/25 p-4">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-50">
                  <Radar className="h-4 w-4 text-cyan-300" />
                  1. Pick the workflow
                </p>
                <p className="mt-2 text-sm text-slate-300/82">Start with the active task you are actually doing: course continuation, path progression, or the next validated program mission.</p>
              </div>

              <div className="rounded-2xl border border-cyan-300/16 bg-black/25 p-4">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-50">
                  <BookOpen className="h-4 w-4 text-cyan-300" />
                  2. Read for action
                </p>
                <p className="mt-2 text-sm text-slate-300/82">Use the live entry to clarify what evidence, concept, or decision you need next. Skip broad reading that does not change the next move.</p>
              </div>

              <div className="rounded-2xl border border-cyan-300/16 bg-black/25 p-4">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-50">
                  <TerminalSquare className="h-4 w-4 text-cyan-300" />
                  3. Move into practice
                </p>
                <p className="mt-2 text-sm text-slate-300/82">Jump straight into Learn or the Program so the concept is anchored to terminal work, validation, and progression state.</p>
              </div>

              <div className="rounded-2xl border border-cyan-300/16 bg-black/25 p-4">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-50">
                  <ShieldCheck className="h-4 w-4 text-cyan-300" />
                  4. Close the loop
                </p>
                <p className="mt-2 text-sm text-slate-300/82">Return to Dashboard to review streak, progress, and what skill should be reinforced next.</p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default ResourcesPage;
