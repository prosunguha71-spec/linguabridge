import { Router } from "express";
import authCheck from "../middleware/authCheck.js";
import { getCallAccess } from "../services/daily.js";
import { isUuid } from "../utils/validate.js";

const router = Router();

router.post("/", authCheck, async (req, res, next) => {
  try {
    if (!process.env.DAILY_API_KEY) {
      return res.status(503).json({ error: "Calls are not set up yet. Add DAILY_API_KEY to server/.env." });
    }
    const { partnerId } = req.body ?? {};
    if (!isUuid(partnerId) || partnerId === req.user.id) {
      return res.status(400).json({ error: "Invalid call partner." });
    }
    const name = req.user.user_metadata?.full_name || "Learner";
    res.json(await getCallAccess(req.user.id, partnerId, name));
  } catch (err) {
    next(err);
  }
});

export default router;
