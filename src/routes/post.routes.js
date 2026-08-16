import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { createPost, 
         deletePost, 
         editPost, 
         getMediaUploadSignature, 
         getPosts, 
         getSavedPosts, 
         getSinglePost, 
         getUserPosts, 
         searchPosts, 
         toggleLike, 
         toggleSavePost} from "../controllers/post.controller.js";
import { optionalAuth } from "../middleware/optionalAuth.middleware.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

router.get("/", optionalAuth, getPosts);
router.put("/:postId/like", protectRoute, toggleLike);
router.get("/user/:userId", getUserPosts);
router.get("/search", searchPosts);
router.post("/", protectRoute, upload.array("media", 5), createPost);
router.get("/saved-posts", protectRoute, getSavedPosts);
router.put("/:postId/save", protectRoute, toggleSavePost);
router.get(
  "/media-upload-signature",
  protectRoute,
  getMediaUploadSignature
);
router.get("/:postId", optionalAuth, getSinglePost);
router.patch("/:postId", protectRoute,  upload.array("media", 5), editPost);
router.delete("/:postId", protectRoute, deletePost);

export default router;