import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../types/auth-request";

/**
 * CREATE PLAYLIST
 */
export const createPlaylist = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, color, isPublic } = req.body;

    const playlist = await prisma.playlist.create({
      data: {
        name,
        description,
        color,
        isPublic: isPublic ?? false,
        userId: req.userId!,
        songIds: [],
        sharedWith: [],
        totalSongs: 0,
        totalDuration: 0,
      },
    });

    res.status(201).json(playlist);
  } catch (error) {
    console.error("CREATE PLAYLIST ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * GET USER PLAYLISTS
 */
export const getPlaylists = async (req: AuthRequest, res: Response) => {
  try {
    const playlists = await prisma.playlist.findMany({
      where: {
        userId: req.userId,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(playlists);
  } catch (error) {
    console.error("GET PLAYLIST ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * ADD SONG TO PLAYLIST
 */
export const addSongToPlaylist = async (req: AuthRequest, res: Response) => {
  try {
    const { playlistId, songId } = req.body;

    const playlist = await prisma.playlist.update({
      where: { id: playlistId },
      data: {
        songIds: { push: songId },
        totalSongs: { increment: 1 },
      },
    });

    res.json(playlist);
  } catch (error) {
    console.error("ADD SONG PLAYLIST ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * REMOVE SONG FROM PLAYLIST
 */
export const removeSongFromPlaylist = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const { playlistId, songId } = req.body;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
    });

    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }

    const updatedSongs = playlist.songIds.filter((id) => id !== songId);

    const updatedPlaylist = await prisma.playlist.update({
      where: { id: playlistId },
      data: {
        songIds: updatedSongs,
        totalSongs: updatedSongs.length,
      },
    });

    res.json(updatedPlaylist);
  } catch (error) {
    console.error("REMOVE SONG ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * DELETE PLAYLIST
 */
export const deletePlaylist = async (req: AuthRequest, res: Response) => {
  try {
    const idParam = req.params.id;

    if (!idParam || Array.isArray(idParam)) {
      return res.status(400).json({ message: "Invalid playlist ID" });
    }

    await prisma.playlist.delete({
      where: { id: idParam },
    });

    res.json({ message: "Playlist permanently deleted" });
  } catch (error) {
    console.error("DELETE PLAYLIST ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
