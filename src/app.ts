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

app.use("/auth", authRoutes);
app.use("/songs", songRoutes);
app.use("/playlists", playlistRoutes);
app.use("/favorites", favoriteRoutes);
app.use("/history", historyRoutes);
app.use("/settings", settingsRoutes);
app.use("/upload", uploadRoutes);
app.use("/profile", profileRoutes);
app.use("/user", userRoutes);

app.get("/", (_req, res) => {
  res.send("🎧 Dhwani Backend Running");
});

export default app;
