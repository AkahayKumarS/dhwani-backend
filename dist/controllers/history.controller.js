"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearPlayHistory = exports.getPlayHistory = exports.addPlayHistory = void 0;
const prisma_1 = require("../config/prisma");
const addPlayHistory = async (req, res) => {
    try {
        const { songId } = req.body;
        if (!songId) {
            return res.status(400).json({ message: "SongId required" });
        }
        const userId = req.userId;
        const existingHistory = await prisma_1.prisma.playHistory.findUnique({
            where: { userId },
        });
        if (!existingHistory) {
            // First play → create new record
            await prisma_1.prisma.playHistory.create({
                data: {
                    userId,
                    songIds: [songId],
                },
            });
        }
        else {
            let songIds = existingHistory.songIds;
            // 1️⃣ Remove duplicate if exists
            songIds = songIds.filter((id) => id !== songId);
            // 2️⃣ Add new song at beginning
            songIds.unshift(songId);
            // 3️⃣ Keep only latest 5
            if (songIds.length > 5) {
                songIds = songIds.slice(0, 5);
            }
            await prisma_1.prisma.playHistory.update({
                where: { userId },
                data: { songIds },
            });
        }
        return res.status(200).json({ message: "History updated" });
    }
    catch (error) {
        console.error("Play history error:", error);
        return res.status(500).json({ message: "Failed to update history" });
    }
};
exports.addPlayHistory = addPlayHistory;
const getPlayHistory = async (req, res) => {
    try {
        const userId = req.userId;
        const history = await prisma_1.prisma.playHistory.findUnique({
            where: { userId },
        });
        if (!history || history.songIds.length === 0) {
            return res.json([]);
        }
        const songs = await prisma_1.prisma.song.findMany({
            where: {
                id: { in: history.songIds },
            },
        });
        // Preserve correct order
        const orderedSongs = history.songIds
            .map((id) => songs.find((s) => s.id === id))
            .filter(Boolean);
        return res.json(orderedSongs);
    }
    catch (error) {
        console.error("Fetch history error:", error);
        return res.status(500).json({ message: "Failed to fetch history" });
    }
};
exports.getPlayHistory = getPlayHistory;
/**
 * CLEAR PLAY HISTORY (OPTIONAL)
 * DELETE /api/history
 */
const clearPlayHistory = async (req, res) => {
    try {
        await prisma_1.prisma.playHistory.updateMany({
            where: { userId: req.userId },
            data: { songIds: [] },
        });
        res.json({ message: "Play history cleared" });
    }
    catch (error) {
        console.error("CLEAR HISTORY ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.clearPlayHistory = clearPlayHistory;
