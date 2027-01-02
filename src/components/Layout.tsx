import { ReactNode, Suspense, lazy, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Swords } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AssistantCommandPalette from "@/components/AssistantCommandPalette";
import CookieConsent from "@/components/CookieConsent";
import { useAuth } from "@/context/AuthContext";

/**
 * The ZORVIX launcher. It is a small round button, not a wide pill, because a
 * launcher that covers the control you are about to press is worse than no
 * launcher. The label appears to its left on hover or focus, moving with
 * transform and opacity only, and the button never renders on /assistant,
 * where the assistant already fills the page.
 */
function ZorvixLauncher() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();
  // The assistant page is the assistant: a launcher there covers the composer it points at.
  if (pathname === "/assistant" || pathname.startsWith("/assistant/")) return null;
  return (
    <div className="zorvix-launcher fixed bottom-5 right-4 z-[1400] sm:bottom-6 sm:right-6">
      <button
        type="button"
        onClick={() => navigate("/assistant")}
        className="group relative inline-flex h-12 w-12 items-center justify-center rounded-full border border-cyan-500/30 bg-gradient-to-br from-slate-900/90 to-slate-800/90 shadow-lg shadow-cyan-500/10 backdrop-blur-xl transition-transform duration-200 hover:scale-105 active:scale-95 hologram-card"
        aria-label="Open ZORVIX AI Cyber Mentor"
      >
        {/* Signal pulse rings */}
        <span className="pointer-events-none absolute -inset-1 animate-ping-slow rounded-full border border-cyan-400/20 opacity-75" />
        <span className="pointer-events-none absolute -inset-2 animate-ping-slower rounded-full border border-emerald-400/10 opacity-40" />

        <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/30 bg-gradient-to-br from-cyan-500/15 to-emerald-500/10 text-cyan-400">
          <Swords className="h-4 w-4" />
        </span>

        <span className="pointer-events-none absolute right-full mr-3 hidden translate-x-2 whitespace-nowrap rounded-lg border border-cyan-500/25 bg-slate-900/95 px-3 py-1.5 text-xs text-slate-200 opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 sm:block">
          <strong className="font-semibold">ZORVIX AI</strong>
          <span className="ml-2 text-cyan-300/80">{isAuthenticated ? "Open the assistant" : "Sign in to chat"}</span>
        </span>
      </button>
    </div>
  );
}

const InteractiveScene = lazy(() => import("@/components/InteractiveScene"));
const AnimatedCyberBackground = lazy(() => import("@/components/AnimatedCyberBackground"));

interface LayoutProps {
  children: ReactNode;
}

const shouldRenderAmbientVisuals = () => {
  if (typeof window === "undefined") return false;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const compactViewport = window.matchMedia("(max-width: 1023px)").matches;
  return !prefersReducedMotion && !compactViewport;
};

const Layout = ({ children }: LayoutProps) => {
  const { pathname } = useLocation();
  const [showAmbientVisuals, setShowAmbientVisuals] = useState(false);
  // The assistant page is the assistant: the launcher has nothing to open there.
  const showLauncher = !pathname.startsWith("/assistant");

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const compactViewportQuery = window.matchMedia("(max-width: 1023px)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncAmbientState = () => setShowAmbientVisuals(shouldRenderAmbientVisuals());

    syncAmbientState();
    compactViewportQuery.addEventListener("change", syncAmbientState);
    reducedMotionQuery.addEventListener("change", syncAmbientState);

    return () => {
      compactViewportQuery.removeEventListener("change", syncAmbientState);
      reducedMotionQuery.removeEventListener("change", syncAmbientState);
    };
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden" style={{ backgroundColor: "var(--theme-bg)" }}>
      {/* Cyber scanline overlay */}
      <div className="cyber-scanline-overlay" />
      {/* Ambient background layers */}
      <div className="pointer-events-none absolute inset-0 bg-tactical-radial" />
      {showAmbientVisuals ? (
        <div className="cyber-ambient pointer-events-none absolute inset-0 overflow-hidden">
          <Suspense fallback={null}>
            <AnimatedCyberBackground />
            <InteractiveScene />
          </Suspense>
        </div>
      ) : null}

      {/* Accessibility skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-xl focus:bg-gradient-to-r focus:from-cyan-500 focus:to-emerald-500 focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-[#050508] focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      <Navbar />

      <main
        id="main-content"
        className={`relative z-10 min-w-0 flex-1 pt-16 ${showLauncher ? "pb-20" : ""}`}
        role="main"
        tabIndex={-1}
      >
        {children}
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

      {/* Cookie consent sits in normal document flow at the page bottom, so it can never cover content at any scroll position. */}
      <CookieConsent />

      <AssistantCommandPalette />
      {showLauncher ? <ZorvixLauncher /> : null}
    </div>
  );
};

export default Layout;
