import { formatAssistantResponse } from "../services/responseFormatterV2.js";

const RESPONSE_GUIDE_VERSION = "zorvix-response-v5";

const lastUserMessage = (messages = []) =>
  [...messages].reverse().find((message) => message?.role === "user")?.content || "";

const trimText = (value = "", max = 2600) => String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
const listFromSummary = (value = "") =>
  String(value || "")
    .split("\n")
    .map((line) => line.replace(/^\s*[-*]\s*/, "").trim())
    .filter(Boolean);

const uniqueItems = (items = []) => [...new Set(items.filter(Boolean))];

const buildResponseGuide = ({ payload, modules = [], memoryContext = "", knowledgeContext = "" }) => {
  const request = trimText(lastUserMessage(payload.messages || []), 280);
  const topic = trimText(payload.topic?.title || "", 120);
  const audience = trimText(payload.assistantProfile?.audience || "general", 40);
  const style = trimText(payload.assistantProfile?.style || "balanced", 40);
  const moduleList = modules.map((module) => trimText(module?.title || module?.id || "", 48)).filter(Boolean);
  const memory = trimText(memoryContext || "", 800);
  const knowledge = trimText(knowledgeContext || "", 800);
  const routeMode = trimText(payload.aiRoute?.mode || "general", 40);
  const attachmentContext = trimText(payload.attachmentAnalysis?.promptContext || "", 1200);

  return [
    `Response blueprint version: ${RESPONSE_GUIDE_VERSION}.`,
    "Reply as Zorvix, the Zero Day Guardian assistant.",
    "Always return a visible answer even if parts of the system are degraded.",
    "Keep the response structured, clear, concise, human, and high-value.",
    "Analyze intent deeply before drafting the response.",
    "Optimize for mobile readability with short lines and compact sections.",
    "Lead with the clearest answer first, then support it with short useful bullets.",
    "Prefer this structure when relevant: bold title, one short summary, Next Action, Risk, Validation, then 2 to 4 short bullets.",
    "Treat this as a continuing conversation, not a one-off answer.",
    "Use memory and earlier context when they improve continuity, but do not restate them unless needed.",
    "Refine the answer based on what has already been explained. Add net-new value.",
    "Default shape for technical questions: quick answer, next action, risk, validation.",
    "Use flat bullets only. Do not nest bullets.",
    "Use practical guidance and explain why it matters without filler.",
    "Avoid generic OWASP summaries unless explicitly requested.",
    "Avoid repeating previous response structure or phrasing; vary naturally.",
    "If a better answer needs a small caveat, state it briefly instead of hedging excessively.",
    "Avoid repetition and do not restate the same point in different words.",
    "Prefer one smart summary over repeating similar bullets.",
    "For mission or mentor contexts, sound like a calm senior operator rather than a generic chatbot.",
    "If the user is deciding something, explicitly say what is right, what is risky, and what validates the choice.",
    "Use bold only for the most important conclusions or terms.",
    "Use meaningful emojis sparingly when they improve clarity or tone.",
    "Never invent facts or imply verified data when it is unavailable.",
    `Active mode: ${routeMode}.`,
    topic ? `Active topic: ${topic}.` : "",
    request ? `User request: ${request}.` : "",
    moduleList.length ? `Available workspace modules: ${moduleList.join(", ")}.` : "",
    attachmentContext ? `Attachment context:\n${attachmentContext}` : "",
    memory ? `User memory context:\n${memory}` : "",
    knowledge ? `Knowledge context:\n${knowledge}` : "",
    `Audience: ${audience}. Detail level: ${style}.`,
  ]
    .filter(Boolean)
    .join("\n");
};

const injectGuideIntoMessages = (messages = [], guide = "") => {
  if (!guide.trim()) return messages;
  let patched = false;
  const next = [...messages];
  for (let index = next.length - 1; index >= 0; index -= 1) {
    const message = next[index];
    if (message?.role !== "user") continue;
    next[index] = {
      ...message,
      content: `${String(message.content || "").trim()}\n\n[Response guide]\n${guide}\n[/Response guide]`,
    };
    patched = true;
    break;
  }
  return patched ? next : messages;
};

export const prepareResponsePayload = ({ payload, modules = [], memoryContext = "", knowledgeContext = "" }) => {
  const { providerMessages, ...cleanPayload } = payload || {};
  const sourceMessages = providerMessages || cleanPayload.messages || [];
  const guide = buildResponseGuide({ payload: cleanPayload, modules, memoryContext, knowledgeContext });
  return {
    ...cleanPayload,
    messages: injectGuideIntoMessages(sourceMessages, guide),
  };
};

const deriveLocalActionSteps = ({ request = "", modules = [] }) => {
  const text = String(request || "").toLowerCase();
  const nextStepLine =
    modules
      .flatMap((module) => listFromSummary(module?.summary))
      .find((line) => /^next step:/i.test(line))
      ?.replace(/^next step:\s*/i, "")
      .trim() || "";

  if (/header|domain|dns|subdomain|url|server/i.test(text)) {
    return uniqueItems([
      "Confirm the exact target scope and ownership before testing or validating controls.",
      "Run the domain investigation workspace to inspect headers, exposed surface, and defensive gaps.",
      nextStepLine || "Prioritize missing protections first, then re-test after changes are applied.",
    ]).slice(0, 3);
  }

  if (/code|script|source|function|repository|repo|bug/i.test(text)) {
    return uniqueItems([
      "Attach the code snippet or file so Zorvix can analyze it with the local tool pipeline.",
      "State the runtime, entry point, and the behavior or risk you want reviewed.",
      nextStepLine || "Start with the highest-risk flaw first, then verify the fix with a focused test case.",
    ]).slice(0, 3);
  }

  if (/vulnerab|scan|endpoint|soc|security|threat|malware|incident/i.test(text)) {
    return uniqueItems([
      "Name the affected asset, exposure point, and any observed symptoms or alerts.",
      "Separate confirmed evidence from assumptions before deciding on remediation.",
      nextStepLine || "Work from containment, to verification, to hardening in that order.",
    ]).slice(0, 3);
  }

  if (/learn|practice|lab|explain|teach|guide/i.test(text)) {
    return uniqueItems([
      "Pick one narrow concept or skill target so the walkthrough stays actionable.",
      nextStepLine || "Move from concept, to example, to short practice task.",
      "Ask a follow-up question for the next level of depth once the first step is clear.",
    ]).slice(0, 3);
  }

  return uniqueItems([
    "Clarify the exact outcome you want: explanation, analysis, remediation, or investigation.",
    nextStepLine || "Use the strongest evidence already available in the workspace before expanding scope.",
    "Request a narrower follow-up if you want a more precise local fallback answer.",
  ]).slice(0, 3);
};

export const buildLocalFallbackReply = ({ payload = {}, modules = [], request = null } = {}) => {
  // The pristine request must be supplied by the caller before tool context is
  // injected into messages. This fallback never reads payload.messages, so
  // injected context cannot reach the user-facing body.
  void request;
  void payload;
  void modules;
  return formatAssistantResponse({
    text: "The Zorvix mentor cannot reach the AI model right now. Try again in a moment.\nBuilt-in responder, not the model.",
    mode: "general",
  });
};
export const stripInjectedContextBlocks = (value = "", role = "user") => {
  let content = value;
  let resolvedRole = role;
  if (value && typeof value === "object" && !Array.isArray(value)) {
    content = value.content ?? value.text ?? "";
    resolvedRole = value.role ?? role;
  }
  const isAssistant = String(resolvedRole ?? "").toLowerCase() === "assistant";
  if (isAssistant && String(content ?? "").trimStart().startsWith("ZORVIX Local Fallback")) {
    return "The Zorvix mentor cannot reach the AI model right now. Try again in a moment.\nBuilt-in responder, not the model.";
  }
  const injectedPairs = [
    ["[System context for assistant]", "[/System context for assistant]"],
    ["[Response guide]", "[/Response guide]"],
    ["[Attachment context]", "[/Attachment context]"],
  ];
  let text = String(content ?? "");
  let changed = false;
  for (const [openTag, closeTag] of injectedPairs) {
    let cursor = 0;
    while (cursor < text.length) {
      const openIndex = text.indexOf(openTag, cursor);
      if (openIndex === -1) break;
      const closeIndex = text.indexOf(closeTag, openIndex + openTag.length);
      if (closeIndex === -1) {
        if (isAssistant) {
          text = text.slice(0, openIndex);
          changed = true;
          cursor = text.length;
          break;
        }
        // Incomplete or user-authored marker: leave it untouched.
        cursor = openIndex + openTag.length;
        continue;
      }
      text = text.slice(0, openIndex) + text.slice(closeIndex + closeTag.length);
      changed = true;
      cursor = openIndex;
    }
  }
  if (isAssistant) {
    let cutIndex = -1;
    for (const [openTag, closeTag] of injectedPairs) {
      let search = 0;
      while (search < text.length) {
        const openIndex = text.indexOf(openTag, search);
        if (openIndex === -1) break;
        const closeIndex = text.indexOf(closeTag, openIndex + openTag.length);
        if (closeIndex === -1) {
          if (cutIndex === -1 || openIndex < cutIndex) cutIndex = openIndex;
          break;
        }
        search = closeIndex + closeTag.length;
      }
    }
    if (cutIndex !== -1) {
      text = text.slice(0, cutIndex);
      changed = true;
    }
  }
  return changed ? text : String(content ?? "");
};

export const normalizeAssistantReply = (text = "", fallbackText = "", mode = "general") => {
  const cleaned = String(text || "").replace(/\0/g, "").trim();
  if (cleaned) return formatAssistantResponse({ text: cleaned, mode, variantSeed: cleaned.slice(0, 120) });
  return formatAssistantResponse({
    text: String(fallbackText || "").replace(/\0/g, "").trim(),
    mode,
    variantSeed: "fallback",
  });
};
