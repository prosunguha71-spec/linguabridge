// Simple in-memory limit per logged-in user (resets when the server restarts)
export default function rateLimit({ max, windowMs, message }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const recent = (hits.get(req.user.id) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      return res.status(429).json({ error: message || "Too many requests. Slow down." });
    }
    recent.push(now);
    hits.set(req.user.id, recent);
    next();
  };
}
