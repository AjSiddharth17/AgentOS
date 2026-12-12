const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    instruction: {
        type: String,
        required: true
    },

    task_summary: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: [
            "pending",
            "planning",
            "running",
            "scheduled",
            "waiting_approval",
            "completed",
            "failed",
            "cancelled"
        ],
        default: "pending"
    },

    scheduledAt: {
        type: Date,
        default: null
    },

    plan: {
        type: Array,
        default: []
    },

    createdAt: {
        type: Date,
        default: Date.now
    },

    completedAt: {
        type: Date,
        default: null
    }
});

module.exports = mongoose.model("Task", taskSchema);