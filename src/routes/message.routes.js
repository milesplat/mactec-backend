import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getChatHistory, 
         getConversations, 
         getUnreadMessageCount, 
         markMessagesAsSeen, 
         sendMessage } from "../controllers/message.controller.js";

const router = express.Router();

router.post("/send/:receiverId", protectRoute, sendMessage);
router.get("/history/:conversationId", protectRoute, getChatHistory);
router.get("/conversations", protectRoute, getConversations);
router.get(
  "/unread-count",
  protectRoute,
  getUnreadMessageCount
);
router.put("/seen/:otherUserId", protectRoute, markMessagesAsSeen);

export default router;