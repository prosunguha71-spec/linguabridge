import { Router } from "express";
import authCheck from "../middleware/authCheck.js";
import { findMatches } from "../services/matching.js";

const router = Router();

router.get("/", authCheck, async (req, res, next) => {
  try {
    res.json(await findMatches(req.user.id));
  } catch (err) {
    next(err);
  }
});

export default router;
