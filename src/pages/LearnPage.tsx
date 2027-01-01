import { useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Clock3,
  Radar,
  Search,
  ShieldCheck,
  Target,
  TerminalSquare,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { apiGetJson } from "@/lib/apiClient";
import CourseTile from "@/components/CourseTile";
import LockedModule from "@/components/ui/LockedModule";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useMissionSystem } from "@/context/MissionSystemApiContext";
import { useAuth } from "@/context/AuthContext";

type DashboardLite = {
  intelligence?: {
    xp?: number;
    proficiency?: number;
    completedLabs?: number;
    totalLabsTouched?: number;
  };
};

type AdaptiveRecommendationPayload = {
  generated_at: string;
  learning?: {
    weak_skills?: Array<{ key: string; label: string; score: number }>;
    suggested_paths?: Array<{ id: string; title: string; track: string; difficulty: string }>;
    next_missions?: Array<{ lesson_id: string; lesson_title: string; module_title: string; estimated_minutes?: number }>;
  };
  recommendations?: Array<{ title: string; reason: string; action: string }>;
};

type CourseModuleOutline = {
  slug: string;
  title: string;
  description?: string;
  type?: string;
  duration?: number;
  lessons?: Array<{ title?: string; slug?: string }>;
};

// Lessons live inside modules, so the lesson count is counted through that
// relationship. Module count is a different number and stays separate. No
// fallback number is ever invented: a course with no lessons shows none.
const lessonCountOf = (course: { modules?: CourseModuleOutline[] }): number =>
  (course.modules || []).reduce(
    (sum, module) => sum + (Array.isArray(module.lessons) ? module.lessons.length : 0),
    0,
  );

type CourseItem = {
  id: string;
  slug?: string;
  title: string;
  difficulty: string;
  description: string;
  progress: number;
  moduleCount?: number;
  totalDuration?: number;
  modules?: CourseModuleOutline[];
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
  estimated_hours?: number;
  course_slugs?: string[];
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

type FilterKey = "All" | "Beginner" | "Intermediate" | "Advanced" | "Defense";

type TrackCardModel = {
  id: string;
  title: string;
  description: string;
  difficulty: FilterKey;
  totalHours: number | null;
  modules: number;
  lessons: number;
  icon: LucideIcon;
  tags: string[];
};

const FILTERS: FilterKey[] = ["All", "Beginner", "Intermediate", "Advanced", "Defense"];

// Upper bound on how long the page waits for the backend before showing what it has.
const LOAD_DEADLINE_MS = 5000;

const getTrackDifficulty = (title: string, tags: string[]): FilterKey => {
  const normalized = `${title} ${tags.join(" ")}`.toLowerCase();
  if (
    normalized.includes("soc") ||
    normalized.includes("siem") ||
    normalized.includes("defense") ||
    normalized.includes("malware") ||
    normalized.includes("phishing") ||
    normalized.includes("log")
  ) {
    return "Defense";
  }
  if (normalized.includes("advanced") || normalized.includes("exploitation")) {
    return "Advanced";
  }
  if (normalized.includes("beginner") || normalized.includes("intro")) {
    return "Beginner";
  }
  return "Intermediate";
};

const getTrackIcon = (title: string, tags: string[]): LucideIcon => {
  const normalized = `${title} ${tags.join(" ")}`.toLowerCase();
  if (normalized.includes("ai")) return Brain;
  if (normalized.includes("log") || normalized.includes("siem") || normalized.includes("defense")) return ShieldCheck;
  if (normalized.includes("nmap") || normalized.includes("recon")) return Radar;
  if (normalized.includes("web") || normalized.includes("exploit")) return TerminalSquare;
  if (normalized.includes("labs") || normalized.includes("practice")) return Target;
  return BookOpen;
};

const getCourseFilter = (course: CourseItem): FilterKey => {
  const normalized = `${course.title} ${course.description}`.toLowerCase();
  if (normalized.includes("government") || normalized.includes("defense") || normalized.includes("soc")) {
    return "Defense";
  }
  const level = String(course.difficulty || "").toLowerCase();
  if (level === "beginner" || normalized.includes("intro")) return "Beginner";
  if (level === "advanced" || level === "expert") return "Advanced";
  return "Intermediate";
};

const trimDescription = (description: string) => {
  if (description.length <= 110) return description;
  return `${description.slice(0, 107).trim()}...`;
};

// The catalog stores lowercase levels ("beginner"); the interface shows them
// capitalised, the same way the filter chips spell them.
const levelLabel = (value: string) => {
  const normalized = String(value || "").trim();
  if (!normalized) return "";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase();
};

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={index} className="rounded bg-white/10 px-1 py-0.5 font-mono text-[0.9em] text-cyan-200">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function renderMarkdown(text: string) {
  const lines = String(text || "").split(/\n/);
  const nodes: any[] = [];
  let listItems: any[] = [];
  const flushList = () => {
    if (listItems.length > 0) {
      nodes.push(
        <ul key={`list-${nodes.length}`} className="list-disc space-y-1 pl-5">
          {listItems}
        </ul>
      );
      listItems = [];
    }
  };
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("- ")) {
      listItems.push(<li key={index}>{renderInlineMarkdown(trimmed.slice(2))}</li>);
      return;
    }
    flushList();
    if (trimmed === "") {
      return;
    }
    nodes.push(
      <p key={index} className="mt-2 first:mt-0">
        {renderInlineMarkdown(trimmed)}
      </p>
    );
  });
  flushList();
  if (nodes.length === 0) {
    return null;
  }
  return <>{nodes}</>;
}

const LearnPage = () => {
  const navigate = useNavigate();
  const { recordAction } = useMissionSystem();
  const { authState, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<DashboardLite["intelligence"] | null>(null);
  const [adaptive, setAdaptive] = useState<AdaptiveRecommendationPayload | null>(null);
  const [liveCourses, setLiveCourses] = useState<CourseItem[]>([]);
  const [livePaths, setLivePaths] = useState<LearningPathItem[]>([]);
  const [liveMissions, setLiveMissions] = useState<MissionItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("All");
  const [learningReady, setLearningReady] = useState(false);
  const [catalogStatus, setCatalogStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pathsStatus, setPathsStatus] = useState<"loading" | "ready" | "error">("loading");
  const [catalogRetry, setCatalogRetry] = useState(0);
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  useScrollReveal([searchTerm, activeFilter, Boolean(adaptive)]);

  // The course catalog and the learning tracks are public. They load on mount,
  // without waiting for the auth check or for member-only requests, so a slow
  // session call can never make the catalogue look empty.
  useEffect(() => {
    let active = true;
    setCatalogStatus("loading");
    setPathsStatus("loading");

    apiGetJson<CoursesResponse>("/api/courses")
      .then((value) => {
        if (!active) return;
        setLiveCourses(Array.isArray(value.courses) ? value.courses : []);
        setCatalogStatus("ready");
      })
      .catch(() => { if (active) setCatalogStatus("error"); });

    apiGetJson<{ paths: LearningPathItem[] }>("/api/learning/paths")
      .then((value) => {
        if (!active) return;
        setLivePaths(Array.isArray(value.paths) ? value.paths : []);
        setPathsStatus("ready");
      })
      .catch(() => { if (active) setPathsStatus("error"); });

    return () => {
      active = false;
    };
  }, [catalogRetry]);

  useEffect(() => {
    if (authState === "loading") return;

    let active = true;

    const load = async () => {
      const deadline = new Promise<void>((resolve) => setTimeout(resolve, LOAD_DEADLINE_MS));

      const memberRequests = isAuthenticated
        ? [
            api
              .get<DashboardLite>("/api/intelligence/dashboard")
              .then((response) => { if (active) setStats(response.data.intelligence || null); })
              .catch(() => { if (active) setStats(null); }),
            apiGetJson<AdaptiveRecommendationPayload>("/api/adaptive/recommendations")
              .then((value) => { if (active) setAdaptive(value); })
              .catch(() => { if (active) setAdaptive(null); }),
            apiGetJson<{ missions: MissionItem[] }>("/api/missions")
              .then((value) => { if (active) setLiveMissions(Array.isArray(value.missions) ? value.missions : []); })
              .catch(() => { if (active) setLiveMissions([]); }),
          ]
        : [];

      // Each request updates its own section as soon as it settles. The deadline
      // stops a cold or hanging backend from leaving the page on skeletons forever;
      // if a slow request lands after the deadline its data still appears.
      await Promise.race([Promise.allSettled(memberRequests), deadline]);
      if (active) setLearningReady(true);
    };

    load().catch(() => {
      if (!active) return;
      setLearningReady(true);
    });

    if (isAuthenticated) {
      recordAction("recommendation_reviewed", { target: "learn_page" }).catch(() => undefined);
    }

    return () => {
      active = false;
    };
  }, [authState, isAuthenticated, recordAction]);

  const retryCatalogue = () => setCatalogRetry((value) => value + 1);

  const highlightedRecommendation = adaptive?.recommendations?.[0] || null;

  // Show the tracks section once the paths request has settled. If the backend has
  // no paths yet, render an honest empty state that points to the courses.
  const showTracksSection = pathsStatus !== "loading" || learningReady;

  const courseCountsBySlug = useMemo(() => {
    const map: Record<string, { modules: number; lessons: number }> = {};
    liveCourses.forEach((course) => {
      if (!course.slug) return;
      map[course.slug] = {
        modules: course.modules?.length || 0,
        lessons: lessonCountOf(course),
      };
    });
    return map;
  }, [liveCourses]);

  const trackCards = useMemo<TrackCardModel[]>(
    () =>
      livePaths.map((track) => {
        const tags = [track.track, track.difficulty, `v${track.version}`].filter(Boolean);
        const difficulty = getTrackDifficulty(track.title, tags);

        const trackCounts = (track.course_slugs || []).reduce(
          (sum, slug) => {
            const counts = courseCountsBySlug[slug];
            return {
              modules: sum.modules + (counts?.modules || 0),
              lessons: sum.lessons + (counts?.lessons || 0),
            };
          },
          { modules: 0, lessons: 0 }
        );

        return {
          id: track.id,
          title: track.title,
          description: track.description || "Live learning path synced from the backend catalog.",
          difficulty,
          totalHours: track.estimated_hours
            ? Math.max(1, Math.round(track.estimated_hours))
            : null,
          modules: trackCounts.modules,
          lessons: trackCounts.lessons,
          icon: getTrackIcon(track.title, tags),
          tags,
        };
      }),
    [courseCountsBySlug, livePaths]
  );

  const featuredCourses = useMemo(() => {
    return liveCourses
      .map((course) => {
        const realMinutes = Number(course.totalDuration || 0);
        const lessonTotal = lessonCountOf(course);
        return {
          ...course,
          lessonTotal,
          filterDifficulty: getCourseFilter(course),
          // Show the catalog's own numbers when the backend sends them, and only
          // fall back to an estimate when a course has no modules yet.
          duration: realMinutes > 0 ? `${Math.max(1, Math.round(realMinutes / 60))}h` : null,
          lessons: lessonTotal,
        };
      })
      // A course with modules but no lessons opens onto nothing, so it stays
      // out of the grid until it has at least one lesson.
      .filter((course) => course.lessonTotal > 0);
  }, [liveCourses]);

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredTracks = useMemo(() => {
    return trackCards.filter((track) => {
      const matchesFilter = activeFilter === "All" || track.difficulty === activeFilter;
      const matchesSearch =
        !normalizedSearch ||
        track.title.toLowerCase().includes(normalizedSearch) ||
        track.description.toLowerCase().includes(normalizedSearch) ||
        track.tags.some((tag) => tag.toLowerCase().includes(normalizedSearch));
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, normalizedSearch, trackCards]);

  const filteredCourses = useMemo(() => {
    return featuredCourses.filter((course) => {
      const matchesFilter = activeFilter === "All" || course.filterDifficulty === activeFilter;
      const matchesSearch =
        !normalizedSearch ||
        course.title.toLowerCase().includes(normalizedSearch) ||
        course.description.toLowerCase().includes(normalizedSearch);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, featuredCourses, normalizedSearch]);

  const programHighlights = useMemo(() => {
    const grouped = liveMissions.reduce<Record<string, MissionItem[]>>((accumulator, mission) => {
      const key = mission.path_title || "Guided Path";
      accumulator[key] = accumulator[key] || [];
      accumulator[key].push(mission);
      return accumulator;
    }, {});

    return Object.entries(grouped)
      .slice(0, 3)
      .map(([label, missions], index) => ({
        label,
        dayRange: `Stage ${index + 1} | ${missions.length} missions`,
        mission: missions[0]?.title || "Structured mission flow",
        challenge: missions[missions.length - 1]?.module_title || "Validated challenge",
      }));
  }, [liveMissions]);

  // Real numbers only. A signed-out visitor has no mission data, so these chips
  // are not rendered at all rather than being filled with an invented 1.
  const missionCount = liveMissions.length;
  const totalProgramHours = useMemo(() => {
    const totalMinutes = liveMissions.reduce((sum, mission) => sum + Number(mission.estimated_minutes || 0), 0);
    return Math.round(totalMinutes / 60);
  }, [liveMissions]);

  const handleTrackAction = (trackId: string) => {
    // No track-level progress is stored anywhere yet, so this records the start
    // and hands the visitor to the program page. It deliberately shows no
    // percentage: a number here would be invented.
    recordAction("learn_track_started", { target: trackId }).catch(() => undefined);
    navigate("/program");
  };

  const handleCourseAction = (course: CourseItem) => {
    recordAction("learn_track_started", { target: course.title }).catch(() => undefined);
    // Open the course's own detail view instead of the generic /program page.
    setSelectedCourse(course);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (selectedCourse) {
    return (
      <div className="container grid-bg mx-auto px-4 py-10 page-shell md:py-12">
        <div className="mx-auto max-w-4xl space-y-5">
          <button
            type="button"
            onClick={() => setSelectedCourse(null)}
            className="cyber-btn terminal-font rounded-2xl text-sm"
          >
            Back to courses
          </button>
          <article className="cyber-card rounded-[28px] p-6 md:p-8">
            <p className="terminal-font text-[11px] uppercase tracking-[0.2em] text-slate-400">Course</p>
            <h1 className="glow-text mt-2 text-3xl font-bold text-white">{selectedCourse.title}</h1>
            <div className="mt-4 flex flex-wrap gap-2 text-xs uppercase tracking-[0.16em] text-slate-400">
              <span className="rounded-full border border-white/8 bg-white/[0.03] px-3 py-1">{levelLabel(selectedCourse.difficulty)}</span>
            </div>
            <div className="mt-5 text-base leading-7 text-slate-200">{renderMarkdown(selectedCourse.description)}</div>

            {selectedCourse.modules && selectedCourse.modules.length > 0 ? (
              <div className="mt-6 space-y-2">
                <p className="terminal-font text-[11px] uppercase tracking-[0.2em] text-slate-400">
                  {lessonCountOf(selectedCourse)} lessons in {selectedCourse.modules.length} modules
                </p>
                {selectedCourse.modules.map((module, index) => (
                  <div key={module.slug} className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">
                        {index + 1}. {module.title}
                      </p>
                      {module.duration ? (
                        <span className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">
                          {module.duration} min
                        </span>
                      ) : null}
                    </div>
                    {module.description ? (
                      <p className="mt-1 text-sm text-slate-300/85">{module.description}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate(`/learn/${selectedCourse.slug || selectedCourse.id}`)}
                className="cyber-btn terminal-font rounded-2xl text-sm"
              >
                Open course
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate("/program")}
                className="cyber-btn terminal-font rounded-2xl text-sm"
              >
                Start guided practice
              </button>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="cyber-btn terminal-font rounded-2xl text-sm"
              >
                Browse more courses
              </button>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="container grid-bg mx-auto px-4 py-10 page-shell md:py-12">
      <div className="mx-auto max-w-7xl space-y-6">
        <section
          data-reveal
          className="cyber-card fadeInUp scanLine overflow-hidden rounded-[32px] p-5 md:p-7"
        >
          <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr] xl:items-end">
            <div className="space-y-4">
              <div>
                <p className="terminal-font text-[11px] uppercase tracking-[0.26em] text-slate-300/85">ZeroDay_Guardian Learning</p>
                <h1 className="mt-3 max-w-3xl text-3xl font-black tracking-[-0.05em] text-white md:text-5xl">
                  <span className="glow-text">Start Your Cyber Journey</span>
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300/85 md:text-base">
                  Explore guided tracks, filter by your level, and move into practical cyber learning without noise or confusion.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                <label className="cyber-card group flex min-h-[52px] items-center gap-3 rounded-2xl px-4 transition hover:border-slate-500/50 hover:bg-white/[0.05]">
                  <Search className="h-4 w-4 text-slate-400" />
                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search tracks and courses..."
                    className="w-full border-0 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                  />
                </label>

                <div className="flex items-center justify-start md:justify-end">
                  <button
                    type="button"
                    onClick={() => navigate("/program")}
                    className="cyber-btn terminal-font min-h-[52px] rounded-2xl px-5 text-sm"
                  >
                    <ArrowRight className="h-4 w-4" />
                    Open Program
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`terminal-font rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition ${
                      activeFilter === filter
                        ? "border border-emerald-300/22 bg-emerald-400/10 text-emerald-100"
                        : "border border-white/8 bg-white/[0.03] text-slate-300 hover:border-slate-500/50 hover:text-white"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-2">
              <div className="cyber-card rounded-[24px] p-4">
                <p className="terminal-font text-[11px] uppercase tracking-[0.2em] text-slate-500">Learning Tracks</p>
                <p className="mt-3 text-2xl font-semibold text-white">{livePaths.length > 0 ? livePaths.length : pathsStatus === "ready" ? "Soon" : "--"}</p>
                <p className="mt-2 text-sm text-slate-300/85">
                  {livePaths.length > 0
                    ? "Structured routes you can search and start quickly."
                    : pathsStatus === "loading"
                      ? "Loading the tracks..."
                      : pathsStatus === "error"
                        ? "Could not load the tracks right now."
                        : "Tracks are not published yet. Start with one of the courses below."}
                </p>
              </div>
              <div className="cyber-card rounded-[24px] p-4">
                <p className="terminal-font text-[11px] uppercase tracking-[0.2em] text-slate-500">Completed Labs</p>
                <p className="mt-3 text-2xl font-semibold text-white">
                  {!isAuthenticated ? "Sign in" : stats ? `${stats.completedLabs || 0} labs` : "--"}
                </p>
                <p className="mt-2 text-sm text-slate-300/85">
                  {!isAuthenticated
                    ? "Sign in to track the labs you have completed."
                    : stats
                      ? "Validated learning signals feed your momentum."
                      : "Your progress is not available right now."}
                </p>
              </div>
              <div className="cyber-card rounded-[24px] p-4 sm:col-span-3 xl:col-span-2">
                <p className="terminal-font text-[11px] uppercase tracking-[0.2em] text-slate-400">Recommended next</p>
                {!isAuthenticated ? (
                  <>
                    <p className="mt-3 text-base font-semibold text-white">Sign in for recommendations</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300/85">
                      Recommendations are built from your own progress, so they appear here once you sign in.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-base font-semibold text-white">
                      {highlightedRecommendation?.title || (learningReady ? "Pick a course below to get a recommendation." : "Loading your learning feed...")}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-300/85">
                      {highlightedRecommendation?.reason || (learningReady ? "Based on the track you are on and what you have completed." : "Loading the course catalog.")}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {showTracksSection && (
        <section data-reveal className="space-y-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="terminal-font text-[11px] uppercase tracking-[0.24em] text-slate-400">Learning Tracks</p>
              <h2 className="glow-text mt-2 text-3xl font-semibold tracking-[-0.04em] text-white">Choose the right learning track</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300/85">
                Each track shows what you will learn, how many modules it includes, and where your progress stands right now.
              </p>
            </div>
            {filteredTracks.length > 0 ? (
              <div className="cyber-badge">
                {filteredTracks.length} {filteredTracks.length === 1 ? "track" : "tracks"}{activeFilter !== "All" || normalizedSearch ? " visible" : ""}
              </div>
            ) : pathsStatus === "ready" ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/8 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300/80">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
                No tracks available
              </span>
            ) : null}
          </div>

          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {pathsStatus === "loading" ? Array.from({ length: 3 }).map((_, index) => (
              <div key={`track-skeleton-${index}`} className="skeleton-block min-h-[280px] rounded-[28px]" />
            )) : pathsStatus === "error" ? (
              <div className="col-span-full rounded-[28px] border border-amber-400/20 bg-amber-400/5 p-6 text-center">
                <p className="text-base font-semibold text-white">Could not load the tracks.</p>
                <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300/85">
                  The tracks request failed. This does not mean the tracks are missing.
                </p>
                <button
                  type="button"
                  onClick={retryCatalogue}
                  className="cyber-btn terminal-font mt-4 rounded-2xl text-sm"
                >
                  Retry
                </button>
              </div>
            ) : filteredTracks.length > 0 ? filteredTracks.map((track) => {
              const Icon = track.icon;

              return (
                <article
                  key={track.id}
                  data-reveal
                  className="cyber-card group rounded-[28px] p-5 transition duration-200 hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-600/70 bg-slate-900/70 text-sky-200/90">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="cyber-badge">
                      {track.difficulty}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold text-white">{track.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-300/85">{track.description}</p>

                  <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3">
                      <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">Modules</p>
                      <p className="mt-2 font-semibold text-white">{track.modules}</p>
                    </div>
                    <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3">
                      <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">Lessons</p>
                      <p className="mt-2 font-semibold text-white">{track.lessons}</p>
                    </div>
                    {track.totalHours ? (
                      <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3">
                        <p className="terminal-font text-[10px] uppercase tracking-[0.16em] text-slate-500">Duration</p>
                        <p className="mt-2 font-semibold text-white">{track.totalHours} hrs</p>
                      </div>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTrackAction(track.id)}
                    className="cyber-btn terminal-font mt-6 w-full rounded-2xl text-sm"
                  >
                    Start Track
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </article>
              );
            }) : livePaths.length === 0 ? (
              <div className="col-span-full rounded-[28px] border border-cyan-400/20 bg-cyan-400/5 p-6 text-center">
                <p className="text-base font-semibold text-white">Learning tracks are coming soon</p>
                <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300/85">
                  {featuredCourses.length > 0
                    ? `The catalog does not have tracks published yet. The ${featuredCourses.length} featured ${featuredCourses.length === 1 ? "course" : "courses"} below ${featuredCourses.length === 1 ? "is" : "are"} live and ready to open now.`
                    : "The catalog does not have tracks published yet. Courses will appear here as soon as they go live."}
                </p>
                {featuredCourses.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => document.getElementById("featured-courses")?.scrollIntoView({ behavior: "smooth" })}
                    className="cyber-btn terminal-font mt-4 rounded-2xl text-sm"
                  >
                    Browse the {featuredCourses.length} {featuredCourses.length === 1 ? "course" : "courses"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="col-span-full">
                <LockedModule
                  label="Learning Tracks"
                  variant="decrypting"
                  message="No tracks match your current search or filter. Try adjusting your query or clearing the filter to browse available tracks."
                />
              </div>
            )}
          </div>
        </section>
        )}

        <section id="featured-courses" data-reveal className="space-y-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="terminal-font text-[11px] uppercase tracking-[0.24em] text-slate-400">Featured Courses</p>
              <h2 className="glow-text mt-2 text-3xl font-semibold tracking-[-0.04em] text-white">Featured courses to build momentum fast</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300/85">
                Browse clean course cards, see the category at a glance, and enroll straight into guided learning.
              </p>
            </div>
            {filteredCourses.length > 0 ? (
              <div className="cyber-badge">
                {filteredCourses.length} courses visible
              </div>
            ) : catalogStatus === "ready" ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/8 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300/80">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
                No courses available
              </span>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {catalogStatus === "loading" ? (
              <p className="col-span-full rounded-[28px] border border-white/8 bg-white/[0.03] px-6 py-8 text-center text-sm text-slate-300/85">
                Loading the catalogue...
              </p>
            ) : catalogStatus === "error" ? (
              <div className="col-span-full rounded-[28px] border border-amber-400/20 bg-amber-400/5 p-6 text-center">
                <p className="text-base font-semibold text-white">Could not load the catalogue.</p>
                <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300/85">
                  The catalogue request failed. This does not mean the courses are missing.
                </p>
                <button
                  type="button"
                  onClick={retryCatalogue}
                  className="cyber-btn terminal-font mt-4 rounded-2xl text-sm"
                >
                  Retry
                </button>
              </div>
            ) : filteredCourses.length > 0 ? filteredCourses.map((course) => (
              <article
                key={course.id}
                data-reveal
                className="cyber-card group overflow-hidden rounded-[28px] transition duration-200 hover:-translate-y-1"
              >
                <CourseTile course={course} />

                <div className="p-5">
                  <p className="terminal-font text-[11px] uppercase tracking-[0.18em] text-slate-400">Course</p>
                  <h3 className="text-xl font-semibold text-white">{course.title}</h3>
                  <p className="mt-3 min-h-[3.25rem] text-sm leading-6 text-slate-300/85">{trimDescription(course.description)}</p>

                  <div className="mt-5 flex flex-wrap gap-2 text-xs uppercase tracking-[0.16em] text-slate-400">
                    {course.duration ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1">
                        <Clock3 className="h-3.5 w-3.5" />
                        {course.duration}
                      </span>
                    ) : null}
                    <span className="rounded-full border border-white/8 bg-white/[0.03] px-3 py-1">
                      {course.lessons} {course.lessons === 1 ? "lesson" : "lessons"}
                    </span>
                    <span className="rounded-full border border-white/8 bg-white/[0.03] px-3 py-1">{levelLabel(course.difficulty)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCourseAction(course)}
                    className="cyber-btn terminal-font mt-6 w-full rounded-2xl text-sm"
                  >
                    View details
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            )) : (
              <div className="col-span-full rounded-[28px] border border-cyan-400/20 bg-cyan-400/5 p-6 text-center">
                <p className="text-base font-semibold text-white">
                  {featuredCourses.length === 0 ? "No courses are published yet" : "No courses match your search"}
                </p>
                <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300/85">
                  {featuredCourses.length === 0
                    ? "New courses appear here as soon as they go live. In the meantime the 60-day program below is open to everyone."
                    : "Try a different search or level filter, or clear the filter to see every course."}
                </p>
                {featuredCourses.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => { setSearchTerm(""); setActiveFilter("All"); }}
                    className="cyber-btn terminal-font mt-4 rounded-2xl text-sm"
                  >
                    Clear search and filters
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </section>

        <section
          data-reveal
          className="cyber-card scanLine overflow-hidden rounded-[32px] p-6 md:p-8"
        >
          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <p className="terminal-font text-[11px] uppercase tracking-[0.24em] text-slate-300/85">60-Day Program</p>
              <h2 className="glow-text mt-3 text-3xl font-semibold tracking-[-0.04em] text-white md:text-4xl">
                A guided 60-day roadmap that turns scattered learning into daily forward motion
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300/85 md:text-base">
                Follow a daily mission path across foundations, appsec, defense, cloud, hunting, and capstone work with one clean next step every day.
              </p>

              <div className="mt-5 flex flex-wrap gap-2 text-xs uppercase tracking-[0.16em] text-slate-300">
                {missionCount > 0 ? (
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">
                    {missionCount} {missionCount === 1 ? "mission" : "missions"}
                  </span>
                ) : null}
                {totalProgramHours > 0 ? (
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">
                    {totalProgramHours} {totalProgramHours === 1 ? "guided hour" : "guided hours"}
                  </span>
                ) : null}
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">
                  {adaptive?.learning?.next_missions?.[0]?.lesson_title || "Daily unlock flow"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/program")}
                className="cyber-btn terminal-font mt-6 rounded-2xl text-sm"
              >
                Open 60-Day Program
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3">
              {(learningReady ? programHighlights : [
                { label: "Live sync", dayRange: "Connecting", mission: "Loading your mission map", challenge: "Preparing the next validated step" },
                { label: "Backend feed", dayRange: "Courses + Paths", mission: "Pulling catalog data", challenge: "Aligning your training timeline" },
                { label: "Program state", dayRange: "Progress-aware", mission: "Matching recommendations", challenge: "Unlocking the right next action" },
              ]).map((item) => (
                <div key={item.label} className="cyber-card rounded-[24px] p-4 transition duration-200">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-300/85">{item.label}</p>
                      <p className="mt-2 text-sm font-semibold text-white">{item.dayRange}</p>
                    </div>
                    <Target className="h-4 w-4 text-sky-200/90" />
                  </div>
                  <p className="mt-3 text-sm text-slate-300/85">
                    Start with <span className="text-white">{item.mission}</span>
                  </p>
                  <p className="mt-2 text-sm text-slate-400">Finish this phase by proving: {item.challenge}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LearnPage;
