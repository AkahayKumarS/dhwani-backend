"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfileStats = void 0;
const prisma_1 = require("../config/prisma");
const getProfileStats = async (req, res) => {
    try {
        const userId = req.userId;
        const songsCount = await prisma_1.prisma.song.count({
            where: { uploadedBy: userId },
        });
        const playlistsCount = await prisma_1.prisma.playlist.count({
            where: { userId },
        });
        const favorites = await prisma_1.prisma.favorite.findUnique({
            where: { userId },
        });
        res.json({
            songs: songsCount,
            playlists: playlistsCount,
            favorites: favorites?.totalFavorites ?? 0,
        });
    }
    catch (error) {
        console.error("PROFILE STATS ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.getProfileStats = getProfileStats;
