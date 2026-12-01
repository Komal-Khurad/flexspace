const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured.");
    }

    console.log("[Database] Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("[Database] Connected to MongoDB Atlas Cloud Database.");
  } catch (error) {
    console.error(`[Database Error] Failed to connect to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
