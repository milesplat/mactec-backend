import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { createPost, 
         getPosts, 
         getUserPosts, 
         searchPosts, 
         toggleLike, 
         toggleSavePost} from "../controllers/post.controller.js";
import { optionalAuth } from "../middleware/optionalAuth.middleware.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

router.post("/", protectRoute, createPost);
router.get("/", optionalAuth, getPosts);
router.put("/:postId/like", protectRoute, toggleLike);
router.get("/user/:userId", getUserPosts);
router.put("/:postId/save", protectRoute, toggleSavePost);
router.get("/search", searchPosts);
router.post("/", protectRoute, upload.array("media", 5), createPost);

export default router;