import { useState } from "react";
import { Loader2, Search, ShieldCheck } from "lucide-react";

export default function PasswordCheckTool() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [error, setError] = useState("");

  const check = async () => {
    if (!password) return;

    setLoading(true);
    setError("");
    setCount(null);

    try {
      const data = new TextEncoder().encode(password);
      const hashBuffer = await crypto.subtle.digest("SHA-1", data);
      const hash = Array.from(new Uint8Array(hashBuffer))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();

      const prefix = hash.slice(0, 5);
      const suffix = hash.slice(5);

      const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
        headers: { "add-padding": "true" },
      });
      if (!response.ok) {
        setError("[!] ERROR: Breach service unavailable.");
        return;
      }

      const text = await response.text();
      let found = 0;
      for (const line of text.split(/\r?\n/)) {
        const [hashSuffix, countText] = line.trim().split(":");
        if (hashSuffix?.toUpperCase() === suffix) {
          found = Number(countText) || 0;
          break;
        }
      }
      setCount(found);
    } catch {
      setError("[!] ERROR: Breach service unavailable.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !loading) check();
  };

  return (
    <div className="terminal-card overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shadow-[0_0_6px_rgba(244,63,94,0.5)]" />
          <div>
            <h2 className="text-sm font-bold text-slate-100">PASSWORD CHECK</h2>
            <p className="font-mono text-[10px] text-slate-500 mt-0.5">// Check a password against known breaches</p>
          </div>
        </div>
      </div>

      <p className="mb-4 font-mono text-[10px] text-slate-400 leading-relaxed">
        Only the first five characters of the password's hash leave your browser. The password itself never does.
      </p>

      <div className="relative mb-4">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="ENTER PASSWORD"
          className="h-12 w-full rounded-lg border border-slate-800 bg-slate-950/60 py-2.5 px-4 font-mono text-sm text-slate-100 placeholder-slate-600 transition-all duration-200 focus:border-rose-500/50 focus:shadow-[0_0_12px_rgba(244,63,94,0.08)] focus:outline-none"
          autoComplete="off"
        />
      </div>

      <button
        type="button"
        onClick={check}
        disabled={loading || !password}
        className="h-10 w-full rounded-lg bg-gradient-to-r from-rose-400 via-pink-400 to-fuchsia-300 px-4 text-xs font-bold text-slate-950 shadow-[0_8px_24px_rgba(244,63,94,0.2)] transition hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            CHECKING...
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <Search className="h-4 w-4" />
            CHECK PASSWORD
          </span>
        )}
      </button>

      {error ? (
        <div className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/5 px-4 py-3">
          <p className="font-mono text-xs text-rose-300/90">{error}</p>
        </div>
      ) : null}

      {count !== null ? (
        <div className="mt-4 rounded-lg border border-emerald-500/20 bg-slate-950/80 p-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="font-mono text-xs text-emerald-200/90">
              {count === 0
                ? "Not found in known breaches."
                : `Found ${count} time${count === 1 ? "" : "s"} in known breaches.`}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
