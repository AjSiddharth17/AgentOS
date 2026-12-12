const express = require("express");
const mongoose = require("mongoose");
const { z } = require("zod");
const Task = require("../models/Task");
const ExecutionLog = require("../models/ExecutionLog");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const TASK_STATUSES = [
  "pending",
  "planning",
  "running",
  "waiting_approval",
  "completed",
  "failed",
  "cancelled",
];

const createTaskSchema = z.object({
  instruction: z.string().trim().min(1, "Instruction is required."),
  status: z.enum(TASK_STATUSES).optional(),
  plan: z.array(z.any()).optional(),
  task_summary: z.string().optional(),
});

const updateTaskSchema = z.object({
  status: z.enum(TASK_STATUSES).optional(),
  plan: z.array(z.any()).optional(),
  task_summary: z.string().optional(),
  completedAt: z.string().nullable().optional(),
});

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.json({ tasks });
  } catch (err) {
    return next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || "Invalid task payload.",
      });
    }

    const task = await Task.create({
      userId: req.userId,
      instruction: parsed.data.instruction,
      status: parsed.data.status || "pending",
      plan: parsed.data.plan || [],
      task_summary: parsed.data.task_summary || "",
    });

    return res.status(201).json({ task });
  } catch (err) {
    return next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID." });
    }

    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || "Invalid task update payload.",
      });
    }

    const updateFields = {};
    if (parsed.data.status !== undefined) updateFields.status = parsed.data.status;
    if (parsed.data.plan !== undefined) updateFields.plan = parsed.data.plan;
    if (parsed.data.task_summary !== undefined) {
      updateFields.task_summary = parsed.data.task_summary;
    }
    if (parsed.data.completedAt !== undefined) {
      updateFields.completedAt = parsed.data.completedAt
        ? new Date(parsed.data.completedAt)
        : null;
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updateFields },
      { returnDocument: "after" }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("task:updated", { taskId: task._id, status: task.status });
    }

    return res.json({ task });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID." });
    }

    const deleted = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Task not found." });
    }

    await ExecutionLog.deleteMany({ taskId: deleted._id });
    return res.json({ deleted: true, taskId: deleted._id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
