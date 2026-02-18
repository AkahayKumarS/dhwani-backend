"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSettings = exports.getSettings = void 0;
const prisma_1 = require("../config/prisma");
/**
 * GET USER SETTINGS
 */
const getSettings = async (req, res) => {
    try {
        let settings = await prisma_1.prisma.userSettings.findUnique({
            where: { userId: req.userId },
        });
        // auto-create settings if not exists
        if (!settings) {
            settings = await prisma_1.prisma.userSettings.create({
                data: {
                    userId: req.userId,
                },
            });
        }
        res.json(settings);
    }
    catch (error) {
        console.error("GET SETTINGS ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.getSettings = getSettings;
/**
 * UPDATE USER SETTINGS
 */
const updateSettings = async (req, res) => {
    try {
        const data = req.body;
        const settings = await prisma_1.prisma.userSettings.upsert({
            where: { userId: req.userId },
            update: data,
            create: {
                userId: req.userId,
                ...data,
            },
        });
        res.json(settings);
    }
    catch (error) {
        console.error("UPDATE SETTINGS ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.updateSettings = updateSettings;
