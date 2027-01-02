import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { ArrowUp, MessageSquare, Plus, Sparkles, Trash2 } from "lucide-react";
import api from "@/lib/api";

/**
 * The assistant conversation, against the site's real store.
 *
 * Contracts this reads (see backend/api/ai/neurobotRoutes.mjs):
 *   GET  /api/neurobot/history/sessions            -> { sessions: [{ sessionId, title, updatedAt, preview, messageCount }] }
 *   GET  /api/neurobot/history/sessions/:sessionId -> { thread }  (same shape /session returns)
 *   POST /api/neurobot/history/delete-session      -> { deleted, sessionId }
 *   POST /api/neurobot/threads                     -> { thread }  (a second conversation)
 *   POST /api/neurobot/chat                        -> { messages: [{ id, role, content, timestamp }], ... }
 *
 * Everything here renders from one normalised message list, whether the turn
 * came back from /chat or was loaded from a saved thread, so there is no second
 * rendering path to keep in step.
 *
 * Nothing in this component claims a feature that is not answering. If the
 * thread routes are not deployed, the rail hides itself and the new-conversation
 * button disappears the first time it 404s; the conversation itself still works
 * through /chat, which is live.
 */

const MAX_QUESTION = 1000;

type Speaker = "you" | "zorvix" | "system";

type Turn = {
  id: string;
  speaker: Speaker;
  text: string;
};

type SessionSummary = {
  sessionId: string;
  title?: string | null;
  preview?: string;
  messageCount?: number;
  updatedAt?: number;
};

const STARTERS = [
  "Where do I start on day one?",
  "What is the difference between an open and a filtered port?",
  "How do I read a DNS answer?",
];

/** The model answers in markdown; a chat bubble shows text. */
const asPlainText = (value: string) =>
  String(value || "")
    .split(/\n/)
    .map((line) =>
      line
        .replace(/^\s*```.*$/, "")
        .replace(/^#{1,6}\s*/, "")
        .replace(/^\s*[-*+]\s+/, "• ")
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/\*([^*\n]+)\*/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/^\s*-{3,}\s*$/, "")
        .replace(/\s*[\u2014\u2013]\s*/g, ", ")
        .replace(/\s+,/g, ",")
    )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** One normaliser for both sources: a saved thread and a fresh /chat payload. */
const toTurns = (messages: unknown): Turn[] => {
  if (!Array.isArray(messages)) return [];
  return messages
    .map((raw, index) => {
      const message = raw as { id?: string; role?: string; content?: string; timestamp?: number };
      const text = asPlainText(message?.content ?? "");
      if (!text) return null;
      const speaker: Speaker = message?.role === "user" ? "you" : "zorvix";
      return {
        id: String(message?.id ?? `${speaker}-${message?.timestamp ?? index}-${index}`),
        speaker,
        text,
      } as Turn;
    })
    .filter((turn): turn is Turn => turn !== null);
};

const relativeTime = (value?: number) => {
  if (!value) return "";
  const diff = Date.now() - value;
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
};

const AssistantChat = () => {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [sessions, setSessions] = useState<SessionSummary[] | null>(null);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [canStartThread, setCanStartThread] = useState(true);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [turns.length, busy]);

  const refreshSessions = useCallback(async () => {
    try {
      const { data } = await api.get("/api/neurobot/history/sessions");
      const list = Array.isArray(data?.sessions) ? data.sessions : [];
      setSessions(list);
    } catch {
      // The thread routes are not live yet: no rail, and the conversation still works.
      setSessions(null);
    }
  }, []);

  useEffect(() => {
    void refreshSessions();
  }, [refreshSessions]);

  const push = useCallback((speaker: Speaker, text: string) => {
    setTurns((prev) => [...prev, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, speaker, text }]);
  }, []);

  const ask = useCallback(
    async (raw: string) => {
      const question = raw.trim().slice(0, MAX_QUESTION);
      if (!question || busy) return;

      setValue("");
      push("you", question);
      setBusy(true);

      try {
        const { data } = await api.post("/api/neurobot/chat", { message: question });
        const answered = toTurns(data?.messages);
        const last = answered[answered.length - 1];
        if (last && last.speaker === "zorvix") {
          setTurns(answered);
        } else {
          push("zorvix", "The model returned nothing, so there is no answer to show. Try asking again.");
        }
        void refreshSessions();
      } catch (thrown) {
        const error = thrown as {
          response?: { status?: number; data?: { code?: string; retryAfterSec?: number } };
        };
        const status = error?.response?.status;
        const body = error?.response?.data;
        if (status === 429 || body?.code === "zorvix_rate_limited") {
          const minutes = Math.max(1, Math.round((body?.retryAfterSec || 900) / 60));
          push("system", `Too many questions from this network. Try again in about ${minutes} minutes.`);
        } else if (status === 401) {
          push("system", "Your session has expired. Sign in again and the conversation picks up where it was.");
        } else {
          push(
            "system",
            "The model could not be reached, so there is no answer to show. Nothing here is invented. Try again in a moment."
          );
        }
      } finally {
        setBusy(false);
        inputRef.current?.focus();
      }
    },
    [busy, push, refreshSessions]
  );

  const openSession = useCallback(async (sessionId: string) => {
    setLoadingThread(true);
    try {
      const { data } = await api.get(`/api/neurobot/history/sessions/${sessionId}`);
      const thread = data?.thread ?? data;
      setTurns(toTurns(thread?.messages));
      setActiveSession(sessionId);
    } catch {
      push("system", "That conversation could not be opened. It may have been deleted.");
    } finally {
      setLoadingThread(false);
    }
  }, [push]);

  const startThread = useCallback(async () => {
    try {
      const { data } = await api.post("/api/neurobot/threads", {});
      const thread = data?.thread ?? data;
      setTurns(toTurns(thread?.messages));
      setActiveSession(thread?.sessionId ?? null);
      void refreshSessions();
    } catch (thrown) {
      const status = (thrown as { response?: { status?: number } })?.response?.status;
      if (status === 404) {
        setCanStartThread(false);
        push("system", "Starting a second conversation is not available yet. Clearing this one starts fresh.");
      } else {
        push("system", "A new conversation could not be started. Try again in a moment.");
      }
    }
  }, [push, refreshSessions]);

  const removeSession = useCallback(
    async (sessionId: string) => {
      try {
        await api.post("/api/neurobot/history/delete-session", { sessionId });
        setSessions((prev) => (prev ? prev.filter((item) => item.sessionId !== sessionId) : prev));
        if (activeSession === sessionId) {
          setTurns([]);
          setActiveSession(null);
        }
      } catch {
        push("system", "That conversation could not be deleted. Try again in a moment.");
      }
    },
    [activeSession, push]
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void ask(value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void ask(value);
    }
  };

  const showRail = sessions !== null;

  return (
    <div className="flex h-full min-h-0">
      {showRail ? (
        <aside className="hidden w-60 shrink-0 flex-col border-r border-white/8 lg:flex">
          <div className="flex items-center justify-between gap-2 px-3 py-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Conversations</span>
            {canStartThread ? (
              <button
                type="button"
                onClick={() => void startThread()}
                aria-label="Start a new conversation"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <div className="flex-1 overflow-y-auto px-2 pb-3">
            {sessions.length === 0 ? (
              <p className="px-2 py-3 text-xs text-slate-500">No conversations yet.</p>
            ) : (
              sessions.map((session) => {
                const label = session.title?.trim() || session.preview || "New conversation";
                const active = activeSession === session.sessionId;
                return (
                  <div
                    key={session.sessionId}
                    className={`group mb-1 flex items-start gap-1 rounded-lg px-2 py-2 transition-colors ${
                      active ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => void openSession(session.sessionId)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
                        <MessageSquare className="h-3 w-3 shrink-0 text-cyan-300/70" aria-hidden="true" />
                        <span className="truncate">{label}</span>
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">
                        {session.messageCount ? `${session.messageCount} messages` : "empty"}
                        {session.updatedAt ? ` · ${relativeTime(session.updatedAt)}` : ""}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeSession(session.sessionId)}
                      aria-label={`Delete conversation ${label}`}
                      className="mt-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-slate-500 hover:text-red-300" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-5">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
            {loadingThread ? <p className="text-sm text-slate-400">Loading that conversation…</p> : null}

            {!loadingThread && turns.length === 0 ? (
              <div className="rounded-xl border border-white/8 bg-white/[0.02] p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Sparkles className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  ZORVIX
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  Ask about recon, Linux, web security or anything in the program. Answers stay short, and every one of
                  them points at a page you can open.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {STARTERS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => void ask(starter)}
                      className="rounded-lg border border-white/8 px-3 py-2 text-left text-sm text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-white"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {turns.map((turn) => (
              <div key={turn.id} className={turn.speaker === "you" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    turn.speaker === "you"
                      ? "max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-500/12 px-4 py-3 text-sm text-white"
                      : turn.speaker === "system"
                        ? "max-w-[85%] rounded-2xl border border-amber-400/30 bg-amber-400/[0.06] px-4 py-3 text-sm text-amber-100"
                        : "max-w-[85%] rounded-2xl rounded-bl-sm border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-slate-200"
                  }
                >
                  {turn.speaker !== "you" ? (
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300/80">
                      {turn.speaker === "system" ? "Terminal" : "Zorvix"}
                    </p>
                  ) : null}
                  <p className="whitespace-pre-wrap leading-relaxed">{turn.text}</p>
                </div>
              </div>
            ))}

            {busy ? (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-slate-400">
                  Zorvix is answering…
                </div>
              </div>
            ) : null}

            <div ref={endRef} />
          </div>
        </div>

        <div className="border-t border-white/8 px-4 py-3">
          <form onSubmit={onSubmit} className="mx-auto w-full max-w-3xl">
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2 focus-within:border-cyan-400/50">
              <textarea
                ref={inputRef}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                maxLength={MAX_QUESTION}
                placeholder="Ask Zorvix a question"
                aria-label="Ask Zorvix a question"
                className="max-h-32 min-h-[24px] flex-1 resize-none bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
              <button
                type="submit"
                disabled={busy || value.trim().length === 0}
                aria-label="Send message"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-black transition-opacity disabled:opacity-40"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              Enter sends, Shift and Enter starts a new line. Answers come from the site's own model.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AssistantChat;
