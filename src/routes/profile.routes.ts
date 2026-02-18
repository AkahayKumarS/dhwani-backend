import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import { getProfileStats } from "../controllers/profile.controller";

const router = Router();

router.get("/stats", protect, getProfileStats);

export default router;
