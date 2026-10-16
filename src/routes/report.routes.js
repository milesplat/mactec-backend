
import express from "express";

import {
  createReport,
  getReports,
  deleteReportedPost,
} from "../controllers/report.controller.js";

import { protectRoute } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { authorizeAdmin } from "../middleware/authorizeAdmin.js";

const router = express.Router();

// Normal users can submit reports.
router.post("/", protectRoute, createReport);

// Only your designated admin can view and delete reported posts.
router.get(
  "/",
  protectRoute,
  authorizeRoles("admin"),
  authorizeAdmin,
  getReports,
);

router.delete(
  "/post/:postId",
  protectRoute,
  authorizeRoles("admin"),
  authorizeAdmin,
  deleteReportedPost,
);

export default router;
