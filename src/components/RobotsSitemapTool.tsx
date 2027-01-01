import { useState } from "react";
import { Loader2, Search, Terminal } from "lucide-react";
import { apiFetch } from "@/lib/apiClient";

type RobotsGroup = { userAgents: string[]; rules: { type: string; path: string }[]; crawlDelay: number | null };
type Robots = {
  present: boolean;
  url: string;
  bytes?: number;
  groupCount?: number;
  sitemapDirectives?: string[];
  disallowAll?: boolean;
  crawlDelay?: number | null;
  groups?: RobotsGroup[];
  httpStatus?: number | null;
};
type Sitemap = {
  url: string;
  present: boolean;
  bytes?: number;
  isIndex?: boolean;
  entryCount?: number;
  entries?: string[];
  truncated?: boolean;
  httpStatus?: number | null;
};
type RobotsResponse = {
  status: string;
  source: string;
  domain: string;
  robots: Robots;
  sitemaps: Sitemap[];
  sitemapCount: number;
  totalEntries: number;
};

const API_PATH = "/api/tools/robots";

export default function RobotsSitemapTool() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<RobotsResponse | null>(null);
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
        setError(body?.error ? `[!] ${body.error}` : "[!] The robots.txt lookup failed.");
        return;
      }
      setData((await res.json()) as RobotsResponse);
    } catch {
      setError("[!] The robots.txt lookup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="terminal-card overflow-hidden">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.5)]" />
        <div>
          <h2 className="text-sm font-bold text-slate-100">ROBOTS.TXT AND SITEMAP</h2>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
            // What a site tells crawlers, and which pages it lists publicly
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
            FETCHING FILES...
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <Search className="h-4 w-4" />
            READ ROBOTS AND SITEMAP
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
                src/robots/{data.domain}.txt
              </span>
            </div>
            {data.robots.present ? (
              <div className="flex flex-wrap gap-3 font-mono text-[10px] text-slate-400">
                <span>
                  rules groups: <span className="text-slate-200">{data.robots.groupCount ?? 0}</span>
                </span>
                <span>•</span>
                <span>
                  bytes: <span className="text-slate-200">{data.robots.bytes ?? 0}</span>
                </span>
                <span>•</span>
                <span>
                  sitemap lines: <span className="text-slate-200">{data.robots.sitemapDirectives?.length ?? 0}</span>
                </span>
                {data.robots.crawlDelay !== null && data.robots.crawlDelay !== undefined ? (
                  <>
                    <span>•</span>
                    <span>
                      crawl delay: <span className="text-slate-200">{data.robots.crawlDelay}s</span>
                    </span>
                  </>
                ) : null}
              </div>
            ) : (
              <p className="font-mono text-xs text-slate-300">
                No robots.txt at {data.robots.url}
                {data.robots.httpStatus ? ` (HTTP ${data.robots.httpStatus})` : ""}. The file is absent, which is
                different from an empty file: crawlers treat every page as allowed.
              </p>
            )}
            {data.robots.disallowAll ? (
              <p className="mt-3 rounded border border-amber-500/20 bg-amber-500/5 px-3 py-2 font-mono text-[11px] text-amber-300/90">
                This file disallows everything for the wildcard user-agent: Disallow: /
              </p>
            ) : null}
          </div>

          {(data.robots.groups || []).length > 0 ? (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
                RULES BY USER-AGENT
              </span>
              <div className="mt-2 space-y-2">
                {(data.robots.groups || []).slice(0, 10).map((group, index) => (
                  <div key={`${group.userAgents.join(",")}-${index}`} className="font-mono text-[11px]">
                    <span className="text-orange-300/80">{group.userAgents.join(", ")}</span>
                    <div className="mt-1 space-y-0.5">
                      {group.rules.slice(0, 8).map((rule, ruleIndex) => (
                        <div key={`${rule.type}-${rule.path}-${ruleIndex}`} className="text-slate-400">
                          {rule.type}: <span className="break-all text-slate-300">{rule.path || "(empty)"}</span>
                        </div>
                      ))}
                      {group.rules.length > 8 ? (
                        <div className="text-slate-600">+{group.rules.length - 8} more rules</div>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
              SITEMAPS ({data.sitemapCount} readable, {data.totalEntries} entries)
            </span>
            <div className="mt-2 space-y-3">
              {data.sitemaps.map((sitemap) => (
                <div key={sitemap.url} className="font-mono text-[11px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={sitemap.present ? "text-emerald-400/80" : "text-rose-400/80"}>
                      {sitemap.present ? "OK" : `HTTP ${sitemap.httpStatus ?? "?"}`}
                    </span>
                    <span className="break-all text-slate-300">{sitemap.url}</span>
                    {sitemap.present ? (
                      <span className="text-slate-500">
                        {sitemap.isIndex ? "sitemap index" : `${sitemap.entryCount ?? 0} URLs`}
                      </span>
                    ) : null}
                  </div>
                  {(sitemap.entries || []).length > 0 ? (
                    <div className="mt-1 space-y-0.5 pl-3">
                      {(sitemap.entries || []).slice(0, 10).map((entry) => (
                        <div key={entry} className="break-all text-slate-500">
                          {entry}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {!data && !error ? (
        <p className="mt-3 font-mono text-[10px] text-slate-600">
          {">"} Fetched from the site itself. A missing file is reported as missing, never as empty.
        </p>
      ) : null}
    </div>
  );
}
