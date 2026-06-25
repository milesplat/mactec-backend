import express from "express";
import upload from "../middleware/upload.middleware.js";
import { uploadMedia } from "../controllers/upload.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post(
  "/",
  protectRoute,
  upload.array("media", 5),
  uploadMedia
);

export default router;