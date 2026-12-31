import { Component, ReactNode } from "react";
import { logFrontendErrorToFirestore } from "@/lib/firestoreGrowth";
import { logger } from "@/lib/logger";
import { hadRecentStaleBuildReload, isChunkLoadError, reloadOnceForStaleBuild } from "@/lib/staleBuild";

const SUPPORT_EMAIL = "ops@zerodayguardian.net";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
  message: string;
  staleBuild: boolean;
  reference: string;
};

const shortReference = (message: string) => {
  let hash = 0;
  for (let index = 0; index < message.length; index += 1) {
    hash = (hash * 31 + message.charCodeAt(index)) % 0xfffffff;
  }
  return hash.toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
};

export default class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: "",
    staleBuild: false,
    reference: "",
  };

  static getDerivedStateFromError(error: Error): State {
    const message = error?.message || "Unexpected runtime error";
    return {
      hasError: true,
      message,
      staleBuild: isChunkLoadError(message),
      reference: shortReference(message),
    };
  }

  override componentDidCatch(error: Error, info: { componentStack: string }) {
    logger.error("React tree crashed", "ErrorBoundary", {
      message: error.message,
      stack: error.stack,
      componentStack: info.componentStack,
    });
    // Fire-and-forget: log to Firestore without blocking render.
    // If Firestore is down or CSP-blocked, the .catch prevents a crash loop.
    logFrontendErrorToFirestore({
      source: "ErrorBoundary",
      message: error.message,
      stack: error.stack,
      metadata: { componentStack: info.componentStack },
    }).catch(() => undefined);

    // A stale chunk means the tab is running an old build. Reload once so the
    // visitor lands on the current one; if that already happened, the render
    // below explains it instead of looping.
    if (this.state.staleBuild) {
      reloadOnceForStaleBuild();
    } else if (hadRecentStaleBuildReload()) {
      // We reloaded moments ago for a chunk failure and the route still fails:
      // the build the tab asked for is gone, so say that plainly.
      this.setState({ staleBuild: true });
    }
  }

  private readonly handleReload = () => {
    window.location.reload();
  };

  override render() {
    if (!this.state.hasError) return this.props.children;

    const { staleBuild, reference } = this.state;
    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      `ZeroDay Guardian page error (reference ${reference})`
    )}&body=${encodeURIComponent(`Reference: ${reference}\nPage: ${typeof window !== "undefined" ? window.location.href : ""}\n`)}`;

    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-16">
        <div
          className="max-w-xl rounded-[28px] border p-8"
          style={{
            background: "var(--theme-surface)",
            borderColor: "rgba(244, 63, 94, 0.35)",
            color: "var(--theme-text)",
            boxShadow: "0 24px 80px rgba(0, 0, 0, 0.18)",
          }}
        >
          <p
            className="terminal-font text-[11px] uppercase tracking-[0.24em]"
            style={{ color: "var(--theme-text-muted)" }}
          >
            {staleBuild ? "Update available" : "Page could not load"}
          </p>
          <h1 className="mt-3 text-3xl font-semibold" style={{ color: "var(--theme-text)" }}>
            {staleBuild ? "The site was updated" : "Something went wrong"}
          </h1>
          <p className="mt-3 text-sm leading-6" style={{ color: "var(--theme-text-muted)" }}>
            {staleBuild
              ? "A newer version of ZeroDay Guardian is live. Reload to pick it up; anything saved on the server is still there."
              : "This part of the page could not load. Reloading usually fixes it, and anything saved on the server is still there."}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold transition"
              style={{ background: "#10b981", color: "#04120c" }}
            >
              Reload the page
            </button>
            <a
              href={mailto}
              className="rounded-xl border px-5 py-2.5 text-sm font-semibold transition"
              style={{ borderColor: "var(--theme-border)", color: "var(--theme-text)" }}
            >
              Tell us about it
            </a>
          </div>

          <p className="mt-4 text-xs" style={{ color: "var(--theme-text-dim)" }}>
            Reference {reference} if you contact us.
          </p>
        </div>
      </div>
    );
  }
}
