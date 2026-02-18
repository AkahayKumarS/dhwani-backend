import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/upload.middleware";
import { uploadSong } from "../controllers/upload.controller";

const router = Router();

router.post("/", protect, upload.single("audio"), uploadSong);

export default router;
