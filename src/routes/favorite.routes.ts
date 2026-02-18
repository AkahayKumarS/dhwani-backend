import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import {
  likeSong,
  getFavorites,
  unlikeSong,
} from "../controllers/favorite.controller";

const router = Router();

router.post("/", protect, likeSong);
router.get("/", protect, getFavorites);
router.delete("/", protect, unlikeSong);

export default router;
