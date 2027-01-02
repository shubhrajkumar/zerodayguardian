import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { clearAuthState } from "@/lib/apiClient";
import api from "@/lib/api";
import { firebaseAuth, initFirebase } from "@/lib/firebase";

type AuthState = "loading" | "authenticated" | "unauthenticated";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified?: boolean;
  isVerified?: boolean;
  onboardingCompleted?: boolean;
  callsign?: string;
};

type AuthContextValue = {
  authState: AuthState;
  loading: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  isVerified: boolean;
  user: AuthUser | null;
  login: (payload: { accessToken: string; refreshToken: string; user: AuthUser }) => void;
  refreshAuth: () => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// ── Refresh backoff state ──
let lastRefreshAttempt = 0;
let refreshCooldownMs = 0;
const REFRESH_COOLDOWN_BASE = 2000;
const REFRESH_COOLDOWN_MAX = 60000;
// Shared across the app so concurrent triggers cost one probe, not N.
let refreshInFlight: Promise<boolean> | null = null;

/**
 * Probe the current session. Uses /api/auth/status, which answers 200 with
 * `authenticated: false` for anonymous visitors, rather than /api/auth/me which
 * answers 401 for the same case. Every 401 used to trigger the axios
 * interceptor's refresh-and-retry cascade, so one anonymous page load became
 * several session-bucket requests plus a spurious redirect to /auth.
 */
const fetchSession = async (): Promise<AuthUser | null> => {
  try {
    const response = await api.get<{
      authenticated?: boolean;
      user?: AuthUser | null;
      verificationRequired?: boolean;
      email?: string;
    }>("/api/auth/status", {
      timeout: 8000,
    });
    if (response.data?.verificationRequired) {
      const email = String(response.data.email || "").trim().toLowerCase();
      // Do not redirect when already on the rescue page, or when the URL already
      // carries the same email, so a repeat probe cannot loop or reload.
      const alreadyOnVerifyPage = window.location.pathname === "/verify-email";
      const currentEmail = new URLSearchParams(window.location.search).get("email");
      const sameEmailPresent = Boolean(email) && currentEmail === email;
      if (alreadyOnVerifyPage || sameEmailPresent) {
        return null;
      }
      const target = email
        ? `/verify-email?email=${encodeURIComponent(email)}`
        : "/verify-email";
      // An unverified session is still a session: route to verification instead
      // of rendering an anonymous shell.
      window.location.replace(target);
      return null;
    }
    if (response.data?.authenticated && response.data.user) {
      const u = response.data.user;
      return {
        id: String(u.id || ""),
        name: String(u.name || "Guardian"),
        email: String(u.email || ""),
        role: String(u.role || "user"),
        emailVerified: Boolean(u.emailVerified || u.isVerified),
        onboardingCompleted: Boolean(u.onboardingCompleted),
        callsign: String(u.callsign || ""),
      };
    }
    return null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const initAuthRef = useRef(false);

  const syncAuthState = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser);
    if (!nextUser) {
      clearAuthState();
    }
    setAuthState(nextUser ? "authenticated" : "unauthenticated");
    return Boolean(nextUser);
  }, []);

  const login = useCallback((payload: { accessToken: string; refreshToken: string; user: AuthUser }) => {
    // The backend sets the httpOnly session cookies on login — the tokens in the
    // response body are never persisted to localStorage.
    setUser(payload.user);
    setAuthState("authenticated");
  }, []);

  const refreshAuth = useCallback(async (): Promise<boolean> => {
    // Reuse an in-flight probe so simultaneous callers share one round trip.
    if (refreshInFlight) return refreshInFlight;

    // Backoff: skip if we recently failed (exponential cooldown)
    const now = Date.now();
    if (now - lastRefreshAttempt < refreshCooldownMs) {
      return false;
    }
    lastRefreshAttempt = now;

    refreshInFlight = (async () => {
      try {
        // 1. Single source of truth: the httpOnly cookie session
        const session = await fetchSession();
        if (session) {
          refreshCooldownMs = 0;
          return syncAuthState(session);
        }

        // 2. Silent cookie-based refresh, then re-check
        let refreshed: AuthUser | null = null;
        try {
          await api.post<{ status?: string }>("/api/auth/refresh", {}, { timeout: 10000 });
          refreshed = await fetchSession();
        } catch {
          // refresh request failed — fall through to the cooldown below
        }
        if (refreshed) {
          refreshCooldownMs = 0;
          return syncAuthState(refreshed);
        }

        // 3. No session established — back off so repeat probes cannot stack.
        //    This previously only advanced on a thrown /refresh, so an anonymous
        //    visitor whose /refresh returned a clean error could re-probe forever.
        refreshCooldownMs = Math.min(
          refreshCooldownMs ? refreshCooldownMs * 2 : REFRESH_COOLDOWN_BASE,
          REFRESH_COOLDOWN_MAX,
        );
        return syncAuthState(null);
      } finally {
        refreshInFlight = null;
      }
    })();

    return refreshInFlight;
  }, [syncAuthState]);

  useEffect(() => {
    let cancelled = false;
    let unsub: (() => void) | null = null;

    (async () => {
      await initFirebase();

      if (cancelled) return;

      // The backend cookie is the source of truth, so probe it immediately on
      // every load, with or without Firebase. Gating this probe on Firebase's
      // onAuthStateChanged left protected pages spinning for ever whenever that
      // listener was slow or blocked (an extension, a slow network, a failed
      // SDK load): the app sat in "loading" and ProtectedRoute could never
      // decide between the page and the sign-in redirect. The probe has its own
      // 8-second timeout and always settles, so the guard is deterministic.
      if (!initAuthRef.current) {
        initAuthRef.current = true;
        refreshAuth().catch(() => { /* silent fail */ });
      }

      if (!firebaseAuth) return;

      // Dynamic import of firebase/auth — keeps Firebase out of the main bundle
      const { onAuthStateChanged } = await import("firebase/auth");

      // Firebase reflects Google sign-in/sign-out; the probe above has already
      // decided what the visitor sees, and this only refreshes it afterwards.
      unsub = onAuthStateChanged(firebaseAuth, () => {
        refreshAuth().catch(() => { /* silent fail */ });
      });
    })();

    // Cleanup on unmount — properly unsubscribes from Firebase auth listener
    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    // Dynamic import of firebase/auth for signOut — keeps Firebase out of main bundle
    await initFirebase();
    if (firebaseAuth?.currentUser) {
      try {
        const { signOut } = await import("firebase/auth");
        await signOut(firebaseAuth);
      } catch {
        // Ignore Firebase logout failures
      }
    }
    try {
      await api.post("/api/auth/logout", {}, { timeout: 8000 });
    } catch {
      // Backend may reject with 403 CSRF if session expired — proceed with local cleanup
    }
    syncAuthState(null);
  }, [syncAuthState]);

  const value = useMemo<AuthContextValue>(
    () => ({
      authState,
      loading: authState === "loading",
      isLoading: authState === "loading",
      isAuthenticated: authState === "authenticated",
      isVerified: Boolean(user && (user.emailVerified === true || user.isVerified === true)),
      user,
      login,
      refreshAuth,
      logout,
    }),
    [authState, login, logout, refreshAuth, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
