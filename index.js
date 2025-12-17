const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { MongoClient, ServerApiVersion } = require("mongodb");

const app = express();
const port = process.env.PORT || 5000;

// middleware
app.use(cors());
app.use(express.json());

// ✅ Mongo URI check (এটা না থাকলে পরিষ্কার error দিবে)
const uri = process.env.MONGO_URI;
if (!uri) {
  console.log("❌ MONGO_URI not found in .env");
  process.exit(1);
}

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("✅ MongoDB connected successfully!");

    // test route
    app.get("/", (req, res) => {
      res.send("ImportExportHub Server is Running ✅");
    });

    app.listen(port, () => {
      console.log(`✅ Server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.log("❌ MongoDB connection failed:", err.message);
  }
}

run();
