"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unlikeSong = exports.getFavorites = exports.likeSong = void 0;
const prisma_1 = require("../config/prisma");
/**
 * LIKE SONG
 */
const likeSong = async (req, res) => {
    try {
        const { songId } = req.body;
        if (!songId) {
            return res.status(400).json({ message: "songId is required" });
        }
        // ensure favorite document exists
        let favorite = await prisma_1.prisma.favorite.findUnique({
            where: { userId: req.userId },
        });
        if (!favorite) {
            favorite = await prisma_1.prisma.favorite.create({
                data: {
                    userId: req.userId,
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
        const updated = await prisma_1.prisma.favorite.update({
            where: { userId: req.userId },
            data: {
                songIds: { push: songId },
                totalFavorites: { increment: 1 },
            },
        });
        res.json(updated);
    }
    catch (error) {
        console.error("LIKE SONG ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.likeSong = likeSong;
/**
 * GET FAVORITES
 */
const getFavorites = async (req, res) => {
    try {
        const favorite = await prisma_1.prisma.favorite.findUnique({
            where: { userId: req.userId },
        });
        res.json(favorite || { songIds: [], totalFavorites: 0 });
    }
    catch (error) {
        console.error("GET FAVORITES ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.getFavorites = getFavorites;
/**
 * UNLIKE SONG
 */
const unlikeSong = async (req, res) => {
    try {
        const { songId } = req.body;
        const favorite = await prisma_1.prisma.favorite.findUnique({
            where: { userId: req.userId },
        });
        if (!favorite) {
            return res.json({ message: "No favorites found" });
        }
        const updatedSongs = favorite.songIds.filter((id) => id !== songId);
        const updated = await prisma_1.prisma.favorite.update({
            where: { userId: req.userId },
            data: {
                songIds: updatedSongs,
                totalFavorites: updatedSongs.length,
            },
        });
        res.json(updated);
    }
    catch (error) {
        console.error("UNLIKE SONG ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.unlikeSong = unlikeSong;
