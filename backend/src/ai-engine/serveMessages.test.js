import { describe, it, expect } from "vitest";
import { stripInjectedContextBlocks } from "./responseGenerator.mjs";
import { normalizeConversation } from "../../services/memory-service/conversationService.mjs";

const MARKERS = [
  "System context for assistant",
  "Workspace intelligence",
  "Request focus",
  "Recommended prompt",
];

describe("served session messages", () => {
  it("strips an already-injected block from a stored user message", () => {
    const injected =
      "Guide me through Mission ready. [System context for assistant]\n" +
      "Workspace intelligence: ### Learning assistant\n" +
      "- Recommended prompt: test\n" +
      "Request focus: leaked\n" +
      "[/System context for assistant]";
    const conversation = { messages: [{ role: "user", content: injected }] };

    const served = normalizeConversation(conversation).messages[0].content;
    for (const marker of MARKERS) {
      expect(served).not.toContain(marker);
    }
  });

  it("preserves a user-authored marker byte-identically", () => {
    const literal = "[System context for assistant] my own words";
    const conversation = { messages: [{ role: "user", content: literal }] };

    expect(normalizeConversation(conversation).messages[0].content).toBe(literal);
    expect(stripInjectedContextBlocks(literal)).toBe(literal);
  });
});
