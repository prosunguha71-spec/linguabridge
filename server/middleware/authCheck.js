import { supabaseAdmin } from "../services/supabaseAdmin.js";

export default async function authCheck(req, res, next) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ error: "Please log in first." });
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ error: "Your session expired. Log in again." });
    }
    req.user = data.user;
    next();
  } catch (err) {
    next(err);
  }
}
