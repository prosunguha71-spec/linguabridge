export default function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "Recording too large. Keep each answer under one minute." });
  }
  res.status(500).json({ error: "Something went wrong on the server. Try again." });
}
