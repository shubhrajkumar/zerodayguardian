import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useProgressSummary } from "@/context/ProgressSummaryContext";
import api from "@/lib/api";

export default function ProgramDay2Page() {
  const navigate = useNavigate();
  const { summary, refresh } = useProgressSummary();

  const day2Tasks = summary?.day2 || [];
  const dnsTask = day2Tasks.find((t) => t.taskId === "day2-dns-records");
  const whoisTask = day2Tasks.find((t) => t.taskId === "day2-whois-footprint");
  const mapTask = day2Tasks.find((t) => t.taskId === "day2-footprint-map");

  // DNS records
  const [dnsTarget, setDnsTarget] = useState("example.com");
  const [dnsNs, setDnsNs] = useState("");
  const [dnsError, setDnsError] = useState("");
  const [dnsSubmitting, setDnsSubmitting] = useState(false);

  // WHOIS
  const [whoisTarget, setWhoisTarget] = useState("example.com");
  const [whoisNs, setWhoisNs] = useState("");
  const [whoisSoa, setWhoisSoa] = useState("");
  const [whoisMx, setWhoisMx] = useState("yes");
  const [whoisError, setWhoisError] = useState("");
  const [whoisSubmitting, setWhoisSubmitting] = useState(false);

  // Footprint map
  const [mapDescription, setMapDescription] = useState("");
  const [mapError, setMapError] = useState("");
  const [mapSubmitting, setMapSubmitting] = useState(false);

  const submitDns = async () => {
    setDnsSubmitting(true);
    setDnsError("");
    try {
      await api.post("/api/progress/tasks/day2-dns-records/complete", {
        target: dnsTarget,
        nameServers: dnsNs,
      });
      await refresh();
    } catch (error: any) {
      const data = error?.response?.data;
      let message = data?.error || data?.message || "Request failed.";
      const expected = data?.expectedNameServers;
      if (Array.isArray(expected) && expected.length > 0) {
        message += ` DNS for ${dnsTarget} returns: ${expected.join(", ")}.`;
      }
      setDnsError(message);
    } finally {
      setDnsSubmitting(false);
    }
  };

  const submitWhois = async () => {
    setWhoisSubmitting(true);
    setWhoisError("");
    try {
      await api.post("/api/progress/tasks/day2-whois-footprint/complete", {
        target: whoisTarget,
        nameServers: whoisNs,
        soaPrimary: whoisSoa,
        mxExists: whoisMx,
      });
      await refresh();
    } catch (error: any) {
      const data = error?.response?.data;
      let message = data?.error || data?.message || "Request failed.";
      if (Array.isArray(data?.expectedNameServers) && data.expectedNameServers.length > 0) {
        message += ` Expected name servers: ${data.expectedNameServers.join(", ")}.`;
      }
      if (data?.expectedSoaPrimary) {
        message += ` Expected SOA primary: ${data.expectedSoaPrimary}.`;
      }
      if (typeof data?.expectedMxExists === "boolean") {
        message += ` MX exists: ${data.expectedMxExists ? "yes" : "no"}.`;
      }
      setWhoisError(message);
    } finally {
      setWhoisSubmitting(false);
    }
  };

  const submitMap = async () => {
    setMapSubmitting(true);
    setMapError("");
    try {
      await api.post("/api/progress/tasks/day2-footprint-map/complete", {
        description: mapDescription,
      });
      await refresh();
    } catch (error: any) {
      const data = error?.response?.data;
      setMapError(data?.error || data?.message || "Request failed.");
    } finally {
      setMapSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-100">
          Mission 02: Digital Footprint Mapping
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Profile a domain using WHOIS, DNS, and subdomain enumeration techniques.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800/40 bg-slate-900/30 p-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">Operator Role</p>
            <p className="mt-2 text-sm font-semibold text-slate-100">Security Operator</p>
          </div>
          <div className="rounded-xl border border-slate-800/40 bg-slate-900/30 p-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">Threat Level</p>
            <p className="mt-2 text-sm font-semibold text-slate-100">Medium</p>
          </div>
        </div>
      </div>

      {/* Card 1 */}
      <div className="mb-6 rounded-xl border border-slate-800/40 bg-slate-900/30 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-100">
            {dnsTask?.title || "DNS Record Enumeration"}
          </h2>
          <span className="text-xs font-mono text-slate-400">{dnsTask?.xp ?? 20} XP</span>
        </div>
        {dnsTask?.completed && (
          <p className="mb-3 text-xs text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> Completed
          </p>
        )}
        {dnsError && (
          <p className="mb-3 text-sm text-amber-300">{dnsError}</p>
        )}
        <label className="block text-xs font-mono text-slate-500 mb-1">Target domain</label>
        <input
          value={dnsTarget}
          onChange={(e) => {
            setDnsTarget(e.target.value);
            setDnsError("");
          }}
          className="w-full rounded border border-slate-700 bg-slate-950 p-2 text-sm text-slate-200 mb-3"
        />
        <label className="block text-xs font-mono text-slate-500 mb-1">
          Name servers (one per line or comma separated)
        </label>
        <textarea
          value={dnsNs}
          onChange={(e) => {
            setDnsNs(e.target.value);
            setDnsError("");
          }}
          rows={4}
          className="w-full rounded border border-slate-700 bg-slate-950 p-2 text-sm text-slate-200 mb-3"
        />
        <button
          type="button"
          disabled={dnsSubmitting || dnsTask?.completed}
          onClick={submitDns}
          className="rounded bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-emerald-950 disabled:opacity-50"
        >
          {dnsSubmitting ? "Checking..." : "Submit"}
        </button>
      </div>

      {/* Card 2 */}
      <div className="mb-6 rounded-xl border border-slate-800/40 bg-slate-900/30 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-100">
            {whoisTask?.title || "WHOIS Footprint"}
          </h2>
          <span className="text-xs font-mono text-slate-400">{whoisTask?.xp ?? 25} XP</span>
        </div>
        {whoisTask?.completed && (
          <p className="mb-3 text-xs text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> Completed
          </p>
        )}
        {whoisError && (
          <p className="mb-3 text-sm text-amber-300">{whoisError}</p>
        )}
        <label className="block text-xs font-mono text-slate-500 mb-1">Target domain</label>
        <input
          value={whoisTarget}
          onChange={(e) => {
            setWhoisTarget(e.target.value);
            setWhoisError("");
          }}
          className="w-full rounded border border-slate-700 bg-slate-950 p-2 text-sm text-slate-200 mb-3"
        />
        <label className="block text-xs font-mono text-slate-500 mb-1">
          Name servers (one per line or comma separated)
        </label>
        <textarea
          value={whoisNs}
          onChange={(e) => {
            setWhoisNs(e.target.value);
            setWhoisError("");
          }}
          rows={4}
          className="w-full rounded border border-slate-700 bg-slate-950 p-2 text-sm text-slate-200 mb-3"
        />
        <label className="block text-xs font-mono text-slate-500 mb-1">SOA primary name server</label>
        <input
          value={whoisSoa}
          onChange={(e) => {
            setWhoisSoa(e.target.value);
            setWhoisError("");
          }}
          className="w-full rounded border border-slate-700 bg-slate-950 p-2 text-sm text-slate-200 mb-3"
        />
        <label className="block text-xs font-mono text-slate-500 mb-1">Does MX exist?</label>
        <select
          value={whoisMx}
          onChange={(e) => {
            setWhoisMx(e.target.value);
            setWhoisError("");
          }}
          className="w-full rounded border border-slate-700 bg-slate-950 p-2 text-sm text-slate-200 mb-3"
        >
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </select>
        <button
          type="button"
          disabled={whoisSubmitting || whoisTask?.completed}
          onClick={submitWhois}
          className="rounded bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-emerald-950 disabled:opacity-50"
        >
          {whoisSubmitting ? "Checking..." : "Submit"}
        </button>
      </div>

      {/* Card 3 */}
      <div className="mb-6 rounded-xl border border-slate-800/40 bg-slate-900/30 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-100">
            {mapTask?.title || "Footprint Map"}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">{mapTask?.xp ?? 15} XP</span>
            <span className="text-[10px] font-mono text-amber-300">self-reported</span>
          </div>
        </div>
        {mapTask?.completed && (
          <p className="mb-3 text-xs text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> Completed
          </p>
        )}
        {mapError && (
          <p className="mb-3 text-sm text-amber-300">{mapError}</p>
        )}
        <label className="block text-xs font-mono text-slate-500 mb-1">
          Written description (minimum 40 characters)
        </label>
        <textarea
          value={mapDescription}
          onChange={(e) => {
            setMapDescription(e.target.value);
            setMapError("");
          }}
          rows={5}
          className="w-full rounded border border-slate-700 bg-slate-950 p-2 text-sm text-slate-200 mb-3"
        />
        <button
          type="button"
          disabled={mapSubmitting || mapTask?.completed}
          onClick={submitMap}
          className="rounded bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-emerald-950 disabled:opacity-50"
        >
          {mapSubmitting ? "Submitting..." : "Submit self-report"}
        </button>
      </div>
    </div>
  );
}
