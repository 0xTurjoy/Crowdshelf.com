const router = require("express").Router();
const multer = require("multer");
const verifyToken = require("../middlewares/verifyToken");

const {
  getActiveCampaigns,
  getAllCampaignsAdmin,
  uploadCampaignImage,
  addCampaign,
  updateCampaign,
  deleteCampaign,
} = require("../controllers/campaign.controller");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

/* =====================
   CAMPAIGN BANNER ROUTES
===================== */

// Public: active homepage campaigns (supports ?spot=hero|banner-1|banner-2)
router.get("/campaigns", getActiveCampaigns);

// Admin: all campaigns including paused ones
router.get("/campaigns/admin", verifyToken, getAllCampaignsAdmin);

// Admin: upload banner image reliably (ImgBB + local fallback)
router.post(
  "/campaigns/upload",
  verifyToken,
  upload.single("image"),
  uploadCampaignImage
);

// Admin: create campaign banner
router.post("/campaigns", verifyToken, addCampaign);

// Admin: update / toggle campaign banner
router.patch("/campaigns/:id", verifyToken, updateCampaign);

// Admin: delete campaign banner
router.delete("/campaigns/:id", verifyToken, deleteCampaign);

module.exports = router;
