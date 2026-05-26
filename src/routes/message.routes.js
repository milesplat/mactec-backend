import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getChatHistory, 
         getConversations, 
         markMessagesAsSeen, 
         sendMessage } from "../controllers/message.controller.js";

const router = express.Router();

router.post("/send/:receiverId", protectRoute, sendMessage);
router.get("/history/:receiverId", protectRoute, getChatHistory);
router.get("/conversations", protectRoute, getConversations);
router.put("/seen/:otherUserId", protectRoute, markMessagesAsSeen);

export default router;