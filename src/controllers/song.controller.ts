import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../types/auth-request";
import cloudinary from "../config/cloudinary";
import { UploadApiResponse } from "cloudinary";

/**
 * ADD SONG
 */
export const addSong = async (req: AuthRequest, res: Response) => {
  let uploadedFile: UploadApiResponse | null = null;

  try {
    const {
      title,
      artist,
      album,
      duration,
      durationInSeconds,
      genre,
      bitrate,
      tags,
      description,
      lyrics,
      coverColor,
    } = req.body;

    // ✅ Required metadata fields
    if (!title || !artist || !durationInSeconds) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    let filePath: string | "" = "";
    let fileSize: number | null = null;
    let mimeType: string | null = null;

    /* ================= OPTIONAL AUDIO UPLOAD ================= */

    if (req.file) {
      uploadedFile = (await cloudinary.uploader.upload_large(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
        {
          resource_type: "video",
          folder: "MELO/songs",
        },
      )) as UploadApiResponse;

      filePath = uploadedFile.secure_url;
      fileSize = req.file.size;
      mimeType = req.file.mimetype;
    }

    /* ================= DB INSERT ================= */

    const song = await prisma.song.create({
      data: {
        title,
        artist,
        album: album || null,
        genre: genre || null,
        duration: duration || null,
        durationInSeconds: Number(durationInSeconds),
        filePath, // ✅ can be null
        fileSize,
        mimeType,
        bitrate: bitrate || null,
        tags: typeof tags === "string" ? JSON.parse(tags) : [],
        description: description || null,
        lyrics: lyrics || null,
        coverArtUrl: null,
        coverColor: coverColor || null,
        uploadedBy: req.userId!,
        lastModifiedBy: req.userId!,
        isActive: true,
      },
    });

    return res.status(201).json(song);
  } catch (error) {
    console.error("ADD SONG ERROR:", error);

    /* ================= CLEANUP IF DB FAILS ================= */

    if (uploadedFile?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedFile.public_id, {
          resource_type: "video",
        });
        console.log("Rolled back uploaded file");
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError);
      }
    }

    return res.status(500).json({ message: "Upload failed" });
  }
};

/**
 * GET SONGS (only active songs uploaded by user)
 */
export const getSongs = async (req: AuthRequest, res: Response) => {
  try {
    const songs = await prisma.song.findMany({
      where: {
        // uploadedBy: req.userId,
        isActive: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(songs);
  } catch (error) {
    console.error("GET SONGS ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * DELETE SONG (soft delete)
 */
export const deleteSong = async (req: AuthRequest, res: Response) => {
  try {
    const idParam = req.params.id;

    if (!idParam || Array.isArray(idParam)) {
      return res.status(400).json({ message: "Invalid song ID" });
    }

    const id = idParam;

    await prisma.song.update({
      where: { id },
      data: {
        isActive: false,
        deletedAt: new Date(),
        deletedBy: req.userId!,
      },
    });

    res.json({ message: "Song deleted" });
  } catch (error) {
    console.error("DELETE SONG ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * UPDATE SONG (soft delete)
 */
export const updateSong = async (req: AuthRequest, res: Response) => {
  try {
    const idParam = req.params.id;

    if (!idParam || Array.isArray(idParam)) {
      return res.status(400).json({ message: "Invalid song ID" });
    }

    const id = idParam;

    const existingSong = await prisma.song.findUnique({
      where: { id },
    });

    if (!existingSong) {
      return res.status(404).json({ message: "Song not found" });
    }

    const { title, artist, album, duration, durationInSeconds, coverColor } =
      req.body;

    let updatedFilePath = existingSong.filePath;
    let fileSize = existingSong.fileSize;
    let mimeType = existingSong.mimeType;

    // If new audio file provided
    if (req.file) {
      const result = (await cloudinary.uploader.upload_large(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
        {
          resource_type: "video",
          folder: "MELO/songs",
        },
      )) as UploadApiResponse;

      updatedFilePath = result.secure_url;
      fileSize = req.file.size;
      mimeType = req.file.mimetype;
    }

    const updatedSong = await prisma.song.update({
      where: { id },
      data: {
        title,
        artist,
        album,
        duration,
        durationInSeconds: durationInSeconds
          ? Number(durationInSeconds)
          : existingSong.durationInSeconds,
        filePath: updatedFilePath,
        fileSize,
        mimeType,
        coverColor: coverColor || existingSong.coverColor,
        lastModifiedBy: req.userId!,
      },
    });

    res.json(updatedSong);
  } catch (error) {
    console.error("UPDATE SONG ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
