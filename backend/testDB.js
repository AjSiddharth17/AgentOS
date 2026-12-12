const connectDB = require("./config/db");
const User = require("./models/User");

const testDatabase = async () => {

    await connectDB();

    const user = await User.create({
        name: "Test User",
        email: "test@agentos.com",
        password: "temporary-hashed-password"
    });

    console.log("User created:", user._id);

    process.exit(0);
};

testDatabase();