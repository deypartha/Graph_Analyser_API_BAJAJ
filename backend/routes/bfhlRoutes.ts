import express from "express";
import { processGraphData } from "../controllers/bfhlController.js";

const router = express.Router();

/**
 * REST API Specification:
 * POST /bfhl
 */
router.post("/", processGraphData);

export default router;
