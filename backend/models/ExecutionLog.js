
const mongoose = require("mongoose");

const executionLogSchema = new mongoose.Schema({

    taskId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Task",
        required: true
    },

    step_number: {
        type: Number,
        default: null
    },

    action: {
        type: String,
        required: true
    },

    description: {
        type: String
    },

    status: {
        type: String,
        enum: ["started", "success", "failed"],
        default: "started"
    },

    output: {
        type: String,
        default: ""
    },

    screenshotUrl: {
        type: String,
        default: null
    },

    timestamp: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model(
    "ExecutionLog",
    executionLogSchema
);
