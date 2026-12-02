const { MongoClient, ServerApiVersion } = require("mongodb");

const dbUser = encodeURIComponent(process.env.DB_USER || "");
const dbPass = encodeURIComponent(process.env.DB_PASS || "");
const uri =
  process.env.MONGODB_URI ||
  `mongodb+srv://${dbUser}:${dbPass}@cluster0.qs9mnor.mongodb.net/?retryWrites=true&w=majority`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

module.exports = client;
