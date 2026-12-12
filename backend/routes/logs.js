const express = require("express");
const mongoose = require("mongoose");
const { z } = require("zod");
const Task = require("../models/Task");
const ExecutionLog = require("../models/ExecutionLog");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const logEntrySchema = z.object({
  step_number: z.number().int().nullable().optional(),
  action: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["started", "success", "failed"]).optional(),
  output: z.string().optional(),
  screenshotUrl: z.string().nullable().optional(),
  timestamp: z.string().optional(),
});

const createLogsSchema = z.object({
  taskId: z.string().min(1),
  logs: z.array(logEntrySchema).min(1),
});

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const { taskId } = req.query;
    if (!taskId || !mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ message: "Valid taskId query parameter is required." });
    }

    const task = await Task.findOne({ _id: taskId, userId: req.userId }).lean();
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    const logs = await ExecutionLog.find({ taskId })
      .sort({ step_number: 1, timestamp: 1 })
      .lean();

    return res.json({ logs });
  } catch (err) {
    return next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const parsed = createLogsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || "Invalid execution log payload.",
      });
    }

    const { taskId, logs } = parsed.data;
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ message: "Invalid taskId." });
    }

    const task = await Task.findOne({ _id: taskId, userId: req.userId }).lean();
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    const docs = logs.map((entry) => ({
      taskId,
      step_number: entry.step_number ?? null,
      action: entry.action,
      description: entry.description || "",
      status: entry.status || "started",
      output: entry.output || "",
      screenshotUrl: entry.screenshotUrl || null,
      timestamp: entry.timestamp ? new Date(entry.timestamp) : new Date(),
    }));

    const inserted = await ExecutionLog.insertMany(docs);
    return res.status(201).json({ logs: inserted });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
