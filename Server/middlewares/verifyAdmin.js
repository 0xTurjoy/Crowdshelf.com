const client = require("../config/db");

const userCollection = client.db("e_cormmerce").collection("users");

const verifyAdmin = async (req, res, next) => {
  try {
    const email = req.user?.email;
    if (!email) {
      return res.status(401).send({ message: "unauthorized access" });
    }

    const dbUser = await userCollection.findOne({ email });
    if (dbUser?.role?.toLowerCase() !== "admin") {
      return res.status(403).send({ message: "forbidden access" });
    }

    req.adminUser = dbUser;
    next();
  } catch (error) {
    console.error("verifyAdmin error:", error);
    res.status(500).send({ message: "server error" });
  }
};

module.exports = verifyAdmin;
