import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../types/auth-request";

/**
 * LIKE SONG
 */
export const likeSong = async (req: AuthRequest, res: Response) => {
  try {
    const { songId } = req.body;

    if (!songId) {
      return res.status(400).json({ message: "songId is required" });
    }

    // ensure favorite document exists
    let favorite = await prisma.favorite.findUnique({
      where: { userId: req.userId! },
    });

    if (!favorite) {
      favorite = await prisma.favorite.create({
        data: {
          userId: req.userId!,
          songIds: [songId],
          totalFavorites: 1,
        },
      });

      return res.status(201).json(favorite);
    }

    // avoid duplicates
    if (favorite.songIds.includes(songId)) {
      return res.json(favorite);
    }

    const updated = await prisma.favorite.update({
      where: { userId: req.userId! },
      data: {
        songIds: { push: songId },
        totalFavorites: { increment: 1 },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("LIKE SONG ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * GET FAVORITES
 */
export const getFavorites = async (req: AuthRequest, res: Response) => {
  try {
    const favorite = await prisma.favorite.findUnique({
      where: { userId: req.userId! },
    });

    res.json(favorite || { songIds: [], totalFavorites: 0 });
  } catch (error) {
    console.error("GET FAVORITES ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * UNLIKE SONG
 */
export const unlikeSong = async (req: AuthRequest, res: Response) => {
  try {
    const { songId } = req.body;

    const favorite = await prisma.favorite.findUnique({
      where: { userId: req.userId! },
    });

    if (!favorite) {
      return res.json({ message: "No favorites found" });
    }

    const updatedSongs = favorite.songIds.filter((id) => id !== songId);

    const updated = await prisma.favorite.update({
      where: { userId: req.userId! },
      data: {
        songIds: updatedSongs,
        totalFavorites: updatedSongs.length,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("UNLIKE SONG ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
