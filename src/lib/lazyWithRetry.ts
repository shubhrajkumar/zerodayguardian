import { ComponentType, lazy } from "react";
import {
  clearStaleBuildGuard,
  hadRecentStaleBuildReload,
  isChunkLoadError,
  reloadOnceForStaleBuild,
} from "./staleBuild";

/**
 * Lazy route import with one bounded retry and a one-time reload guard.
 *
 * Stale chunks (a tab from a previous deploy) make the dynamic import fail
 * with a TypeError reading 'default' or a "Failed to fetch dynamically
 * imported module" error. Retry once; if it still fails, reload the page once
 * using the sessionStorage guard so a genuinely broken build cannot loop.
 * The guard is cleared on every successful load.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      const module = await factory();
      clearStaleBuildGuard();
      return module;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error ?? "");
      if (!isChunkLoadError(message)) {
        throw error;
      }
      // Retry once.
      try {
        const module = await factory();
        clearStaleBuildGuard();
        return module;
      } catch (retryError) {
        if (!hadRecentStaleBuildReload()) {
          reloadOnceForStaleBuild();
        }
        throw retryError;
      }
    }
  });
}