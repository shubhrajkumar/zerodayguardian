// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import express from "express";
import request from "supertest";

vi.mock("../middleware/auth.mjs", () => ({
  requireAuth: (req, _res, next) => {
    req.user = { sub: "user-1" };
    next();
  },
}));

vi.mock("../middleware/csrf.mjs", () => ({
  requireCsrf: (_req, _res, next) => next(),
}));

vi.mock("../services/progressService.mjs", () => ({
  DAY1_TASKS: [
    { taskId: "opsec-setup", dayId: "day-1", title: "OPSEC", xp: 20, evidenceType: "machine", selfReported: false },
    { taskId: "port-check", dayId: "day-1", title: "Port", xp: 25, evidenceType: "machine", selfReported: false },
    { taskId: "dns-recon", dayId: "day-1", title: "DNS", xp: 15, evidenceType: "self_report", selfReported: true },
  ],
  DAY2_TASKS: [
    { taskId: "day2-dns-records", dayId: "day-2", title: "DNS Records", xp: 20, evidenceType: "machine", selfReported: false },
    { taskId: "day2-whois-footprint", dayId: "day-2", title: "WHOIS", xp: 25, evidenceType: "machine", selfReported: false },
    { taskId: "day2-footprint-map", dayId: "day-2", title: "Footprint Map", xp: 15, evidenceType: "self_report", selfReported: true },
  ],
  computeSummary: vi.fn().mockResolvedValue({ xp: 20, rank: "Recruit", streak: 1, completedTasks: 1, day1: [] }),
  gradeOpsecAnswer: vi.fn().mockReturnValue({ passed: false, matched: [], missing: [{ key: "firewall", label: "a firewall rule" }], required: 3 }),
  verifyPortCheckEvidence: vi.fn().mockResolvedValue({ ok: false, reason: "missing_evidence" }),
  verifyDnsRecordsEvidence: vi.fn().mockResolvedValue({ ok: false, reason: "missing_evidence" }),
  verifyWhoisFootprintEvidence: vi.fn().mockResolvedValue({ ok: false, reason: "missing_evidence" }),
}));

vi.mock("../models/TaskCompletion.mjs", () => ({
  TaskCompletion: {
    findOne: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue({}),
  },
}));

let testApp;

beforeEach(async () => {
  vi.resetModules();
  const { default: router } = await import("./progressRoutes.mjs");
  const app = express();
  app.use(express.json());
  app.use("/api/progress", router);
  testApp = app;
});

describe("progress routes", () => {
  it("returns 400 when completing with no valid evidence", async () => {
    const res = await request(testApp)
      .post("/api/progress/tasks/opsec-setup/complete")
      .send({})
      .expect(400);
    expect(res.body.success).toBe(false);
  });

  it("returns 409 when already completed", async () => {
    const { TaskCompletion } = await import("../models/TaskCompletion.mjs");
    TaskCompletion.findOne.mockResolvedValueOnce({ taskId: "opsec-setup" });
    const res = await request(testApp)
      .post("/api/progress/tasks/opsec-setup/complete")
      .send({ answer: "anything" })
      .expect(409);
    expect(res.body.success).toBe(false);
  });

  it("returns the dns-recon short description message", async () => {
    const res = await request(testApp)
      .post("/api/progress/tasks/dns-recon/complete")
      .send({ description: "short" })
      .expect(400);
    expect(res.body.error).toBe("Your description needs at least 10 characters.");
  });

  it("returns the footprint map short description message", async () => {
    const res = await request(testApp)
      .post("/api/progress/tasks/day2-footprint-map/complete")
      .send({ description: "abc" })
      .expect(400);
    expect(res.body.error).toBe("Your footprint map needs at least 40 characters describing what you found.");
  });
});
