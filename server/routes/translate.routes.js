import { Router } from "express";
import authCheck from "../middleware/authCheck.js";
import rateLimit from "../middleware/rateLimit.js";
import { translateText } from "../services/translate.js";
import { LANGUAGE_NAMES } from "../utils/prompts.js";

const NAMES = { ...LANGUAGE_NAMES, bn: "Bengali", hi: "Hindi" };

const router = Router();
const limit = rateLimit({
  max: 60,
  windowMs: 10 * 60 * 1000,
  message: "Too many translations. Wait a few minutes.",
});

router.post("/", authCheck, limit, async (req, res, next) => {
  try {
    const { text, to, from } = req.body ?? {};
    if (typeof text !== "string" || !text.trim() || text.length > 1000 || !NAMES[to]) {
      return res.status(400).json({ error: "Send text (up to 1000 characters) and a target language." });
    }
    res.json({ translation: await translateText(text, NAMES[to], NAMES[from]) });
  } catch (err) {
    next(err);
  }
});

export default router;
