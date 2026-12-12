
const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({

    taskId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Task",
        required: true
    },

    filename: {
        type: String,
        required: true
    },

    fileType: {
        type: String,
        required: true
    },

    fileUrl: {
        type: String,
        required: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model("File", fileSchema);
