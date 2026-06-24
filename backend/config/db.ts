import mongoose from "mongoose";

/**
 * Establishes a connection to the MongoDB Instance
 */
export const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/chitkara_challenge";
    
    mongoose.set("strictQuery", true);
    await mongoose.connect(mongoURI);
    
    console.log("🍃 MongoDB Database connected successfully.");
  } catch (error) {
    console.error("❌ MongoDB connection failure:", error);
    process.exit(1);
  }
};
