import { Router } from "express";

import { protect } from "../middleware/auth.middleware";
import { getDashboardHandler } from "../controllers/dashboard.controller";

const router = Router();

router.get("/", protect, getDashboardHandler);

export default router;