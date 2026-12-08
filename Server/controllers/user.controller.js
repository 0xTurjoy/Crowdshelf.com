const client = require("../config/db");
const { ObjectId } = require("mongodb");
const { uploadImageBuffer } = require("../services/mediaStorage");

/* =====================
   COLLECTIONS
===================== */
const db = client.db("e_cormmerce");
const userCollection = db.collection("users");
const cartCollection = db.collection("carts");
const wishlistCollection = db.collection("wishlists");
const orderCollection = db.collection("orders");

/* =====================
   SAVE USER
===================== */
exports.saveUser = async (req, res) => {
  try {
    const email = req.params.email;
    const user = req.body;

    const existingUser = await userCollection.findOne({ email });

    if (existingUser) {
      return res.status(200).send(existingUser);
    }

    // 🇧🇩 Bangladesh time
    const bdTime = new Date().toLocaleString("en-US", {
      timeZone: "Asia/Dhaka",
    });

    const result = await userCollection.insertOne({
      ...user,
      email,
      role: "customer",
      isBlocked: false,
      createdAt: bdTime,
    });

    res.status(201).send(result);

  } catch (error) {
    console.error("Save user error:", error);
    res.status(500).send({ message: "Failed to save user" });
  }
};

/* =====================
   GET USER ROLE
===================== */
exports.getUserRole = async (req, res) => {
  try {
    const email = req.params.email;

    const result = await userCollection.findOne({ email });

    res.send({ role: result?.role });

  } catch (error) {
    console.error("Get user role error:", error);
    res.status(500).send({ message: "Failed to get user role" });
  }
};



/* =====================
   GET ALL USERS
===================== */
exports.getAllUsers = async (req, res) => {
  try {
    const users = await userCollection.find().toArray();
    res.send(users);
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).send({ message: "Failed to get users" });
  }
};





/* =====================
   CHECK USER EMAIL EXISTS
===================== */
exports.checkUserEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).send({ exists: false, isBlocked: false });
    }

    const user = await userCollection.findOne({ email });

    if (user) {
      res.send({ exists: true, isBlocked: Boolean(user.isBlocked) });
    } else {
      res.send({ exists: false, isBlocked: false });
    }

  } catch (error) {
    console.error("Check email error:", error);
    res.status(500).send({ exists: false, isBlocked: false });
  }
};

/* =====================
   UPDATE USER BLOCK STATUS (ADMIN)
===================== */
exports.updateUserBlockStatus = async (req, res) => {
  try {
    const requesterEmail = req.user?.email;
    const { id } = req.params;
    const { isBlocked } = req.body || {};

    if (!requesterEmail) {
      return res.status(401).send({ message: "Unauthorized" });
    }

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid user id" });
    }

    if (typeof isBlocked !== "boolean") {
      return res.status(400).send({ message: "isBlocked must be boolean" });
    }

    const requester = await userCollection.findOne({ email: requesterEmail });
    if (requester?.role !== "admin") {
      return res.status(403).send({ message: "Forbidden access" });
    }

    const targetUser = await userCollection.findOne({ _id: new ObjectId(id) });
    if (!targetUser) {
      return res.status(404).send({ message: "User not found" });
    }

    if (targetUser.role?.toLowerCase() === "admin") {
      return res.status(400).send({ message: "Admin user cannot be blocked" });
    }

    const result = await userCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          isBlocked,
          blockedAt: isBlocked ? new Date() : null,
        },
      }
    );

    res.send({
      success: true,
      modifiedCount: result.modifiedCount,
      isBlocked,
    });
  } catch (error) {
    console.error("Update user block status error:", error);
    res.status(500).send({ message: "Failed to update user block status" });
  }
};

/* =====================
   GET LOGGED-IN USER PROFILE
===================== */
exports.getUserProfile = async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) {
      return res.status(401).send({ message: "Unauthorized" });
    }

    const user = await userCollection.findOne({ email });
    res.send({
      name: user?.name || "",
      email: user?.email || email,
      phone: user?.phone || "",
      address: user?.address || "",
      photoURL: user?.photoURL || "",
      role: user?.role || "customer",
      createdAt: user?.createdAt || "",
    });
  } catch (error) {
    console.error("Get user profile error:", error);
    res.status(500).send({ message: "Failed to load profile" });
  }
};

/* =====================
   UPLOAD PROFILE AVATAR
===================== */
exports.uploadAvatarImage = async (req, res) => {
  try {
    if (!req.user?.email) {
      return res.status(401).send({ message: "Unauthorized" });
    }
    if (!req.file?.buffer) {
      return res.status(400).send({ message: "Profile photo file is required" });
    }

    const url = await uploadImageBuffer({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype || "image/png",
      filename: req.file.originalname,
      req,
    });

    res.send({ url });
  } catch (error) {
    console.error("Upload avatar error:", error);
    res.status(500).send({ message: "Failed to upload profile photo" });
  }
};

/* =====================
   UPDATE LOGGED-IN USER PROFILE
===================== */
exports.updateUserProfile = async (req, res) => {
  try {
    const currentEmail = req.user?.email;
    if (!currentEmail) {
      return res.status(401).send({ message: "Unauthorized" });
    }

    const { name, phone, address, photoURL, newEmail } = req.body || {};
    const updateDoc = {
      updatedAt: new Date().toISOString(),
    };

    if (typeof name === "string") updateDoc.name = name.trim();
    if (typeof phone === "string") updateDoc.phone = phone.trim();
    if (typeof address === "string") updateDoc.address = address.trim();
    if (typeof photoURL === "string") updateDoc.photoURL = photoURL.trim();

    let nextEmail = currentEmail;
    if (
      typeof newEmail === "string" &&
      newEmail.trim() &&
      newEmail.trim().toLowerCase() !== currentEmail.toLowerCase()
    ) {
      const candidate = newEmail.trim();
      const existing = await userCollection.findOne({ email: candidate });
      if (existing) {
        return res
          .status(409)
          .send({ message: "This email is already registered to another account" });
      }
      updateDoc.email = candidate;
      nextEmail = candidate;
    }

    await userCollection.updateOne(
      { email: currentEmail },
      {
        $set: updateDoc,
        $setOnInsert: {
          role: "customer",
          isBlocked: false,
          createdAt: new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }),
          ...(updateDoc.email ? {} : { email: currentEmail }),
        },
      },
      { upsert: true }
    );

    if (nextEmail !== currentEmail) {
      await Promise.all([
        cartCollection.updateMany({ userEmail: currentEmail }, { $set: { userEmail: nextEmail } }),
        wishlistCollection.updateMany({ userEmail: currentEmail }, { $set: { userEmail: nextEmail } }),
        orderCollection.updateMany({ userEmail: currentEmail }, { $set: { userEmail: nextEmail } }),
      ]);
    }

    const updatedUser = await userCollection.findOne({ email: nextEmail });
    res.send({
      success: true,
      user: {
        name: updatedUser?.name || "",
        email: updatedUser?.email || nextEmail,
        phone: updatedUser?.phone || "",
        address: updatedUser?.address || "",
        photoURL: updatedUser?.photoURL || "",
        role: updatedUser?.role || "customer",
      },
    });
  } catch (error) {
    console.error("Update user profile error:", error);
    res.status(500).send({ message: "Failed to update profile" });
  }
};
