import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import {
  addSong,
  getSongs,
  deleteSong,
  updateSong,
} from "../controllers/song.controller";
import { upload } from "../middlewares/upload.middleware";

const router = Router();

router.post("/", protect, upload.single("audio"), addSong);
router.get("/", protect, getSongs);
router.delete("/:id", protect, deleteSong);
router.put("/:id", protect, upload.single("audio"), updateSong);

export default router;
