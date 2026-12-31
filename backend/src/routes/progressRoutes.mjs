import { Router } from "express";
import { requireAuth } from "../middleware/auth.mjs";
import { requireCsrf } from "../middleware/csrf.mjs";
import { DAY1_TASKS, DAY2_TASKS, computeSummary, gradeOpsecAnswer, verifyPortCheckEvidence, verifyDnsRecordsEvidence, verifyWhoisFootprintEvidence } from "../services/progressService.mjs";
import { TaskCompletion } from "../models/TaskCompletion.mjs";

const router = Router();

router.get("/summary", requireAuth, async (req, res) => {
  try {
    const summary = await computeSummary(req.user.sub);
    return res.json({ success: true, summary });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to fetch progress summary" });
  }
});

router.post("/tasks/:taskId/complete", requireAuth, requireCsrf, async (req, res) => {
  try {
    const ALL_TASKS = [...DAY1_TASKS, ...DAY2_TASKS];
    const task = ALL_TASKS.find((item) => item.taskId === req.params.taskId);
    if (!task) {
      return res.status(404).json({ success: false, error: "Unknown task", code: "unknown_task" });
    }

    const existing = await TaskCompletion.findOne({
      userId: req.user.sub,
      dayId: task.dayId,
      taskId: task.taskId,
    }).lean();

    if (existing) {
      return res.status(409).json({
        success: false,
        error: "Task already completed",
        code: "task_already_completed",
      });
    }

    const body = req.body || {};
    let evidence = null;

    if (task.taskId === "opsec-setup") {
      evidence = body.answer ?? body.evidence ?? null;
      const grade = gradeOpsecAnswer(evidence);
      if (!grade || !grade.passed) {
        const missingLabels = Array.isArray(grade?.missing)
          ? grade.missing.map((item) => item.label)
          : [];
        const message =
          missingLabels.length > 0
            ? `Your answer needs at least three of these: ${missingLabels.join(", ")}`
            : "Your answer needs at least three of these: a DNS leak test, encrypted DNS (DoH or DoT), a named resolver, a firewall rule, VPN or tunnel, IPv6 handling, an isolated VM";
        return res.status(400).json({
          success: false,
          error: message,
          code: "invalid_evidence",
          missing: missingLabels,
          message,
        });
      }
    } else if (task.taskId === "port-check") {
      evidence =
        body.evidence && typeof body.evidence === "object"
          ? body.evidence
          : {
              target: body.target,
              openPorts: body.openPorts,
              scannedAt: body.scannedAt,
            };

      const verification = await verifyPortCheckEvidence(req.user.sub, evidence);
      if (!verification.ok) {
        return res.status(400).json({
          success: false,
          error: verification.reason,
          code: "invalid_evidence",
        });
      }
    } else if (task.taskId === "day2-dns-records") {
      evidence =
        body.evidence && typeof body.evidence === "object"
          ? body.evidence
          : {
              target: body.target,
              nameServers: body.nameServers ?? body.nameservers ?? body.ns,
            };

      const verification = await verifyDnsRecordsEvidence(req.user.sub, evidence);
      if (!verification.ok) {
        return res.status(400).json({
          success: false,
          error: verification.reason,
          code: "invalid_evidence",
          expectedNameServers: verification.expectedNameServers,
          resolvedAddresses: verification.resolvedAddresses,
        });
      }
    } else if (task.taskId === "day2-whois-footprint") {
      evidence =
        body.evidence && typeof body.evidence === "object"
          ? body.evidence
          : {
              target: body.target,
              nameServers: body.nameServers ?? body.nameservers ?? body.ns,
              soaPrimary: body.soaPrimary ?? body.soa ?? body.primaryNameServer,
              mxExists: body.mxExists ?? body.mx ?? body.hasMx,
            };

      const verification = await verifyWhoisFootprintEvidence(req.user.sub, evidence);
      if (!verification.ok) {
        return res.status(400).json({
          success: false,
          error: verification.reason,
          code: "invalid_evidence",
          expectedNameServers: verification.expectedNameServers,
          expectedSoaPrimary: verification.expectedSoaPrimary,
          expectedMxExists: verification.expectedMxExists,
        });
      }
    } else if (task.taskId === "dns-recon" || task.taskId === "day2-footprint-map") {
      evidence = body.description ?? body.evidence ?? null;
      const text = String(evidence || "").trim();
      const minLength = task.taskId === "day2-footprint-map" ? 40 : 10;
      if (text.length < minLength) {
        const message =
          task.taskId === "day2-footprint-map"
            ? "Your footprint map needs at least 40 characters describing what you found."
            : "Your description needs at least 10 characters.";
        return res.status(400).json({
          success: false,
          error: message,
          code: "invalid_evidence",
        });
      }
      evidence = text;
    }

    await TaskCompletion.create({
      userId: req.user.sub,
      dayId: task.dayId,
      taskId: task.taskId,
      evidenceType: task.evidenceType,
      evidence,
      xp: task.xp,
      completedAt: new Date(),
    });

    const summary = await computeSummary(req.user.sub);
    return res.status(200).json({ success: true, summary });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({
        success: false,
        error: "Task already completed",
        code: "task_already_completed",
      });
    }
    return res.status(500).json({ success: false, error: "Failed to complete task" });
  }
});

export default router;
