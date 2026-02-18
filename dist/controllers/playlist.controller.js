"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePlaylist = exports.removeSongFromPlaylist = exports.addSongToPlaylist = exports.getPlaylists = exports.createPlaylist = void 0;
const prisma_1 = require("../config/prisma");
/**
 * CREATE PLAYLIST
 */
const createPlaylist = async (req, res) => {
    try {
        const { name, description, color, isPublic } = req.body;
        const playlist = await prisma_1.prisma.playlist.create({
            data: {
                name,
                description,
                color,
                isPublic: isPublic ?? false,
                userId: req.userId,
                songIds: [],
                sharedWith: [],
                totalSongs: 0,
                totalDuration: 0,
            },
        });
        res.status(201).json(playlist);
    }
    catch (error) {
        console.error("CREATE PLAYLIST ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.createPlaylist = createPlaylist;
/**
 * GET USER PLAYLISTS
 */
const getPlaylists = async (req, res) => {
    try {
        const playlists = await prisma_1.prisma.playlist.findMany({
            where: {
                userId: req.userId,
            },
            orderBy: { createdAt: "desc" },
        });
        res.json(playlists);
    }
    catch (error) {
        console.error("GET PLAYLIST ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.getPlaylists = getPlaylists;
/**
 * ADD SONG TO PLAYLIST
 */
const addSongToPlaylist = async (req, res) => {
    try {
        const { playlistId, songId } = req.body;
        const playlist = await prisma_1.prisma.playlist.update({
            where: { id: playlistId },
            data: {
                songIds: { push: songId },
                totalSongs: { increment: 1 },
            },
        });
        res.json(playlist);
    }
    catch (error) {
        console.error("ADD SONG PLAYLIST ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.addSongToPlaylist = addSongToPlaylist;
/**
 * REMOVE SONG FROM PLAYLIST
 */
const removeSongFromPlaylist = async (req, res) => {
    try {
        const { playlistId, songId } = req.body;
        const playlist = await prisma_1.prisma.playlist.findUnique({
            where: { id: playlistId },
        });
        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }
        const updatedSongs = playlist.songIds.filter((id) => id !== songId);
        const updatedPlaylist = await prisma_1.prisma.playlist.update({
            where: { id: playlistId },
            data: {
                songIds: updatedSongs,
                totalSongs: updatedSongs.length,
            },
        });
        res.json(updatedPlaylist);
    }
    catch (error) {
        console.error("REMOVE SONG ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.removeSongFromPlaylist = removeSongFromPlaylist;
/**
 * DELETE PLAYLIST
 */
const deletePlaylist = async (req, res) => {
    try {
        const idParam = req.params.id;
        if (!idParam || Array.isArray(idParam)) {
            return res.status(400).json({ message: "Invalid playlist ID" });
        }
        await prisma_1.prisma.playlist.delete({
            where: { id: idParam },
        });
        res.json({ message: "Playlist permanently deleted" });
    }
    catch (error) {
        console.error("DELETE PLAYLIST ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.deletePlaylist = deletePlaylist;
