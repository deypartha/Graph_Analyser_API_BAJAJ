import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import bfhlRouter from "./routes/bfhlRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB Database Instance
connectDB();

// Global Middleware Configs
app.use(cors());
app.use(express.json());

// Main REST API Mount
app.use("/bfhl", bfhlRouter);

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Chitkara Assessment MERN Backend Engine",
    timestamp: new Date()
  });
});

// Boot the listener
app.listen(PORT, () => {
  console.log(`🚀 MERN Backend Engine listening successfully at: http://localhost:${PORT}`);
});
