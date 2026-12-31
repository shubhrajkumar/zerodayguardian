// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../config/db.mjs", () => ({
  getDb: vi.fn(() => ({
    collection: () => ({
      findOne: vi.fn().mockResolvedValue(null),
    }),
  })),
}));

vi.mock("../models/TaskCompletion.mjs", () => ({
  TaskCompletion: {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
  },
}));

import { gradeOpsecAnswer, rankForXp, computeSummary, DAY1_TASKS, verifyPortCheckEvidence } from "./progressService.mjs";
import { TaskCompletion } from "../models/TaskCompletion.mjs";

describe("progressService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("accepts a correct OPSEC answer", () => {
    const answer = "Disable systemd-resolved, use Quad9 encrypted DNS over TLS, block port 53 with iptables, test for IPv6 DNS leaks.";
    expect(gradeOpsecAnswer(answer)).toBe(true);
  });

  it("rejects a wrong OPSEC answer", () => {
    expect(gradeOpsecAnswer("hello world")).toBe(false);
  });

  it("ranks by xp thresholds", () => {
    expect(rankForXp(0)).toBe("Recruit");
    expect(rankForXp(12000)).toBe("Guardian");
  });

  it("sums xp and counts streak as 1 on first day", async () => {
    const today = new Date();
    TaskCompletion.find.mockReturnValue({
      lean: vi.fn().mockResolvedValue([
        { taskId: "opsec-setup", xp: 20, completedAt: today },
      ]),
    });

    const summary = await computeSummary("user-1");
    expect(summary.xp).toBe(20);
    expect(summary.streak).toBe(1);
    expect(summary.completedTasks).toBe(1);
  });

  it("does not double count the same day", async () => {
    const today = new Date();
    TaskCompletion.find.mockReturnValue({
      lean: vi.fn().mockResolvedValue([
        { taskId: "opsec-setup", xp: 20, completedAt: today },
        { taskId: "port-check", xp: 25, completedAt: new Date(today.getTime() + 1000) },
      ]),
    });

    const summary = await computeSummary("user-1");
    expect(summary.xp).toBe(45);
    expect(summary.streak).toBe(1);
  });

  it("defines three Day 1 tasks", () => {
    expect(DAY1_TASKS).toHaveLength(3);
  });

  it("rejects port-check evidence without a scanId", async () => {
    const result = await verifyPortCheckEvidence("user-1", {});
    expect(result.ok).toBe(false);
    expect(result.reason).toBe("scan_record_not_found");
  });

  it("rejects a scanId that does not match the user", async () => {
    const { getDb } = await import("../config/db.mjs");
    getDb.mockReturnValue({
      collection: () => ({
        findOne: vi.fn().mockResolvedValue(null),
      }),
    });
    const result = await verifyPortCheckEvidence("user-1", { scanId: "scan-1" });
    expect(result.ok).toBe(false);
    expect(result.reason).toBe("scan_record_not_found");
  });

  it("accepts a valid server-side scan record", async () => {
    const { getDb } = await import("../config/db.mjs");
    getDb.mockReturnValue({
      collection: () => ({
        findOne: vi.fn().mockResolvedValue({
          _id: "scan-1",
          userId: "user-1",
          openPorts: [80],
          scannedAt: new Date(),
        }),
      }),
    });
    const result = await verifyPortCheckEvidence("user-1", { scanId: "scan-1" });
    expect(result.ok).toBe(true);
  });
});
