import express from "express";
import { getMyProfile, 
         getUserProfile, 
         loginUser, 
         registerUser, 
         searchUsers, 
         toggleFollow, 
         updateProfile} from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protectRoute, getMyProfile);
router.put("/update-profile", protectRoute, updateProfile);
router.put("/follow/:userId", protectRoute, toggleFollow);
router.get("/profile/:userId", getUserProfile);
router.get("/search", searchUsers);

export default router;