import express from "express";
import { changeEmail, 
         changePassword, 
         completeProfile, 
         forgotPassword, 
         getMyProfile, 
         getSuggestedAccounts, 
         getUserProfile, 
         loginUser, 
         registerUser, 
         resetPassword, 
         searchUsers, 
         toggleFollow, 
         updateProfile,
         updateProfileName} from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protectRoute, getMyProfile);
router.put( "/complete-profile", protectRoute, completeProfile);
router.put("/update-profile", protectRoute, updateProfile);
router.put("/follow/:userId", protectRoute, toggleFollow);
router.get("/profile/:userId", getUserProfile);
router.get("/suggested-accounts", protectRoute, getSuggestedAccounts);
router.get("/search", searchUsers);
router.put("/change-password", protectRoute, changePassword);
router.put("/change-email", protectRoute, changeEmail);
router.put("/change-name", protectRoute, updateProfileName);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;