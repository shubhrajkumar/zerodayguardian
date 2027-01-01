// A Gemini grader behind the same interface as point matching.
//
// It is NOT configured and NOT called tonight: no key exists yet, and no request is
// made unless GEMINI_API_KEY is set on the server. The key never goes near the
// frontend. When the key arrives, the route keeps working exactly as now until a
// question asks for method "gemini".
//
// Failure, quota and timeout all return { ok: false } so the dispatcher in
// lessonGrading.mjs falls back to required-point matching with its honest label.
// This grader must never turn an error into a pass.
//
// Request and response shape as documented for the Gemini API v1beta generateContent
// endpoint: a JSON body with contents[].parts[].text and generationConfig
// .responseMimeType, answered with candidates[0].content.parts[0].text.

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-2.0-flash";
const TIMEOUT_MS = 8000;

const buildPrompt = (question, response) => `You are grading one short written answer for a beginner cybersecurity lesson.

Question: ${question.prompt || ""}

The answer must contain these points:
${(question.requiredPoints || []).map((point, index) => `${index + 1}. ${point.text}`).join("\n")}

The learner wrote:
"""
${response}
"""

Decide for each numbered point whether the learner's answer states it, even in different words. A point counts if the meaning is there, not only the exact wording. Do not invent points and do not grade style.

Reply with JSON only, in this exact shape:
{"points":[{"index":1,"found":true},{"index":2,"found":false}],"note":"one short sentence for the learner"}`;

export const geminiGrader = async (question, response) => {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return { ok: false, error: "grader_unconfigured" };
  if (typeof response !== "string" || !response.trim()) return { ok: false, error: "invalid_submission" };

  const points = Array.isArray(question.requiredPoints) ? question.requiredPoints : [];
  if (!points.length) return { ok: false, error: "answer_key_unavailable" };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const model = String(process.env.GEMINI_MODEL || DEFAULT_MODEL);
    const res = await fetch(`${ENDPOINT}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(question, response) }] }],
        generationConfig: { temperature: 0, responseMimeType: "application/json" },
      }),
    });
    if (!res.ok) return { ok: false, error: res.status === 429 ? "grader_rate_limited" : "grader_failed" };

    const body = await res.json();
    const text = body?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(text);
    const verdicts = Array.isArray(parsed?.points) ? parsed.points : [];
    if (!verdicts.length) return { ok: false, error: "grader_unreadable" };

    const found = [];
    const missing = [];
    points.forEach((point, index) => {
      const verdict = verdicts.find((item) => Number(item?.index) === index + 1);
      const entry = { id: point.id || "", text: point.text || "" };
      if (verdict && verdict.found === true) found.push(entry);
      else missing.push(entry);
    });

    return {
      ok: true,
      correct: missing.length === 0,
      partial: { found: found.length, total: points.length },
      found,
      missing,
      feedback: String(parsed?.note || ""),
      method: "gemini",
    };
  } catch {
    return { ok: false, error: "grader_failed" };
  } finally {
    clearTimeout(timer);
  }
};

export default geminiGrader;
