import { Router } from "express";
import authCheck from "../middleware/authCheck.js";
import upload from "../middleware/upload.js";
import { getPrompt, submitVoiceTest } from "../controllers/voiceTest.controller.js";

const router = Router();
router.get("/prompt", authCheck, getPrompt);
router.post("/", authCheck, upload, submitVoiceTest); // login check first, then accept audio

export default router;
