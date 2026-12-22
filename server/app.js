import express from "express";
import cors from "cors";
import "dotenv/config"; // keep above the route imports so .env is loaded first
import voiceTestRoutes from "./routes/voiceTest.routes.js";
import matchRoutes from "./routes/match.routes.js";
import translateRoutes from "./routes/translate.routes.js";
import ratingRoutes from "./routes/rating.routes.js";
import callRoutes from "./routes/call.routes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();
const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((o) => o.trim());
app.use(cors({ origin: origins }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/voice-test", voiceTestRoutes);
app.use("/api/match", matchRoutes);
app.use("/api/translate", translateRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/call", callRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
