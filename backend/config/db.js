
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// Load .env from the backend folder
dotenv.config({
    path: path.resolve(__dirname, "../.env")
});

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGO_URI;

        if (!mongoURI) {
            throw new Error("MONGO_URI not found. Check backend/.env");
        }

        await mongoose.connect(mongoURI);

        console.log("MongoDB Connected Successfully");
    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
