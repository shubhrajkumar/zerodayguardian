import { buildSystemPrompt } from "../core/prompt.mjs";
import { getClient } from "../../controllers/zorvixAI.controller.js";

const DEFAULT_MODEL = "openai/gpt-oss-120b";

const toMessages = (messages = [], topic, assistantProfile = null) => {
  const system = buildSystemPrompt(topic, assistantProfile, topic?.roadmapDay ?? null);
  const next = [{ role: "system", content: system }];
  for (const message of messages) {
    const role = message?.role === "assistant" ? "assistant" : "user";
    const content = String(message?.content || "").trim();
    if (!content) continue;
    next.push({ role, content });
  }
  return next;
};

const parseUsage = (payload = {}) => ({
  promptTokens: Number(payload?.usage?.prompt_tokens || 0),
  completionTokens: Number(payload?.usage?.completion_tokens || 0),
  totalTokens: Number(payload?.usage?.total_tokens || 0),
});

const classifyStatus = (statusCode, message = "") => {
  const text = String(message || "").toLowerCase();
  if (statusCode === 429) return "rate_limit";
  if (statusCode === 400) return "invalid_request";
  if (statusCode === 401 || statusCode === 403) return "auth";
  if (statusCode === 404 || /model.+not found|unknown model/.test(text)) return "invalid_model";
  if (statusCode === 408 || statusCode === 504 || /timeout|timed out/.test(text)) return "timeout";
  if (statusCode >= 500) return "upstream";
  return "";
};

const normalizeError = (error, provider, model) => {
  const status = Number(error?.status || error?.statusCode || 0);
  const message = String(error?.message || error || "Groq request failed");
  const wrapped = error instanceof Error ? error : new Error(message);
  wrapped.message = message;
  wrapped.provider = wrapped.provider || provider;
  wrapped.model = wrapped.model || model;
  wrapped.statusCode = wrapped.statusCode || status;
  wrapped.status = wrapped.status || status;
  if (!wrapped.code) {
    const code = classifyStatus(status, message);
    wrapped.code = code || (status ? "upstream" : (/fetch failed|network/i.test(message) ? "network" : "upstream_unclassified"));
  }
  if (status === 429 && !wrapped.retryAfterSec) {
    wrapped.retryAfterSec = Number(error?.retryAfterSec || 30);
  }
  const retryAfterHeader = error?.headers?.["retry-after"] || error?.response?.headers?.["retry-after"];
  if (retryAfterHeader && !wrapped.retryAfterSec) {
    const seconds = Number(retryAfterHeader);
    if (Number.isFinite(seconds) && seconds > 0) wrapped.retryAfterSec = seconds;
  }
  return wrapped;
};

const extractText = (payload = {}) => String(payload?.choices?.[0]?.message?.content || "").trim();

export class GroqAdapter {
  constructor({ provider = "groq", model = "", apiKey = "", maxTokens = 2048 } = {}) {
    this.provider = provider || "groq";
    this.model = model || DEFAULT_MODEL;
    this.apiKey = apiKey || "";
    this.maxTokens = maxTokens;
  }

  async generate(request = {}, ctx = {}) {
    const started = Date.now();
    const client = getClient();
    const messages = toMessages(request.messages, request.topic, request.assistantProfile);
    const body = {
      model: this.model,
      messages,
      temperature: 0.2,
      max_tokens: Number(request.maxOutputTokens || this.maxTokens || 2048),
    };
    if (request.responseFormat) body.response_format = request.responseFormat;

    let completion;
    try {
      completion = await client.chat.completions.create(body, ctx?.signal ? { signal: ctx.signal } : undefined);
    } catch (error) {
      throw normalizeError(error, this.provider, this.model);
    }

    const text = extractText(completion);
    if (!text) {
      const error = new Error(`${this.provider} response missing output text`);
      error.provider = this.provider;
      error.model = this.model;
      error.code = "upstream";
      throw error;
    }
    return {
      provider: this.provider,
      model: this.model,
      text,
      finishReason: String(completion?.choices?.[0]?.finish_reason || "stop"),
      latencyMs: Date.now() - started,
      usage: parseUsage(completion),
    };
  }

  async *stream(request = {}, ctx = {}) {
    const client = getClient();
    const messages = toMessages(request.messages, request.topic, request.assistantProfile);
    const body = {
      model: this.model,
      messages,
      temperature: 0.2,
      max_tokens: Number(request.maxOutputTokens || this.maxTokens || 2048),
      stream: true,
    };

    let response;
    try {
      response = await client.chat.completions.create(body, ctx?.signal ? { signal: ctx.signal } : undefined);
    } catch (error) {
      throw normalizeError(error, this.provider, this.model);
    }

    let seq = 0;
    try {
      for await (const chunk of response) {
        const delta = String(chunk?.choices?.[0]?.delta?.content || "");
        if (delta) {
          seq += 1;
          yield { type: "token", provider: this.provider, model: this.model, seq, delta };
        }
      }
    } catch (error) {
      throw normalizeError(error, this.provider, this.model);
    }
    yield { type: "done", provider: this.provider, model: this.model, seq, usage: null };
  }

  async healthcheck({ signal } = {}) {
    const client = getClient();
    try {
      await client.chat.completions.create(
        {
          model: this.model,
          messages: [{ role: "user", content: "ping" }],
          temperature: 0,
          max_tokens: 1,
        },
        signal ? { signal } : undefined
      );
      return true;
    } catch (error) {
      throw normalizeError(error, this.provider, this.model);
    }
  }
}
