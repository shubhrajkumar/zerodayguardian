import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "@/lib/api";
import { resolveApiUrl } from "@/lib/apiConfig";
import TerminalPanel from "@/components/terminal/TerminalPanel";

/**
 * The lab runner. Every check goes to the server, which computes the answer
 * itself; nothing here is compared in the browser. The result is shown through
 * the same terminal surface the rest of the site uses, and each lab carries the
 * two lines the API returns: what it proves and what it does not.
 *
 * Nothing is rendered before the server answers, and a failure is stated in
 * words rather than left as a spinner.
 */
type Question = { id: string; prompt: string; kind: "count" | "text" };
type DnsLab = { id: string; title: string; domains: string[]; proves: string; doesNotProve: string };
type HashLab = { id: string; title: string; files: { id: string; title: string }[]; proves: string; doesNotProve: string };

const plainError = (code: string | undefined, fallback: string) => {
  switch (code) {
    case "dns_lookup_failed":
      return "The server could not resolve that domain just now. Try again in a moment.";
    case "domain_not_in_lab":
    case "file_not_found":
      return "That is not one of this lab's targets.";
    case "unsupported_algorithm":
      return "That algorithm is not supported here.";
    default:
      return fallback;
  }
};

const DnsRunner = ({ lab }: { lab: DnsLab }) => {
  const [domain, setDomain] = useState(lab.domains[0] || "");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [verdict, setVerdict] = useState<string[] | null>(null);
  const [duration, setDuration] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    setQuestions([]);
    setVerdict(null);
    setAnswers({});
    setError("");
    fetch(resolveApiUrl(`/api/practice-labs/dns/${domain}`))
      .then((res) => res.json())
      .then((body) => {
        if (!live) return;
        if (body?.success && Array.isArray(body.questions)) setQuestions(body.questions);
        else setError(plainError(body?.code, "This lab could not be loaded."));
      })
      .catch(() => live && setError("The server did not answer. Try again."));
    return () => {
      live = false;
    };
  }, [domain]);

  const check = useCallback(async () => {
    setBusy(true);
    setError("");
    const started = performance.now();
    try {
      const { data: body } = await api.post(`/api/practice-labs/dns/${domain}/check`, { answers });
      setDuration(Math.round(performance.now() - started));
      if (!body?.success) {
        setError(plainError(body?.code, "The check did not run."));
        setVerdict(null);
        return;
      }
      const rows: string[] = [
        `$ zdg-lab dns check ${domain}`,
        `checked ${new Date(body.checkedAt).toLocaleTimeString()}`,
        `${body.correctCount} of ${body.results.length} answers correct`,
      ];
      body.results.forEach((row: { id: string; correct: boolean; expected: string | number }) => {
        rows.push(`${row.id}: ${row.correct ? "correct" : `expected ${row.expected}`}`);
      });
      const mailExchangers = (body.facts.mailExchangers || []).map((row: string) =>
        row.trim() === "" ? "null MX (accepts no mail)" : row,
      );
      rows.push(`name servers: ${(body.facts.nameServers || []).join(", ") || "none listed"}`);
      rows.push(`mail exchangers: ${mailExchangers.join(", ") || "none listed"}`);
      rows.push(`SOA primary: ${body.facts.primaryNameServer || "not published"}`);
      setVerdict(rows);
    } catch (thrown) {
      const code = (thrown as { response?: { data?: { code?: string } } })?.response?.data?.code;
      setError(plainError(code, "The check did not reach the server. Try again."));
    } finally {
      setBusy(false);
    }
  }, [answers, domain]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {lab.domains.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setDomain(option)}
            className={option === domain ? "ds-btn ds-btn-primary" : "ds-btn ds-btn-secondary"}
          >
            {option}
          </button>
        ))}
      </div>

      {questions.length === 0 && !error ? <p className="ds-small ds-ink-2">Loading the questions…</p> : null}
      {error ? <p className="ds-small" style={{ color: "var(--ds-warning)" }}>{error}</p> : null}

      {questions.map((question) => (
        <label key={question.id} className="block">
          <span className="ds-small ds-ink">{question.prompt}</span>
          <input
            value={answers[question.id] || ""}
            onChange={(event) => setAnswers((prev) => ({ ...prev, [question.id]: event.target.value }))}
            inputMode={question.kind === "count" ? "numeric" : "text"}
            className="ds-card ds-mono mt-2 w-full px-3 py-2 text-[14px] ds-ink outline-none"
            placeholder={question.kind === "count" ? "a number" : "a name"}
          />
        </label>
      ))}

      {questions.length > 0 ? (
        <button type="button" onClick={check} disabled={busy} className="ds-btn ds-btn-primary">
          {busy ? "Checking…" : "Check my answers"}
        </button>
      ) : null}

      {verdict ? <TerminalPanel lines={verdict} durationMs={duration} label="check, real output" meta={domain} /> : null}
    </div>
  );
};

const HashRunner = ({ lab }: { lab: HashLab }) => {
  const [fileId, setFileId] = useState(lab.files[0]?.id || "");
  const [digest, setDigest] = useState("");
  const [algorithm, setAlgorithm] = useState("sha256");
  const [verdict, setVerdict] = useState<string[] | null>(null);
  const [duration, setDuration] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fileUrl = useMemo(() => resolveApiUrl(`/api/practice-labs/hash/${fileId}/file`), [fileId]);

  const check = useCallback(async () => {
    setBusy(true);
    setError("");
    const started = performance.now();
    try {
      const { data: body } = await api.post(`/api/practice-labs/hash/${fileId}/check`, { hash: digest, algorithm });
      setDuration(Math.round(performance.now() - started));
      if (!body?.success) {
        setError(plainError(body?.code, "The check did not run."));
        setVerdict(null);
        return;
      }
      setVerdict([
        `$ ${algorithm}sum ${fileId}`,
        `yours:  ${digest.trim().toLowerCase() || "(nothing entered)"}`,
        `server: ${body.expected}`,
        `${body.bytes} bytes hashed by the server`,
        body.correct ? "the two hashes match" : "the two hashes do not match",
      ]);
    } catch (thrown) {
      const code = (thrown as { response?: { data?: { code?: string } } })?.response?.data?.code;
      setError(plainError(code, "The check did not reach the server. Try again."));
    } finally {
      setBusy(false);
    }
  }, [algorithm, digest, fileId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {lab.files.map((file) => (
          <button
            key={file.id}
            type="button"
            onClick={() => {
              setFileId(file.id);
              setVerdict(null);
            }}
            className={file.id === fileId ? "ds-btn ds-btn-primary" : "ds-btn ds-btn-secondary"}
          >
            {file.title}
          </button>
        ))}
      </div>

      <div className="ds-card p-4">
        <p className="ds-label ds-ink-2">The file to hash</p>
        <a href={fileUrl} target="_blank" rel="noreferrer" className="ds-small ds-accent mt-2 inline-block underline">
          Open it, hash it with your own tool, paste the digest below
        </a>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="block flex-1">
          <span className="ds-small ds-ink">Digest</span>
          <input
            value={digest}
            onChange={(event) => setDigest(event.target.value)}
            className="ds-card ds-mono mt-2 w-full px-3 py-2 text-[14px] ds-ink outline-none"
            placeholder="paste the hash you computed"
          />
        </label>
        <label className="block">
          <span className="ds-small ds-ink">Algorithm</span>
          <select
            value={algorithm}
            onChange={(event) => setAlgorithm(event.target.value)}
            className="ds-card ds-mono mt-2 px-3 py-2 text-[14px] ds-ink outline-none"
          >
            <option value="sha256">sha256</option>
            <option value="sha1">sha1</option>
            <option value="md5">md5</option>
          </select>
        </label>
      </div>

      {error ? <p className="ds-small" style={{ color: "var(--ds-warning)" }}>{error}</p> : null}

      <button type="button" onClick={check} disabled={busy} className="ds-btn ds-btn-primary">
        {busy ? "Checking…" : "Check my hash"}
      </button>

      {verdict ? <TerminalPanel lines={verdict} durationMs={duration} label="check, real output" meta={fileId} /> : null}
    </div>
  );
};

const LabRunner = () => {
  const { labId = "" } = useParams<{ labId: string }>();
  const [lab, setLab] = useState<DnsLab | HashLab | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    setLab(null);
    setError("");
    fetch(resolveApiUrl(`/api/practice-labs/${labId}`))
      .then((res) => res.json())
      .then((body) => {
        if (!live) return;
        if (body?.success && body.lab) setLab(body.lab);
        else setError("This lab is not open yet.");
      })
      .catch(() => live && setError("The server did not answer. Try again."));
    return () => {
      live = false;
    };
  }, [labId]);

  return (
    <div className="zdg-home min-h-screen">
      <section className="relative z-10">
        <div className="mx-auto max-w-3xl px-4 py-16 md:py-24">
          <Link to="/labs" className="ds-btn ds-btn-quiet px-0">
            Back to the labs
          </Link>
          <h1 className="ds-display ds-ink mt-6">{lab ? lab.title : "Lab"}</h1>

          {error ? <p className="ds-body mt-6" style={{ color: "var(--ds-warning)" }}>{error}</p> : null}
          {!lab && !error ? <p className="ds-body ds-ink-2 mt-6">Loading the lab…</p> : null}

          {lab ? (
            <div className="mt-8">
              {labId === "dns" ? <DnsRunner lab={lab as DnsLab} /> : null}
              {labId === "hash" ? <HashRunner lab={lab as HashLab} /> : null}

              <div className="ds-card mt-8 p-4">
                <p className="ds-small ds-ink"><span className="ds-label ds-ink-2">Proves</span> {lab.proves}</p>
                <p className="ds-small ds-ink-2 mt-2"><span className="ds-label ds-ink-2">Does not prove</span> {lab.doesNotProve}</p>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
};

export default LabRunner;
