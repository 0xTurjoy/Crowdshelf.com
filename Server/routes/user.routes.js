const router = require("express").Router();
const multer = require("multer");
const verifyToken = require("../middlewares/verifyToken");
const verifyAdmin = require("../middlewares/verifyAdmin");
const {
  saveUser,
  getUserRole,
  getAllUsers,
  checkUserEmail,
  updateUserBlockStatus,
  getUserProfile,
  uploadAvatarImage,
  updateUserProfile,
} = require("../controllers/user.controller");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

/* =====================
   USER ROUTES
===================== */
router.post("/users/check-email", checkUserEmail);
router.get("/users/profile", verifyToken, getUserProfile);
router.patch("/users/profile", verifyToken, updateUserProfile);
router.post(
  "/users/upload-avatar",
  verifyToken,
  upload.single("image"),
  uploadAvatarImage
);

// Get all users (admin only)
router.get("/users", verifyToken, verifyAdmin, getAllUsers);

// Save user (if not exists)
router.post("/users/:email", saveUser);

// Get user role (admin / customer)
router.get("/users/role/:email", verifyToken, getUserRole);

// Block/unblock user (admin)
router.patch("/users/:id/block", verifyToken, updateUserBlockStatus);

module.exports = router;
