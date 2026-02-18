import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../types/auth-request";

export const getProfileStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const songsCount = await prisma.song.count({
      where: { uploadedBy: userId },
    });

    const playlistsCount = await prisma.playlist.count({
      where: { userId },
    });

    const favorites = await prisma.favorite.findUnique({
      where: { userId },
    });

    res.json({
      songs: songsCount,
      playlists: playlistsCount,
      favorites: favorites?.totalFavorites ?? 0,
    });
  } catch (error) {
    console.error("PROFILE STATS ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
