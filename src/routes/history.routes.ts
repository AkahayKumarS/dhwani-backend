import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import {
  addPlayHistory,
  getPlayHistory,
  clearPlayHistory,
} from "../controllers/history.controller";

const router = Router();

router.post("/", protect, addPlayHistory);
router.get("/", protect, getPlayHistory);
router.delete("/", protect, clearPlayHistory);

export default router;
