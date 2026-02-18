"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfile = void 0;
const streamifier_1 = __importDefault(require("streamifier"));
const cloudinary_1 = __importDefault(require("../config/cloudinary"));
const prisma_1 = require("../config/prisma");
const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body;
        // Get existing user first
        const existingUser = await prisma_1.prisma.user.findUnique({
            where: { id: req.userId },
        });
        if (!existingUser) {
            return res.status(404).json({ message: "User not found" });
        }
        let avatarUrl;
        if (req.file) {
            // ---------------------------
            // DELETE OLD AVATAR
            // ---------------------------
            if (existingUser.avatar) {
                try {
                    const urlParts = existingUser.avatar.split("/");
                    const fileName = urlParts[urlParts.length - 1];
                    const publicId = `MELO/avatars/${fileName.split(".")[0]}`;
                    await cloudinary_1.default.uploader.destroy(publicId);
                }
                catch (err) {
                    console.log("Old avatar delete skipped");
                }
            }
            // ---------------------------
            // UPLOAD NEW AVATAR
            // ---------------------------
            const streamUpload = () => new Promise((resolve, reject) => {
                const stream = cloudinary_1.default.uploader.upload_stream({ folder: "MELO/avatars" }, (error, result) => {
                    if (result)
                        resolve(result.secure_url);
                    else
                        reject(error);
                });
                streamifier_1.default.createReadStream(req.file.buffer).pipe(stream);
            });
            avatarUrl = await streamUpload();
        }
        // ---------------------------
        // UPDATE USER
        // ---------------------------
        const user = await prisma_1.prisma.user.update({
            where: { id: req.userId },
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
    }
    catch (error) {
        console.error("UPDATE PROFILE ERROR:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.updateProfile = updateProfile;
