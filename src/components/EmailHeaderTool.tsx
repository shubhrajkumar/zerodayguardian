import { useState } from "react";
import { Loader2, Terminal } from "lucide-react";
import { apiFetch } from "@/lib/apiClient";

type Hop = { from: string | null; by: string | null; with: string | null; ip: string | null; timestamp: string | null };
type Flag = { code: string; severity: string; detail: string };
type HeaderResponse = {
  status: string;
  source: string;
  headerCount: number;
  from: string | null;
  to: string | null;
  subject: string | null;
  date: string | null;
  domains: {
    from: string | null;
    returnPath: string | null;
    replyTo: string | null;
    messageId: string | null;
    dkimSignature: string | null;
  };
  authentication: { spf: string | null; dkim: string | null; dmarc: string | null; resultsHeaders: number };
  hops: Hop[];
  hopCount: number;
  hopDelaysSeconds: (number | null)[];
  totalTransitSeconds: number | null;
  flags: Flag[];
  note: string;
};

const API_PATH = "/api/tools/email-headers";

const formatDelay = (seconds: number) => (seconds >= 0 ? `+${seconds}s` : `${seconds}s`);

const verdictClass = (value: string | null) => {
  if (!value) return "text-slate-500";
  if (value === "pass") return "text-emerald-400";
  if (value === "fail" || value === "softfail") return "text-rose-400";
  return "text-amber-400";
};

export default function EmailHeaderTool() {
  const [headers, setHeaders] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<HeaderResponse | null>(null);
  const [error, setError] = useState("");

  const analyse = async () => {
    const raw = headers.trim();
    if (!raw) return;
    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await apiFetch(API_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ headers: raw }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error ? `[!] ${body.error}` : "[!] Those headers could not be analysed.");
        return;
      }
      setData((await res.json()) as HeaderResponse);
    } catch {
      setError("[!] Those headers could not be analysed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="terminal-card overflow-hidden">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.5)]" />
        <div>
          <h2 className="text-sm font-bold text-slate-100">EMAIL HEADER ANALYSIS</h2>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
            // Paste the headers of a message you received. Nothing is fetched and nothing is sent anywhere.
          </p>
        </div>
      </div>

      <textarea
        value={headers}
        onChange={(event) => setHeaders(event.target.value)}
        rows={8}
        placeholder={"Paste the header block here, starting at the first Received: line and stopping at the blank line before the message body."}
        className="w-full rounded-lg border border-slate-800 bg-slate-950/60 p-3 font-mono text-xs text-slate-100 placeholder-slate-600 transition-all duration-200 focus:border-orange-500/50 focus:outline-none"
      />

      <button
        type="button"
        onClick={analyse}
        disabled={loading || !headers.trim()}
        className="mt-3 h-10 w-full rounded-lg bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-300 px-4 text-xs font-bold text-slate-950 transition hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100"
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            READING THE HEADERS...
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            ANALYSE HEADERS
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
                src/mail/headers.txt
              </span>
            </div>
            <div className="space-y-1 font-mono text-[11px] text-slate-400">
              <div>
                From: <span className="break-all text-slate-200">{data.from || "(missing)"}</span>
              </div>
              <div>
                To: <span className="break-all text-slate-200">{data.to || "(missing)"}</span>
              </div>
              <div>
                Subject: <span className="break-all text-slate-200">{data.subject || "(missing)"}</span>
              </div>
              <div>
                Date: <span className="text-slate-200">{data.date || "(missing)"}</span>
              </div>
              <div className="pt-2">
                hops: <span className="text-slate-200">{data.hopCount}</span> • total transit:{" "}
                <span className="text-slate-200">
                  {data.totalTransitSeconds === null ? "unknown" : `${data.totalTransitSeconds}s`}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
              WHAT THE RECEIVING SERVER RECORDED
            </span>
            <div className="mt-2 flex flex-wrap gap-4 font-mono text-[11px]">
              <span>
                spf: <span className={verdictClass(data.authentication.spf)}>{data.authentication.spf || "not stated"}</span>
              </span>
              <span>
                dkim: <span className={verdictClass(data.authentication.dkim)}>{data.authentication.dkim || "not stated"}</span>
              </span>
              <span>
                dmarc: <span className={verdictClass(data.authentication.dmarc)}>{data.authentication.dmarc || "not stated"}</span>
              </span>
            </div>
            {data.authentication.resultsHeaders === 0 ? (
              <p className="mt-2 font-mono text-[10px] text-slate-500">
                No Authentication-Results header was present, so there is no verdict to read.
              </p>
            ) : null}
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
              DOMAINS IN THIS MESSAGE
            </span>
            <div className="mt-2 space-y-1 font-mono text-[11px]">
              {Object.entries(data.domains).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">{key}</span>
                  <span className="break-all text-slate-300">{value || "(none)"}</span>
                </div>
              ))}
            </div>
          </div>

          {data.hops.length > 0 ? (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-500">
                HOPS, OLDEST FIRST
              </span>
              <div className="mt-2 space-y-1">
                {data.hops.map((hop, index) => (
                  <div key={`${hop.from}-${index}`} className="font-mono text-[11px] text-slate-400">
                    <span className="text-slate-500">{index + 1}.</span>{" "}
                    <span className="break-all text-slate-300">{hop.from || "?"}</span> →{" "}
                    <span className="break-all text-slate-300">{hop.by || "?"}</span>
                    {hop.ip ? <span className="ml-2 text-slate-500">[{hop.ip}]</span> : null}
                    <span className="ml-2 text-slate-500">
                      {hop.timestamp || "no timestamp"}
                      {data.hopDelaysSeconds[index - 1] !== undefined && data.hopDelaysSeconds[index - 1] !== null
                        ? ` (${formatDelay(data.hopDelaysSeconds[index - 1] as number)})`
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {data.flags.length > 0 ? (
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-amber-300/80">
                WORTH A LOOK
              </span>
              <div className="mt-2 space-y-2">
                {data.flags.map((entry) => (
                  <div key={entry.code} className="font-mono text-[11px] text-slate-300/90">
                    <span className={entry.severity === "warn" ? "text-amber-300" : "text-slate-400"}>
                      {entry.code}
                    </span>
                    <div className="mt-0.5 break-words text-slate-400">{entry.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <p className="font-mono text-[10px] text-slate-500">{data.note}</p>
        </div>
      ) : null}

      {!data && !error ? (
        <p className="mt-3 font-mono text-[10px] text-slate-600">
          {">"} These are facts read from the headers, not a verdict on who sent the message.
        </p>
      ) : null}
    </div>
  );
}
