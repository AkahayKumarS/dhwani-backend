import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../types/auth-request";
import cloudinary from "../config/cloudinary";
import streamifier from "streamifier";

export const uploadSong = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "video", // required for audio
        folder: "MELO/songs",
      },
      async (error, result) => {
        if (error || !result) {
          return res.status(500).json({ message: "Upload failed" });
        }

        const song = await prisma.song.create({
          data: {
            title: req.body.title || "Unknown",
            artist: req.body.artist || "Unknown",
            durationInSeconds: Number(req.body.durationInSeconds || 0),
            filePath: result.secure_url,
            uploadedBy: req.userId!,
            lastModifiedBy: req.userId!,
            fileSize: req.file!.size,
            mimeType: req.file!.mimetype,
            tags: [],
          },
        });

        res.status(201).json(song);
      },
    );

    streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
  } catch (error) {
    console.error("UPLOAD ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
