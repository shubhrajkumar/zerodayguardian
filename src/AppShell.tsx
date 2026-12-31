/**
 * AppShell — Lazy-loaded application shell containing all context providers,
 * routing, helper components, and route configuration.
 *
 * Extracted from App.tsx to reduce the critical path JS bundle.
 * Loaded via React.lazy() after the initial paint.
 */
import { ComponentType, LazyExoticComponent, ReactNode, Suspense, useEffect, useRef, useState } from "react";
import { BrowserRouter, matchPath, Navigate, Route, Routes, useLocation } from "react-router-dom";
import PageTransition from "./components/PageTransition";
import ErrorBoundary from "./components/ErrorBoundary";
import SEOManager, { type JsonLdEntry } from "./components/SEOManager";
import Layout from "./components/Layout";
import RequireAuth from "./components/RequireAuth";
import WakeUpLoader from "./components/ui/WakeUpLoader";
import ServerWakeUpBanner from "./components/ui/ServerWakeUpBanner";
import { clearAnonymousClientState } from "./lib/apiClient";
import { UserProgressProvider, useUserProgress } from "./context/UserProgressContext";
import { ProgressSummaryProvider } from "./context/ProgressSummaryContext";
import { useAuth } from "./context/AuthContext";
import { useGamificationSystem } from "./lib/gamificationSystem";
import { LearningModeProvider } from "./context/LearningModeContext";
import { MissionSystemProvider } from "./context/MissionSystemApiContext";
import { AdaptiveMentorProvider } from "./context/AdaptiveMentorContext";
import { GamificationProvider } from "./context/GamificationContext";
import { OnboardingProvider, useOnboarding } from "./context/OnboardingContext";
import { ZdgProvider } from "./context/ZdgContext";
import { warmHighIntentRoutes } from "./lib/routeWarmup";
import { lazyWithRetry } from "./lib/lazyWithRetry";
import { useScrollReveal } from "./hooks/useScrollReveal";
import { useGrowthProfileSync } from "./hooks/useGrowthFeatures";
import { ToastContainer } from "./components/ui/toast";

// ── Deferred imports: loaded after initial paint ──
const LazyToasters = lazyWithRetry(() =>
  import("sonner").then((sonnerMod) => {
    const SonnerToaster = sonnerMod.Toaster;
    return {
      default: () => (
        <SonnerToaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: {
              background: "var(--theme-card)",
              color: "var(--theme-text)",
              border: "1px solid var(--theme-border)",
            },
          }}
        />
      ),
    };
  })
);
const LazyFirebaseStatusBadge = lazyWithRetry(() => import("./components/FirebaseStatusBadge"));
const RewardExperience = lazyWithRetry(() => import("./components/platform/RewardExperience"));
const RankUpCelebration = lazyWithRetry(() => import("./components/gamification/RankUpCelebration"));
const LazyOnboarding = lazyWithRetry(() => import("./components/onboarding/OnboardingCeremony"));

// ── Lazy-loaded page components ──
const IndexPage = lazyWithRetry(() => import("./pages/HomePage"));
const AuthPage = lazyWithRetry(() => import("./pages/AuthPage"));
const NotFoundPage = lazyWithRetry(() => import("./pages/NotFound"));
const ToolsPage = lazyWithRetry(() => import("./pages/ToolsPage"));
const ToolDetail = lazyWithRetry(() => import("./pages/ToolDetail"));
const LearnPage = lazyWithRetry(() => import("./pages/LearnPage"));
const CoursePage = lazyWithRetry(() => import("./pages/CoursePage"));
const ProgramPage = lazyWithRetry(() => import("./pages/ProgramPage"));
const ProgramLabPage = lazyWithRetry(() => import("./pages/ProgramLabPage"));
const ProgramDay1Page = lazyWithRetry(() => import("./pages/ProgramDay1Page"));
const ProgramDay2Page = lazyWithRetry(() => import("./pages/ProgramDay2Page"));
const BlogPage = lazyWithRetry(() => import("./pages/BlogPage"));
const BlogDetail = lazyWithRetry(() => import("./pages/BlogDetail"));
const ResourcesPage = lazyWithRetry(() => import("./pages/ResourcesPage"));
const CommunityPage = lazyWithRetry(() => import("./pages/CommunityPage"));
const MissionsPage = lazyWithRetry(() => import("./pages/MissionsPage"));
const LabPage = lazyWithRetry(() => import("./pages/LabPage"));
const AboutPage = lazyWithRetry(() => import("./pages/AboutPage"));
const DashboardPage = lazyWithRetry(() => import("./pages/DashboardPage"));
const OsintPage = lazyWithRetry(() => import("./pages/OsintPage"));
const OsintSharePage = lazyWithRetry(() => import("./pages/OsintSharePage"));
const VerifyEmailPage = lazyWithRetry(() => import("./pages/VerifyEmailPage"));
const SecuritySettingsPage = lazyWithRetry(() => import("./pages/SecuritySettingsPage"));
const AssistantPage = lazyWithRetry(() => import("./pages/AssistantPage"));
const PublicProfilePage = lazyWithRetry(() => import("./pages/PublicProfilePage"));
const PrivacyPage = lazyWithRetry(() => import("./pages/PrivacyPage"));
const TermsPage = lazyWithRetry(() => import("./pages/TermsPage"));
const ContactPage = lazyWithRetry(() => import("./pages/ContactPage"));
const ProfilePage = lazyWithRetry(() => import("./pages/ProfilePage"));
const DemoNmapLab = lazyWithRetry(() => import("./pages/Labs/DemoNmapLab"));
const DemoAssessmentPage = lazyWithRetry(() => import("./pages/Labs/DemoAssessmentPage"));
const ScanPage = lazyWithRetry(() => import("./pages/ScanPage"));

// ── Site config ──
const SITE_ORIGIN = String(import.meta.env.VITE_SITE_URL || __SITE_URL__ || "").replace(/\/+$/, "");
const SUPPORT_EMAIL = "ops@zerodayguardian.net";

// ── SEO Config ──
type RouteSeoConfig = {
  patterns: string[];
  title: string;
  description: string;
  keywords: string;
  buildJsonLd?: (canonical: string) => JsonLdEntry[];
};

const buildOrganizationJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ZeroDay Guardian",
  url: SITE_ORIGIN,
  logo: `${SITE_ORIGIN}/favicon.ico`,
  email: SUPPORT_EMAIL,
  description: "A cyber-AI SaaS for guided labs, missions, OSINT investigations, and adaptive security mentorship.",
});

const buildWebSiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "ZeroDay Guardian",
  url: SITE_ORIGIN,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_ORIGIN}/tools?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
});

const buildCourseJsonLd = (canonical: string) => ({
  "@context": "https://schema.org",
  "@type": "Course",
  name: "ZeroDay Guardian Cyber Learning Path",
  description: "Hands-on cyber missions, real labs, adaptive mentorship, and guided learning tracks inside ZeroDay Guardian.",
  provider: {
    "@type": "Organization",
    name: "ZeroDay Guardian",
    sameAs: SITE_ORIGIN,
  },
  url: canonical,
});

const routeSeoConfig: RouteSeoConfig[] = [
  {
    patterns: ["/"],
    title: "ZeroDay Guardian | Become a Cyber Security Professional Through Real Missions",
    description: "Written cyber security courses, a 60-day program with every day listed, and a free port check. Read all of it before you sign up.",
    keywords: "cybersecurity learning, ethical hacking, SOC analyst, OSINT investigator, cyber training program, hands-on labs",
    buildJsonLd: () => [buildOrganizationJsonLd(), buildWebSiteJsonLd()],
  },
  {
    patterns: ["/dashboard"],
    title: "Threat Dashboard | ZeroDay Guardian",
    description: "Track missions, streaks, badges, referrals, labs, and AI-guided progress from one elite cyber command dashboard.",
    keywords: "cyber dashboard, mission control, security streaks, cyber xp, cyber achievements",
  },
  {
    patterns: ["/learn", "/program", "/program/day/:day"],
    title: "Cyber Learning Paths | ZeroDay Guardian",
    description: "Structured cyber learning paths, guided programs, daily missions, and practical breach-ready training.",
    keywords: "cyber course, cybersecurity learning path, guided cyber training, ethical hacking program",
    buildJsonLd: (canonical) => [buildCourseJsonLd(canonical)],
  },
  {
    patterns: ["/labs", "/labs/demo-nmap"],
    title: "Interactive Cyber Labs | ZeroDay Guardian",
    description: "Explore hands-on cybersecurity labs including a free TCP port check against 23 common ports. No account needed.",
    keywords: "cyber labs, free port scan, tcp port check, cybersecurity labs, hands-on security",
  },
  {
    patterns: ["/demo/assessment", "/demo/roadmap", "/roadmap"],
    title: "The 60-Day Program | ZeroDay Guardian",
    description: "The 60-day ZeroDay Guardian program: every day's title and objective, Day 1 readable in full, and honest status for the days still being written.",
    keywords: "cybersecurity roadmap, 60-day plan, ethical hacking path, cyber learning journey",
  },
  {
    patterns: ["/tools", "/tools/:id"],
    title: "Cyber Tools Hub | ZeroDay Guardian",
    description: "Run production-grade cyber tools, verified scans, and investigation workflows inside one trusted tools hub.",
    keywords: "cybersecurity tools, OSINT tools, website scan, headers scan, web recon",
  },
  {
    patterns: ["/assistant"],
    title: "ZORVIX AI | ZeroDay Guardian",
    description: "ZORVIX AI delivers adaptive cyber guidance, Socratic hints, and pinned mobile-first assistance without clutter.",
    keywords: "AI cyber mentor, cybersecurity assistant, ZORVIX AI, Socratic cyber coach",
  },
  {
    patterns: ["/osint", "/osint/share/:shareId"],
    title: "OSINT Command Center | ZeroDay Guardian",
    description: "Investigate domains, IPs, usernames, and case evidence with a premium OSINT workflow and shareable reports.",
    keywords: "OSINT platform, threat intelligence, whois, dns lookup, cyber investigation",
  },
  {
    patterns: ["/blog", "/blog/:slug", "/resources", "/community"],
    title: "Intel Feed | ZeroDay Guardian",
    description: "Stay sharp with cyber intel, curated resources, live community loops, and field-ready security signals.",
    keywords: "cyber news, security resources, community intelligence, threat feed",
  },
  {
    patterns: ["/about"],
    title: "About ZeroDay Guardian",
    description: "Learn how ZeroDay Guardian helps security learners deploy elite labs, missions, and AI-guided cyber growth.",
    keywords: "about zero day guardian, cybersecurity platform, cyber ai company",
  },
  {
    patterns: ["/privacy", "/terms", "/contact"],
    title: "Trust Center | ZeroDay Guardian",
    description: "Review privacy, terms, support, and trust commitments for the ZeroDay Guardian cyber-AI platform.",
    keywords: "privacy policy, terms of service, contact support, cybersecurity saas trust",
  },
  {
    patterns: ["/auth", "/verify-email", "/security"],
    title: "Secure Access | ZeroDay Guardian",
    description: "Secure your ZeroDay Guardian workspace with hardened auth, verification, and account protection flows.",
    keywords: "cybersecurity auth, secure login, firebase auth, account security",
  },
  {
    patterns: ["/u/:handle"],
    title: "Cyber Portfolio | ZeroDay Guardian",
    description: "Review public cyber progress, badges, and achievement signals from a shareable ZeroDay Guardian profile.",
    keywords: "cyber portfolio, public profile, cybersecurity achievements, cyber resume",
  },
  {
    patterns: ["/profile"],
    title: "My Profile | ZeroDay Guardian",
    description: "View your XP, streak, badges, leaderboard rank, and recent activity.",
    keywords: "cyber profile, xp, streak, badges, leaderboard",
  },
  {
    patterns: ["/missions"],
    title: "Missions | ZeroDay Guardian",
    description: "Complete daily and weekly missions to earn XP, level up, and unlock achievement badges.",
    keywords: "cyber missions, daily missions, weekly missions, xp, achievements",
  },
];

// ── Helper: resolve site origin ──
const resolveSiteOrigin = () => {
  if (typeof window === "undefined") return SITE_ORIGIN;
  const runtimeOrigin = String(window.location.origin || "").replace(/\/+$/, "");
  return runtimeOrigin || SITE_ORIGIN;
};

const resolveSeo = (pathname: string) =>
  routeSeoConfig.find((entry) => entry.patterns.some((pattern) => Boolean(matchPath(pattern, pathname)))) || routeSeoConfig[0];

// ── Route SEO Component ──
// Cyber Rationale: Centralized SEO via SEOManager prevents duplicate/conflicting
// meta tags and ensures consistent OpenGraph rendering across all routes.
const RouteSeo = () => {
  const location = useLocation();
  const seo = resolveSeo(location.pathname);
  const canonicalPath = location.pathname === "/" ? "/" : location.pathname;
  const jsonLd = seo.buildJsonLd?.(
    `${resolveSiteOrigin()}${canonicalPath === "/" ? "" : canonicalPath}`,
  ) || [];

  return (
    <SEOManager
      title={seo.title}
      description={seo.description}
      path={canonicalPath}
      keywords={seo.keywords}
      jsonLd={jsonLd}
    />
  );
};

// ── Skeleton Fallback ──
const RouteFallback = () => (
  <div className="route-skeleton-shell container mx-auto px-4 py-8">
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="shell-command-chip">Deploying command layer</div>
      <div className="route-skeleton-panel space-y-5">
        <div className="skeleton-block h-8 w-40" />
        <div className="skeleton-block h-28 w-full rounded-[1.4rem]" />
        <div className="route-skeleton-grid">
          <div className="route-skeleton-card skeleton-block" />
          <div className="route-skeleton-card skeleton-block" />
          <div className="route-skeleton-card skeleton-block" />
        </div>
      </div>
    </div>
  </div>
);

// ── Utility Components ──
const GlobalScrollReveal = () => {
  const location = useLocation();
  useScrollReveal([location.pathname, location.search]);
  return null;
};

const ColdStartWatcher = () => {
  const [coldStart, setColdStart] = useState(false);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const retryRef = useRef<() => void>(() => {});

  useEffect(() => {
    const handleColdStart = () => {
      setColdStart(true);
      setRetryCountdown(3);
      retryRef.current = () => {};
    };

    const handleApiSuccess = () => {
      setColdStart(false);
    };

    window.addEventListener("api:coldstart", handleColdStart);
    window.addEventListener("api:success", handleApiSuccess);
    return () => {
      window.removeEventListener("api:coldstart", handleColdStart);
      window.removeEventListener("api:success", handleApiSuccess);
    };
  }, []);

  return (
    <WakeUpLoader
      visible={coldStart}
      message="Server is waking up, retrying..."
      subMessage="This may take 30 seconds on first load"
      retryCountdown={retryCountdown}
      onRetry={() => {
        retryRef.current?.();
        setColdStart(false);
      }}
    />
  );
};

/** Detect new users (0 XP, 0 missions) and trigger onboarding */
const OnboardingGate = () => {
  const { isAuthenticated, user } = useAuth();
  const { snapshot, loading } = useGamificationSystem(user?.id, user?.name || undefined);
  const { initiateCeremony, showCeremony } = useOnboarding();
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    // Wait for auth AND gamification data to finish loading before checking
    // This prevents false triggers for existing users whose data hasn't loaded yet
    if (loading || !isAuthenticated || !user || hasTriggeredRef.current) return;
    if (user.onboardingCompleted === true) return;
    
    // New user = 0 total XP and 0 completed days (data is loaded, not default)
    const isNewUser = snapshot.totalXp === 0 && snapshot.completedDays === 0 && snapshot.level <= 1;
    if (isNewUser) {
      hasTriggeredRef.current = true;
      // Small delay so everything renders first
      const timer = setTimeout(() => initiateCeremony(), 800);
      return () => clearTimeout(timer);
    }
  }, [loading, isAuthenticated, user, snapshot.totalXp, snapshot.completedDays, snapshot.level, initiateCeremony]);

  if (user?.onboardingCompleted === true) return null;
  return showCeremony ? <LazyOnboarding accountOnboardingCompleted={user?.onboardingCompleted} /> : null;
};

const GamificationTracker = () => {
  const location = useLocation();
  const { trackAction } = useUserProgress();
  const lastTrackedRef = useRef("");

  useEffect(() => {
    const routeKey = `${location.pathname}${location.search}`;
    if (lastTrackedRef.current === routeKey) return;
    lastTrackedRef.current = routeKey;
    trackAction({
      type: "page_view",
      tool: "navigation",
      query: routeKey,
      depth: 1,
      success: true,
      metadata: { path: location.pathname },
    }).catch(() => undefined);
  }, [location.pathname, location.search, trackAction]);

  return null;
};

const GrowthProfileSync = () => {
  useGrowthProfileSync();
  return null;
};

const RouteBoundary = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  return (
    <ErrorBoundary key={`${location.pathname}${location.search}`}>
      <div className="page-shell app-smooth-enter">{children}</div>
    </ErrorBoundary>
  );
};

// ── Route Definitions ──
type AppPageComponent = LazyExoticComponent<ComponentType<object>> | ComponentType<object>;
type AppRouteDefinition = {
  path: string;
  component: AppPageComponent;
  requiresAuth?: boolean;
};

// /roadmap published a second, contradicting syllabus for the same 60 days
// (three phases of twenty, with topic lists the program does not teach). The
// program page is the one that tells the truth, so /roadmap sends visitors
// there. The topics it used to show are kept in docs/roadmap-topics.md.
const RoadmapRedirect = () => <Navigate to="/program" replace />;

const appRoutes: AppRouteDefinition[] = [
  { path: "/", component: IndexPage },
  { path: "/tools", component: ToolsPage, requiresAuth: true },
  { path: "/tools/:id", component: ToolDetail, requiresAuth: true },
  { path: "/learn", component: LearnPage },
  { path: "/learn/:courseSlug", component: CoursePage },
  { path: "/program", component: ProgramPage },
  { path: "/program/day/1", component: ProgramDay1Page, requiresAuth: true },
  { path: "/program/day/2", component: ProgramDay2Page, requiresAuth: true },
  { path: "/program/day/:day", component: ProgramLabPage, requiresAuth: true },
  { path: "/roadmap", component: RoadmapRedirect },
  { path: "/blog", component: BlogPage },
  { path: "/blog/:slug", component: BlogDetail },
  { path: "/resources", component: ResourcesPage },
  { path: "/community", component: CommunityPage, requiresAuth: true },
  { path: "/missions", component: MissionsPage, requiresAuth: true },
  { path: "/assistant", component: AssistantPage, requiresAuth: true },
  { path: "/scan", component: ScanPage, requiresAuth: true },
  { path: "/labs", component: LabPage, requiresAuth: true },
  { path: "/labs/demo-nmap", component: DemoNmapLab },
  { path: "/demo/assessment", component: DemoAssessmentPage },
  { path: "/demo/roadmap", component: RoadmapRedirect },
  { path: "/osint", component: OsintPage, requiresAuth: true },
  { path: "/osint/share/:shareId", component: OsintSharePage, requiresAuth: true },
  { path: "/about", component: AboutPage },
  { path: "/privacy", component: PrivacyPage },
  { path: "/terms", component: TermsPage },
  { path: "/contact", component: ContactPage },
  { path: "/auth", component: AuthPage },
  { path: "/verify-email", component: VerifyEmailPage },
  { path: "/u/:handle", component: PublicProfilePage, requiresAuth: true },
  { path: "/security", component: SecuritySettingsPage, requiresAuth: true },
  { path: "/dashboard", component: DashboardPage, requiresAuth: true },
  { path: "/profile", component: ProfilePage, requiresAuth: true },
];

const LabRedirect = () => {
  const location = useLocation();
  return <Navigate to={{ pathname: "/labs", search: location.search, hash: location.hash }} replace />;
};

const renderRouteElement = (PageComponent: AppPageComponent, requiresAuth = false) => {
  const page = (
    <RouteBoundary>
      <PageComponent />
    </RouteBoundary>
  );
  return requiresAuth ? <RequireAuth>{page}</RequireAuth> : page;
};

// ── AppShell: the main app shell (lazy-loaded) ──
export default function AppShell() {
  const { authState, isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (authState === "loading" || isAuthenticated) return;
    clearAnonymousClientState();
  }, [authState, isAuthenticated]);

  useEffect(() => warmHighIntentRoutes(), []);

  return (
    <UserProgressProvider>
      <ProgressSummaryProvider>
      <MissionSystemProvider>
        <LearningModeProvider>
          <AdaptiveMentorProvider>
            <ZdgProvider>
            <GamificationProvider userId={user?.id} handle={user?.name}>
            <OnboardingProvider defaultCallSign={user?.callsign || user?.name || ""} accountOnboardingCompleted={user?.onboardingCompleted}>
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <RouteSeo />
              <GlobalScrollReveal />
              <GamificationTracker />
              <GrowthProfileSync />
              <Suspense fallback={null}><LazyFirebaseStatusBadge /></Suspense>
              <RewardExperience />
              <Suspense fallback={null}><RankUpCelebration /></Suspense>
              <ServerWakeUpBanner />
              <ColdStartWatcher />
              <Layout>
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    {appRoutes.map((route) => (
                      <Route
                        key={route.path}
                        path={route.path}
                        element={
                          <PageTransition>
                            {renderRouteElement(route.component, route.requiresAuth)}
                          </PageTransition>
                        }
                      />
                    ))}
                    <Route path="/lab" element={<LabRedirect />} />
                    <Route path="*" element={
                      <PageTransition>
                        {renderRouteElement(NotFoundPage)}
                      </PageTransition>
                    } />
                  </Routes>
                </Suspense>
              </Layout>

              <Suspense fallback={null}><LazyToasters /></Suspense>
              <ToastContainer />
              <OnboardingGate />
            </BrowserRouter>
            </OnboardingProvider>
            </GamificationProvider>
            </ZdgProvider>
          </AdaptiveMentorProvider>
        </LearningModeProvider>
      </MissionSystemProvider>
      </ProgressSummaryProvider>
    </UserProgressProvider>
  );
}
