import { Router } from "express";
import authCheck from "../middleware/authCheck.js";
import { supabaseAdmin } from "../services/supabaseAdmin.js";
import { ratingStats, hasConversation } from "../services/ratings.js";
import { isUuid } from "../utils/validate.js";

const router = Router();
const REASONS = ["spam", "abuse", "fake_teacher", "other"];

// Average, count, and my own rating of this person
router.get("/:userId", authCheck, async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!isUuid(userId)) return res.status(400).json({ error: "Invalid user." });
    const stats = (await ratingStats([userId])).get(userId);
    const { data: mine, error } = await supabaseAdmin
      .from("ratings").select("stars").eq("rater_id", req.user.id).eq("rated_id", userId).maybeSingle();
    if (error) throw error;
    res.json({ average: stats?.average ?? null, count: stats?.count ?? 0, mine: mine?.stars ?? 0 });
  } catch (err) {
    next(err);
  }
});

router.post("/", authCheck, async (req, res, next) => {
  try {
    const { ratedId } = req.body ?? {};
    const stars = Number(req.body?.stars);
    if (!isUuid(ratedId) || ratedId === req.user.id || !Number.isInteger(stars) || stars < 1 || stars > 5) {
      return res.status(400).json({ error: "Choose 1 to 5 stars for another person." });
    }
    if (!(await hasConversation(req.user.id, ratedId))) {
      return res.status(403).json({ error: "You can rate someone after you have both sent messages." });
    }
    const { error } = await supabaseAdmin
      .from("ratings")
      .upsert({ rater_id: req.user.id, rated_id: ratedId, stars }, { onConflict: "rater_id,rated_id" });
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post("/report", authCheck, async (req, res, next) => {
  try {
    const { reportedId, reason } = req.body ?? {};
    if (!isUuid(reportedId) || reportedId === req.user.id || !REASONS.includes(reason)) {
      return res.status(400).json({ error: "Choose a reason for the report." });
    }
    const { error } = await supabaseAdmin
      .from("reports").insert({ reporter_id: req.user.id, reported_id: reportedId, reason });
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
