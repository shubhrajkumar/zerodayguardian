import { useState } from "react";
import { Loader2, Search, Terminal } from "lucide-react";
import { apiFetch } from "@/lib/apiClient";

type Certificate = {
  id: number;
  commonName: string | null;
  names: string[];
  issuer: string | null;
  notBefore: string | null;
  notAfter: string | null;
  expired: boolean | null;
  serialNumber: string | null;
};

type CertResponse = {
  status: string;
  source: string;
  domain: string;
  certificateCount: number;
  certificates: Certificate[];
  truncated: boolean;
  subdomainCount: number;
  subdomains: string[];
  issuers: { issuer: string; count: number }[];
  newestNotBefore: string | null;
  oldestNotBefore: string | null;
  note?: string;
};

const API_PATH = "/api/tools/certtransparency";

const formatDate = (value: string | null) => {
  if (!value) return "unknown";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "unknown" : date.toISOString().slice(0, 10);
};

export default function CertTransparencyTool() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CertResponse | null>(null);
  const [error, setError] = useState("");

  const lookup = async () => {
    const target = domain.trim();
    if (!target) return;
    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await apiFetch(`${API_PATH}?domain=${encodeURIComponent(target)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error ? `[!] ${body.error}` : "[!] The certificate lookup failed.");
        return;
      }
      setData((await res.json()) as CertResponse);
    } catch {
      setError("[!] The certificate lookup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="terminal-card overflow-hidden">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.5)]" />
        <div>
          <h2 className="text-sm font-bold text-slate-100">CERTIFICATE TRANSPARENCY</h2>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
            // Every certificate logged for a domain, from the public CT logs via crt.sh
          </p>
        </div>
      </div>

      <div className="relative mb-4">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-orange-400/70">
          [DOMAIN]
        </span>
        <input
          value={domain}
          onChange={(event) => setDomain(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !loading) lookup();
          }}
          placeholder="ENTER DOMAIN (e.g., example.com)"
          className="h-12 w-full rounded-lg border border-slate-800 bg-slate-950/60 py-2.5 pl-24 pr-4 font-mono text-sm text-slate-100 placeholder-slate-600 transition-all duration-200 focus:border-orange-500/50 focus:outline-none"
        />
      </div>

      <button
        type="button"
        onClick={lookup}
        disabled={loading || !domain.trim()}
        className="h-10 w-full rounded-lg bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-300 px-4 text-xs font-bold text-slate-950 transition hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            READING THE LOGS...
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <Search className="h-4 w-4" />
            LOOK UP CERTIFICATES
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
                src/ct/{data.domain}.json
              </span>
            </div>
            <div className="flex flex-wrap gap-3 font-mono text-[10px] text-slate-400">
              <span>
                certificates: <span className="text-slate-200">{data.certificateCount}</span>
              </span>
              <span>•</span>
              <span>
                subdomains seen: <span className="text-slate-200">{data.subdomainCount}</span>
              </span>
              <span>•</span>
              <span>
                newest: <span className="text-slate-200">{formatDate(data.newestNotBefore)}</span>
              </span>
              <span>•</span>
              <span>
                oldest: <span className="text-slate-200">{formatDate(data.oldestNotBefore)}</span>
              </span>
            </div>
            {data.note ? (
              <p className="mt-3 font-mono text-[11px] text-amber-300/80">{data.note}</p>
            ) : null}
            {data.truncated ? (
              <p className="mt-2 font-mono text-[10px] text-slate-500">
                Showing the 100 most recent certificates. The counts above cover all of them.
              </p>
            ) : null}
          </div>

          {data.subdomains.length > 0 ? (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
                NAMES SEEN IN CERTIFICATES
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {data.subdomains.map((name) => (
                  <span
                    key={name}
                    className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {data.issuers.length > 0 ? (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
                ISSUERS
              </span>
              <div className="mt-2 space-y-1">
                {data.issuers.slice(0, 6).map((entry) => (
                  <div key={entry.issuer} className="flex items-start justify-between gap-3 font-mono text-[11px]">
                    <span className="break-all text-slate-300/90">{entry.issuer}</span>
                    <span className="shrink-0 text-slate-500">{entry.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {data.certificates.length > 0 ? (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
                CERTIFICATES, NEWEST FIRST
              </span>
              <div className="mt-2 space-y-1">
                {data.certificates.slice(0, 25).map((cert) => (
                  <div key={cert.id} className="grid grid-cols-[1fr_auto] gap-2 rounded px-2 py-1 font-mono text-[11px] hover:bg-orange-500/5">
                    <div className="min-w-0">
                      <span className="break-all text-slate-200">{cert.commonName || cert.names[0] || "unnamed"}</span>
                      <span className="ml-2 break-all text-slate-500">{cert.issuer}</span>
                    </div>
                    <span className={cert.expired ? "text-rose-400/80" : "text-emerald-400/80"}>
                      {formatDate(cert.notBefore)} → {formatDate(cert.notAfter)}
                      {cert.expired ? " expired" : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {!data && !error ? (
        <p className="mt-3 font-mono text-[10px] text-slate-600">
          {">"} Certificate Transparency logs are public. A lookup can take up to about thirty seconds.
        </p>
      ) : null}
    </div>
  );
}
