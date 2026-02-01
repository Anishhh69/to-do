import express from "express";
import {
  registerUser,
  loginUser,
  getUserProfile,
  logoutUser,
  getAllUsers,
  deleteUser,
  updateUserProfile,
  changePassword,
  updateUserStatus,
  updateUserRole,
} from "../controllers/user.controller.js";
import protect from "../middleware/auth.middleware.js";
import adminOnly from "../middleware/admin.middleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/profile", protect,getUserProfile);
router.get("/", protect, adminOnly, getAllUsers);
router.delete("/:id", protect, adminOnly, deleteUser);
router.put("/profile", protect, updateUserProfile);
router.put("/change-password", protect, changePassword);
router.put("/:id/status", protect,adminOnly,updateUserStatus);
router.put("/:id/role",protect,adminOnly,updateUserRole);



export default router;
