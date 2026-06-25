import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { createComment, 
         deleteComment, 
         getComments, 
         getReplies, 
         toggleCommentLike 
       } from "../controllers/comment.controller.js";

const router = express.Router();

router.post("/:postId", protectRoute, createComment);
router.get("/replies/:commentId", getReplies);
router.put("/:commentId/like", protectRoute, toggleCommentLike);
router.get("/:postId", getComments);
router.delete("/:commentId", protectRoute, deleteComment);

export default router;