const router = require("express").Router();
const multer = require("multer");
const verifyToken = require("../middlewares/verifyToken");
const verifyAdmin = require("../middlewares/verifyAdmin");

const {
  uploadSourceImage,
  analyzeProduct,
  cleanImage,
  extractProductFromUrl,
} = require("../controllers/aiProduct.controller");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

/* =====================
   ADMIN AI PRODUCT ROUTES
   Guarded by verifyToken + verifyAdmin
===================== */

router.post(
  "/api/admin/ai-product/upload-source",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  uploadSourceImage
);

router.post(
  "/api/admin/ai-product/analyze",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  analyzeProduct
);

router.post(
  "/api/admin/ai-product/clean-image",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  cleanImage
);

router.post(
  "/api/admin/ai-product/extract-url",
  verifyToken,
  verifyAdmin,
  extractProductFromUrl
);

module.exports = router;
