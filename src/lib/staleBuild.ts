/**
 * Stale-build recovery.
 *
 * Every deploy gives the hashed chunks new names, so a tab that is still open
 * from the previous build asks for a chunk that no longer exists and the lazy
 * route import fails. That is not the visitor's fault and it is not worth a
 * scary error card: the correct response is to reload once and pick up the new
 * build. The guard stops a reload loop if the chunk is genuinely missing.
 */
const RELOAD_GUARD_KEY = "zgd:stale-build-reload";
const RELOAD_GUARD_MS = 60_000;

export const isChunkLoadError = (message: string) =>
  /failed to fetch dynamically imported module|importing a module script failed|chunkloaderror|loading chunk \d+ failed|unable to preload css|reading ['"]?default['"]?/i.test(
    String(message || "")
  );

export const reloadOnceForStaleBuild = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || "0");
    if (last && Date.now() - last < RELOAD_GUARD_MS) return false;
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
  } catch {
    // sessionStorage can be unavailable (private mode, blocked cookies). Reloading
    // once is still the right move; the boundary's manual state is the fallback.
  }
  window.location.reload();
  return true;
};

/**
 * True when this tab already reloaded for a stale build within the guard window,
 * which means the chunk is still missing after picking up the new build. Used by
 * the error boundary to say "the site was updated" instead of a generic fault.
 */
export const clearStaleBuildGuard = (): void => {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(RELOAD_GUARD_KEY);
  } catch {
    // ignore
  }
};

export const hadRecentStaleBuildReload = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_GUARD_KEY) || "0");
    return Boolean(last) && Date.now() - last < RELOAD_GUARD_MS;
  } catch {
    return false;
  }
};
