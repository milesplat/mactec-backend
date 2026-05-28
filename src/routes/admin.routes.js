import express from "express";

import {
  promoteModerator,
  removeModerator,
  banUser,
  unbanUser,
  deleteUser,
} from "../controllers/admin.controller.js";

import { protectRoute, } from "../middleware/auth.middleware.js";
import { authorizeRoles, } from "../middleware/role.middleware.js";

const router = express.Router();

router.use( protectRoute, authorizeRoles("admin"));
router.put( "/promote/:userId", promoteModerator);
router.put( "/remove-moderator/:userId", removeModerator);
router.put( "/ban/:userId", banUser);
router.put( "/unban/:userId", unbanUser);
router.delete( "/delete/:userId", deleteUser);

export default router;