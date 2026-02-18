import { Response } from "express";
import { prisma } from "../config/prisma";
import { AuthRequest } from "../types/auth-request";

/**
 * GET USER SETTINGS
 */
export const getSettings = async (req: AuthRequest, res: Response) => {
  try {
    let settings = await prisma.userSettings.findUnique({
      where: { userId: req.userId! },
    });

    // auto-create settings if not exists
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          userId: req.userId!,
        },
      });
    }

    res.json(settings);
  } catch (error) {
    console.error("GET SETTINGS ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * UPDATE USER SETTINGS
 */
export const updateSettings = async (req: AuthRequest, res: Response) => {
  try {
    const data = req.body;

    const settings = await prisma.userSettings.upsert({
      where: { userId: req.userId! },
      update: data,
      create: {
        userId: req.userId!,
        ...data,
      },
    });

    res.json(settings);
  } catch (error) {
    console.error("UPDATE SETTINGS ERROR:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
