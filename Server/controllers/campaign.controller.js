const { ObjectId } = require("mongodb");
const client = require("../config/db");
const { uploadImageBuffer } = require("../services/mediaStorage");

const campaignCollection = client
  .db("e_cormmerce")
  .collection("campaigns");

const userCollection = client
  .db("e_cormmerce")
  .collection("users");

const VALID_SPOTS = new Set(["hero", "banner-1", "banner-2"]);

const ensureAdmin = async (req, res) => {
  const email = req.user?.email;
  if (!email) {
    res.status(401).send({ message: "unauthorized access" });
    return false;
  }

  const dbUser = await userCollection.findOne({ email });
  if (dbUser?.role?.toLowerCase() !== "admin") {
    res.status(403).send({ message: "forbidden access" });
    return false;
  }

  return true;
};

/* =====================
   GET ACTIVE CAMPAIGNS (PUBLIC)
===================== */
exports.getActiveCampaigns = async (req, res) => {
  try {
    const { spot } = req.query;
    const query = { isActive: true };

    if (spot && VALID_SPOTS.has(spot)) {
      query.spot = spot;
    }

    const campaigns = await campaignCollection
      .find(query)
      .sort({ order: 1, _id: -1 })
      .toArray();

    res.send(campaigns);
  } catch (error) {
    console.error("Get active campaigns error:", error);
    res.status(500).send({ message: "Failed to load campaigns" });
  }
};

/* =====================
   GET ALL CAMPAIGNS (ADMIN)
===================== */
exports.getAllCampaignsAdmin = async (req, res) => {
  try {
    if (!(await ensureAdmin(req, res))) return;

    const { spot } = req.query;
    const query = {};

    if (spot && VALID_SPOTS.has(spot)) {
      query.spot = spot;
    }

    const campaigns = await campaignCollection
      .find(query)
      .sort({ spot: 1, order: 1, _id: -1 })
      .toArray();

    res.send(campaigns);
  } catch (error) {
    console.error("Get admin campaigns error:", error);
    res.status(500).send({ message: "Failed to load campaigns" });
  }
};

/* =====================
   UPLOAD CAMPAIGN BANNER IMAGE (ADMIN)
===================== */
exports.uploadCampaignImage = async (req, res) => {
  try {
    if (!(await ensureAdmin(req, res))) return;

    if (!req.file?.buffer) {
      return res.status(400).send({ message: "Banner image file is required" });
    }

    const imageUrl = await uploadImageBuffer({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      filename: req.file.originalname,
      req,
    });

    res.send({ imageUrl });
  } catch (error) {
    console.error("Upload campaign image error:", error);
    res.status(500).send({
      message: error.message || "Failed to upload banner image",
    });
  }
};

/* =====================
   ADD CAMPAIGN (ADMIN)
===================== */
exports.addCampaign = async (req, res) => {
  try {
    if (!(await ensureAdmin(req, res))) return;

    const { title = "", spot, imageUrl, link = "", isActive = true, order = 0 } = req.body;

    if (!imageUrl?.trim() || !VALID_SPOTS.has(spot)) {
      return res.status(400).send({
        message: "Valid campaign spot and image URL are required",
      });
    }

    const doc = {
      title: String(title || "").trim() || "CrowdShelf Promo Banner",
      spot,
      imageUrl: imageUrl.trim(),
      link: typeof link === "string" ? link.trim() : "",
      isActive: Boolean(isActive),
      order: Number(order) || 0,
      createdAt: new Date().toISOString(),
    };

    const result = await campaignCollection.insertOne(doc);
    res.status(201).send(result);
  } catch (error) {
    console.error("Add campaign error:", error);
    res.status(500).send({ message: "Failed to add campaign banner" });
  }
};

/* =====================
   UPDATE CAMPAIGN (ADMIN)
===================== */
exports.updateCampaign = async (req, res) => {
  try {
    if (!(await ensureAdmin(req, res))) return;

    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid campaign ID" });
    }

    const updates = {};
    const { title, spot, imageUrl, link, isActive, order } = req.body;

    if (typeof title === "string" && title.trim()) {
      updates.title = title.trim();
    }
    if (spot !== undefined) {
      if (!VALID_SPOTS.has(spot)) {
        return res.status(400).send({ message: "Invalid campaign spot" });
      }
      updates.spot = spot;
    }
    if (typeof imageUrl === "string" && imageUrl.trim()) {
      updates.imageUrl = imageUrl.trim();
    }
    if (typeof link === "string") {
      updates.link = link.trim();
    }
    if (typeof isActive === "boolean") {
      updates.isActive = isActive;
    }
    if (order !== undefined && !Number.isNaN(Number(order))) {
      updates.order = Number(order);
    }

    updates.updatedAt = new Date().toISOString();

    const result = await campaignCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Campaign not found" });
    }

    res.send(result);
  } catch (error) {
    console.error("Update campaign error:", error);
    res.status(500).send({ message: "Failed to update campaign" });
  }
};

/* =====================
   DELETE CAMPAIGN (ADMIN)
===================== */
exports.deleteCampaign = async (req, res) => {
  try {
    if (!(await ensureAdmin(req, res))) return;

    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid campaign ID" });
    }

    const result = await campaignCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Campaign not found" });
    }

    res.send(result);
  } catch (error) {
    console.error("Delete campaign error:", error);
    res.status(500).send({ message: "Failed to delete campaign" });
  }
};
