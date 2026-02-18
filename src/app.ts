import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/auth.routes";
import songRoutes from "./routes/song.routes";
import playlistRoutes from "./routes/playlist.routes";
import favoriteRoutes from "./routes/favorite.routes";
import historyRoutes from "./routes/history.routes";
import settingsRoutes from "./routes/settings.routes";
import uploadRoutes from "./routes/upload.routes";
import profileRoutes from "./routes/profile.routes";
import userRoutes from "./routes/user.routes";

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:4173", // local dev
      process.env.FRONTEND_URL as string, // production frontend
    ],
    credentials: true,
  }),
);

app.use(express.json());
app.use(morgan("dev"));

app.use("/api/auth", authRoutes);
app.use("/api/songs", songRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/user", userRoutes);

app.get("/", (_req, res) => {
  res.send("🎧 Dhwani Backend Running");
});

export default app;
