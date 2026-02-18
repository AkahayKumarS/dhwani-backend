import { Response } from "express";
import streamifier from "streamifier";
import cloudinary from "../config/cloudinary";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../types/auth-request";

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { name, email } = req.body;

    // Get existing user first
    const existingUser = await prisma.user.findUnique({
      where: { id: req.userId! },
    });

    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    let avatarUrl: string | undefined;

    if (req.file) {
      // ---------------------------
      // DELETE OLD AVATAR
      // ---------------------------
      if (existingUser.avatar) {
        try {
          const urlParts = existingUser.avatar.split("/");
          const fileName = urlParts[urlParts.length - 1];
          const publicId = `MELO/avatars/${fileName.split(".")[0]}`;

          await cloudinary.uploader.destroy(publicId);
        } catch (err) {
          console.log("Old avatar delete skipped");
        }
      }

      // ---------------------------
      // UPLOAD NEW AVATAR
      // ---------------------------
      const streamUpload = () =>
        new Promise<string>((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "MELO/avatars" },
            (error, result) => {
              if (result) resolve(result.secure_url);
              else reject(error);
            },
          );

          streamifier.createReadStream(req.file!.buffer).pipe(stream);
        });

      avatarUrl = await streamUpload();
    }

    // ---------------------------
    // UPDATE USER
    // ---------------------------
    const user = await prisma.user.update({
      where: { id: req.userId! },
      data: {
        name,
        email,
        ...(avatarUrl && { avatar: avatarUrl }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        isAdmin: true,
      },
    });

    res.json(user);
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
