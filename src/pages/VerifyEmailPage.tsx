import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "@/lib/api";
import { AuthUser, useAuth } from "@/context/AuthContext";

type VerifyOtpResponse = {
  status?: string;
  verified?: boolean;
  user?: AuthUser;
  accessToken?: string;
  refreshToken?: string;
  message?: string;
};

type VerifyState = {
  email?: string;
  codeSent?: boolean;
} | null;

const VerifyEmailPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isVerified, login, refreshAuth } = useAuth();
  const state = (location.state || null) as VerifyState;

  const [email, setEmail] = useState(
    String(state?.email || searchParams.get("email") || user?.email || "").trim().toLowerCase()
  );
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  // Already signed in and verified: go into the app.
  useEffect(() => {
    if (isAuthenticated && isVerified) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, isVerified, navigate]);

  useEffect(() => {
    if (user?.email) setEmail((current) => current || String(user.email).toLowerCase());
  }, [user?.email]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Email address is missing. Go back to sign in and try again.");
      return;
    }
    if (otp.trim().length !== 6) {
      setError("Please enter the 6-digit code from your email.");
      return;
    }
    try {
      setVerifying(true);
      setError(null);
      setMessage(null);
      const response = await api.post<VerifyOtpResponse>("/api/auth/verify-otp", {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });
      const data = response.data;
      if (data.user && data.accessToken) {
        login({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken || "",
          user: { ...data.user, emailVerified: true },
        });
      } else {
        await refreshAuth();
      }
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; error?: string } } };
      setError(
        axiosErr?.response?.data?.message ||
          axiosErr?.response?.data?.error ||
          "Verification failed. Check the code and try again."
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setError("Email address is missing. Go back to sign in and try again.");
      return;
    }
    try {
      setResending(true);
      setError(null);
      setMessage(null);
      const response = await api.post<{ message?: string; sent?: boolean; alreadyVerified?: boolean }>(
        "/api/auth/resend-otp",
        { email: email.trim().toLowerCase() }
      );
      setMessage(
        response.data?.message ||
          "A new verification code was sent. Check your inbox and spam folder."
      );
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; error?: string } } };
      setError(
        axiosErr?.response?.data?.message ||
          axiosErr?.response?.data?.error ||
          "Could not resend the code. Please wait and try again."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-[var(--theme-surface)] p-6">
        <h1 className="text-2xl font-bold text-[var(--theme-text)]">Verify your email</h1>
        <p className="mt-3 text-sm text-[var(--theme-text-muted)]">
          Enter the 6-digit code we sent to your email. You cannot use the app until the code
          is verified.
        </p>

        <form onSubmit={handleVerify} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="verify-email"
              className="mb-1.5 block text-sm font-medium text-[var(--theme-text)]"
            >
              Email address
            </label>
            <input
              id="verify-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={verifying}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--color-bg-secondary)] px-4 py-3 text-[var(--color-text-primary)] outline-none focus:ring-2 focus:ring-[#00d4ff]/50"
              autoComplete="email"
            />
          </div>

          <div>
            <label
              htmlFor="verify-otp"
              className="mb-1.5 block text-sm font-medium text-[var(--theme-text)]"
            >
              Verification code
            </label>
            <input
              id="verify-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              disabled={verifying}
              placeholder="000000"
              className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--color-bg-secondary)] px-4 py-3 text-center font-mono text-lg tracking-[0.5em] text-[var(--color-text-primary)] outline-none focus:ring-2 focus:ring-[#00d4ff]/50"
              autoFocus
            />
          </div>

          {message && (
            <div
              className="rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400"
              role="status"
            >
              {message}
            </div>
          )}

          {error && (
            <div
              className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
              role="alert"
              aria-live="assertive"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={verifying || otp.length !== 6 || !email.trim()}
            className="w-full rounded-lg px-8 py-3 text-base font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, #00d4ff, #7b2ff7)",
              color: "#0a0a0f",
            }}
          >
            {verifying ? "Verifying..." : "Verify Email"}
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || !email.trim()}
            className="w-full rounded-lg border border-[var(--theme-border)] bg-[var(--theme-overlay)] px-4 py-2.5 text-sm text-[var(--theme-text)] transition-colors hover:bg-[var(--theme-overlay-hover)] disabled:opacity-50"
          >
            {resending ? "Sending new code..." : "Resend code"}
          </button>
        </form>

        <Link
          to="/auth"
          className="mt-5 inline-flex text-sm text-cyan-400 underline underline-offset-2"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
