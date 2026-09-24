import express from "express";

import { protectRoute } from "../middleware/auth.middleware.js";
import { getNotifications, 
         getUnreadNotificationCount, 
         markNotificationAsRead, 
         markNotificationsAsRead } from "../controllers/notification.controller.js";

const router = express.Router();

router.get("/", protectRoute, getNotifications);
router.get('/unread-count', protectRoute, getUnreadNotificationCount);
router.put("/read", protectRoute, markNotificationsAsRead);
router.put("/:notificationId/read", protectRoute, markNotificationAsRead);

export default router;