"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadSong = void 0;
const prisma_1 = require("../config/prisma");
const cloudinary_1 = __importDefault(require("../config/cloudinary"));
const streamifier_1 = __importDefault(require("streamifier"));
const uploadSong = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }
        const uploadStream = cloudinary_1.default.uploader.upload_stream({
            resource_type: "video", // required for audio
            folder: "MELO/songs",
        }, async (error, result) => {
            if (error || !result) {
                return res.status(500).json({ message: "Upload failed" });
            }
            const song = await prisma_1.prisma.song.create({
                data: {
                    title: req.body.title || "Unknown",
                    artist: req.body.artist || "Unknown",
                    durationInSeconds: Number(req.body.durationInSeconds || 0),
                    filePath: result.secure_url,
                    uploadedBy: req.userId,
                    lastModifiedBy: req.userId,
                    fileSize: req.file.size,
                    mimeType: req.file.mimetype,
                    tags: [],
                },
            });
            res.status(201).json(song);
        });
        streamifier_1.default.createReadStream(req.file.buffer).pipe(uploadStream);
    }
    catch (error) {
        console.error("UPLOAD ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.uploadSong = uploadSong;
