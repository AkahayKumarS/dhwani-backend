import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import {
  createPlaylist,
  getPlaylists,
  addSongToPlaylist,
  removeSongFromPlaylist,
  deletePlaylist,
} from "../controllers/playlist.controller";

const router = Router();

router.post("/", protect, createPlaylist);
router.get("/", protect, getPlaylists);
router.post("/add-song", protect, addSongToPlaylist);
router.post("/remove-song", protect, removeSongFromPlaylist);
router.delete("/:id", protect, deletePlaylist);

export default router;
