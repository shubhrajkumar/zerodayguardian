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

import { gradeOpsecAnswer, rankForXp, computeSummary, DAY1_TASKS, DAY2_TASKS, verifyPortCheckEvidence, verifyDnsRecordsEvidence, verifyWhoisFootprintEvidence } from "./progressService.mjs";
import { TaskCompletion } from "../models/TaskCompletion.mjs";

describe("progressService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("accepts a correct OPSEC answer", () => {
    const answer = "Disable systemd-resolved, use Quad9 encrypted DNS over TLS, block port 53 with iptables, test for IPv6 DNS leaks.";
    expect(gradeOpsecAnswer(answer).passed).toBe(true);
  });

  it("accepts DNS leak phrasing", () => {
    const answer = "I ran a dns leak test on ipleak.net and browserleaks, then enabled DoH with Cloudflare 1.1.1.1.";
    expect(gradeOpsecAnswer(answer).passed).toBe(true);
  });

  it("accepts VPN and firewall phrasing", () => {
    const answer = "Use WireGuard tunnel, ufw firewall rules, disable IPv6, and run the scan inside a VirtualBox VM.";
    expect(gradeOpsecAnswer(answer).passed).toBe(true);
  });

  it("accepts DoT and NextDNS phrasing", () => {
    const answer = "Set DNS over TLS with NextDNS, nftables, isolated VM, IPv6 disabled.";
    expect(gradeOpsecAnswer(answer).passed).toBe(true);
  });

  it("rejects a vague answer and returns missing labels", () => {
    const result = gradeOpsecAnswer("I will be careful online.");
    expect(result.passed).toBe(false);
    expect(result.missing.length).toBeGreaterThan(0);
    expect(result.missing[0]).toHaveProperty("label");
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

  it("defines three Day 2 tasks", () => {
    expect(DAY2_TASKS).toHaveLength(3);
  });

  it("accepts the correct DNS name servers for example.com", async () => {
    const result = await verifyDnsRecordsEvidence("user-1", {
      target: "example.com",
      nameServers: ["hera.ns.cloudflare.com", "elliott.ns.cloudflare.com"],
    });
    expect(result.ok).toBe(true);
  }, 15000);

  it("rejects wrong DNS name servers and names the expected ones", async () => {
    const result = await verifyDnsRecordsEvidence("user-1", {
      target: "example.com",
      nameServers: ["ns1.wrong.example"],
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("do not match DNS");
  }, 15000);

  it("fails whois when SOA is missing", async () => {
    const result = await verifyWhoisFootprintEvidence("user-1", {
      target: "example.com",
      nameServers: ["hera.ns.cloudflare.com", "elliott.ns.cloudflare.com"],
      mxExists: "yes",
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toBe("Enter the SOA primary name server");
  }, 15000);

  it("fails whois when SOA is wrong and names the expected primary", async () => {
    const result = await verifyWhoisFootprintEvidence("user-1", {
      target: "example.com",
      nameServers: ["hera.ns.cloudflare.com", "elliott.ns.cloudflare.com"],
      soaPrimary: "ns1.wrong.example",
      mxExists: "yes",
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("does not match DNS");
    expect(result.expectedSoaPrimary).toBe("elliott.ns.cloudflare.com");
  }, 15000);

  it("passes whois when all three answers are correct", async () => {
    const result = await verifyWhoisFootprintEvidence("user-1", {
      target: "example.com",
      nameServers: ["hera.ns.cloudflare.com", "elliott.ns.cloudflare.com"],
      soaPrimary: "elliott.ns.cloudflare.com",
      mxExists: "yes",
    });
    expect(result.ok).toBe(true);
  }, 15000);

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
