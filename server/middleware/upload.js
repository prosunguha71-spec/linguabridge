import multer from "multer";

// Audio stays in memory, is sent to Whisper, and is never saved to disk.
export default multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 2 },
}).fields([
  { name: "reading", maxCount: 1 },
  { name: "speaking", maxCount: 1 },
]);
