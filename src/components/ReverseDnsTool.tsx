import { useState } from "react";
import { Loader2, Search, Terminal } from "lucide-react";
import { apiFetch } from "@/lib/apiClient";

type Hostname = { hostname: string; forwardMatches: boolean; forwardAddresses: string[] };
type ReverseResponse = {
  status: string;
  source: string;
  ip: string;
  family: number;
  reverseName: string;
  ptrStatus: number | null;
  hostnameCount: number;
  hostnames: Hostname[];
  forwardConfirmed: boolean;
  note?: string | null;
};

const API_PATH = "/api/tools/revdns";

export default function ReverseDnsTool() {
  const [ip, setIp] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ReverseResponse | null>(null);
  const [error, setError] = useState("");

  const lookup = async () => {
    const target = ip.trim();
    if (!target) return;
    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await apiFetch(`${API_PATH}?ip=${encodeURIComponent(target)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error ? `[!] ${body.error}` : "[!] The reverse lookup failed.");
        return;
      }
      setData((await res.json()) as ReverseResponse);
    } catch {
      setError("[!] The reverse lookup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="terminal-card overflow-hidden">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.5)]" />
        <div>
          <h2 className="text-sm font-bold text-slate-100">REVERSE DNS</h2>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
            // The name an address claims, and whether that name points back at it
          </p>
        </div>
      </div>

      <div className="relative mb-4">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-orange-400/70">
          [IP ADDRESS]
        </span>
        <input
          value={ip}
          onChange={(event) => setIp(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !loading) lookup();
          }}
          placeholder="ENTER IPv4 OR IPv6 (e.g., 8.8.8.8)"
          className="h-12 w-full rounded-lg border border-slate-800 bg-slate-950/60 py-2.5 pl-32 pr-4 font-mono text-sm text-slate-100 placeholder-slate-600 transition-all duration-200 focus:border-orange-500/50 focus:outline-none"
        />
      </div>

      <button
        type="button"
        onClick={lookup}
        disabled={loading || !ip.trim()}
        className="h-10 w-full rounded-lg bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-300 px-4 text-xs font-bold text-slate-950 transition hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            ASKING THE REVERSE ZONE...
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <Search className="h-4 w-4" />
            LOOK UP THE ADDRESS
          </span>
        )}
      </button>

      {error ? (
        <div className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/5 px-4 py-3">
          <p className="font-mono text-xs text-rose-300/90">{error}</p>
        </div>
      ) : null}

      {data ? (
        <div className="mt-4 space-y-4">
          <div className="rounded-lg border border-orange-500/20 bg-slate-950/80 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-orange-400" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-orange-400/80">
                src/rdns/{data.ip}.txt
              </span>
            </div>
            <div className="flex flex-wrap gap-3 font-mono text-[10px] text-slate-400">
              <span>
                address: <span className="text-slate-200">{data.ip}</span> (IPv{data.family})
              </span>
              <span>•</span>
              <span>
                reverse name: <span className="break-all text-slate-200">{data.reverseName}</span>
              </span>
              <span>•</span>
              <span>
                PTR records: <span className="text-slate-200">{data.hostnameCount}</span>
              </span>
            </div>
            {data.hostnameCount > 0 ? (
              <p
                className={`mt-3 inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                  data.forwardConfirmed
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                }`}
              >
                {data.forwardConfirmed ? "FORWARD CONFIRMED" : "NOT FORWARD CONFIRMED"}
              </p>
            ) : null}
            {data.note ? <p className="mt-3 font-mono text-[11px] text-slate-400">{data.note}</p> : null}
          </div>

          {data.hostnames.map((entry) => (
            <div key={entry.hostname} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="break-all text-slate-200">{entry.hostname}</span>
                <span className={entry.forwardMatches ? "text-emerald-400/80" : "text-amber-400/80"}>
                  {entry.forwardMatches ? "points back at this address" : "does not point back"}
                </span>
              </div>
              <div className="mt-1 space-y-0.5 font-mono text-[10px] text-slate-500">
                {entry.forwardAddresses.map((address) => (
                  <div key={address} className="break-all">
                    {address}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {!data && !error ? (
        <p className="mt-3 font-mono text-[10px] text-slate-600">
          {">"} A PTR record alone proves nothing: anyone who controls the reverse zone can claim any name. The
          forward check is what makes it evidence.
        </p>
      ) : null}
    </div>
  );
}
