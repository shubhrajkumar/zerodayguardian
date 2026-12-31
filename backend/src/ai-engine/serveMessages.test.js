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

  it("strips an unpaired injected marker from an assistant message to the end", () => {
    const content = "Mentor answer. [System context for assistant]\nWorkspace intelligence: leaked";
    const conversation = { messages: [{ role: "assistant", content }] };

    expect(normalizeConversation(conversation).messages[0].content).toBe("Mentor answer. ");
    expect(stripInjectedContextBlocks(content, "assistant")).toBe("Mentor answer. ");
  });

  it("strips a complete injected pair from an assistant message", () => {
    const content =
      "Mentor answer. [System context for assistant]\n" +
      "Workspace intelligence: leaked\n" +
      "[/System context for assistant]";
    const conversation = { messages: [{ role: "assistant", content }] };
    const served = normalizeConversation(conversation).messages[0].content;
    expect(served).not.toContain("System context for assistant");
    expect(served).not.toContain("Workspace intelligence");
  });

  it("keeps a bare marker byte-identical in a user message", () => {
    const literal = "[System context for assistant] my own words";
    const conversation = { messages: [{ role: "user", content: literal }] };
    expect(normalizeConversation(conversation).messages[0].content).toBe(literal);
  });
});
