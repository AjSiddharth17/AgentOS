const connectDB = require("./db");

const User = require("../models/User");
const Task = require("../models/Task");
const ExecutionLog = require("../models/ExecutionLog");
const File = require("../models/File");

const createCollections = async () => {

    try {
        await connectDB();

        await Promise.all([
            User.createCollection(),
            Task.createCollection(),
            ExecutionLog.createCollection(),
            File.createCollection()
        ]);

        console.log("All collections created successfully!");

        process.exit(0);

    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

createCollections();