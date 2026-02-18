import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import {
  getSettings,
  updateSettings,
} from "../controllers/settings.controller";

const router = Router();

router.get("/", protect, getSettings);
router.put("/", protect, updateSettings);

export default router;
