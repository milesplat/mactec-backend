import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { createReport, getReports, reviewReport } from "../controllers/report.controller.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

router.post("/", protectRoute, createReport);

router.get("/", protectRoute, authorizeRoles("moderator", "admin"), getReports);

router.put("/:reportId/review", protectRoute, authorizeRoles("moderator", "admin"), reviewReport);

export default router;