"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSong = exports.deleteSong = exports.getSongs = exports.addSong = void 0;
const prisma_1 = require("../config/prisma");
const cloudinary_1 = __importDefault(require("../config/cloudinary"));
/**
 * ADD SONG
 */
const addSong = async (req, res) => {
    let uploadedFile = null;
    try {
        const { title, artist, album, duration, durationInSeconds, genre, bitrate, tags, description, lyrics, coverColor, } = req.body;
        // ✅ Required metadata fields
        if (!title || !artist || !durationInSeconds) {
            return res.status(400).json({ message: "Missing required fields" });
        }
        let filePath = "";
        let fileSize = null;
        let mimeType = null;
        /* ================= OPTIONAL AUDIO UPLOAD ================= */
        if (req.file) {
            uploadedFile = (await cloudinary_1.default.uploader.upload_large(`data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`, {
                resource_type: "video",
                folder: "MELO/songs",
            }));
            filePath = uploadedFile.secure_url;
            fileSize = req.file.size;
            mimeType = req.file.mimetype;
        }
        /* ================= DB INSERT ================= */
        const song = await prisma_1.prisma.song.create({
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
                uploadedBy: req.userId,
                lastModifiedBy: req.userId,
                isActive: true,
            },
        });
        return res.status(201).json(song);
    }
    catch (error) {
        console.error("ADD SONG ERROR:", error);
        /* ================= CLEANUP IF DB FAILS ================= */
        if (uploadedFile?.public_id) {
            try {
                await cloudinary_1.default.uploader.destroy(uploadedFile.public_id, {
                    resource_type: "video",
                });
                console.log("Rolled back uploaded file");
            }
            catch (cleanupError) {
                console.error("Cloudinary cleanup failed:", cleanupError);
            }
        }
        return res.status(500).json({ message: "Upload failed" });
    }
};
exports.addSong = addSong;
/**
 * GET SONGS (only active songs uploaded by user)
 */
const getSongs = async (req, res) => {
    try {
        const songs = await prisma_1.prisma.song.findMany({
            where: {
                // uploadedBy: req.userId,
                isActive: true,
            },
            orderBy: { createdAt: "desc" },
        });
        res.json(songs);
    }
    catch (error) {
        console.error("GET SONGS ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.getSongs = getSongs;
/**
 * DELETE SONG (soft delete)
 */
const deleteSong = async (req, res) => {
    try {
        const idParam = req.params.id;
        if (!idParam || Array.isArray(idParam)) {
            return res.status(400).json({ message: "Invalid song ID" });
        }
        const id = idParam;
        await prisma_1.prisma.song.update({
            where: { id },
            data: {
                isActive: false,
                deletedAt: new Date(),
                deletedBy: req.userId,
            },
        });
        res.json({ message: "Song deleted" });
    }
    catch (error) {
        console.error("DELETE SONG ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.deleteSong = deleteSong;
/**
 * UPDATE SONG (soft delete)
 */
const updateSong = async (req, res) => {
    try {
        const idParam = req.params.id;
        if (!idParam || Array.isArray(idParam)) {
            return res.status(400).json({ message: "Invalid song ID" });
        }
        const id = idParam;
        const existingSong = await prisma_1.prisma.song.findUnique({
            where: { id },
        });
        if (!existingSong) {
            return res.status(404).json({ message: "Song not found" });
        }
        const { title, artist, album, duration, durationInSeconds, coverColor } = req.body;
        let updatedFilePath = existingSong.filePath;
        let fileSize = existingSong.fileSize;
        let mimeType = existingSong.mimeType;
        // If new audio file provided
        if (req.file) {
            const result = (await cloudinary_1.default.uploader.upload_large(`data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`, {
                resource_type: "video",
                folder: "MELO/songs",
            }));
            updatedFilePath = result.secure_url;
            fileSize = req.file.size;
            mimeType = req.file.mimetype;
        }
        const updatedSong = await prisma_1.prisma.song.update({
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
                lastModifiedBy: req.userId,
            },
        });
        res.json(updatedSong);
    }
    catch (error) {
        console.error("UPDATE SONG ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.updateSong = updateSong;
