// server/seed.js
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

async function seed() {
  const client = new MongoClient(process.env.MONGO_URI);
  await client.connect();

  const db = client.db(process.env.DB_NAME || "ImportExportHub");
  const productsCol = db.collection("products");

  const jsonPath = path.join(__dirname, "..", "client", "public", "data", "products.json");
  const raw = fs.readFileSync(jsonPath, "utf-8");
  const products = JSON.parse(raw);

  const exists = await productsCol.countDocuments();
  if (exists > 0) {
    console.log("✅ products already exists. Skip seeding.");
    process.exit(0);
  }

  const cleaned = products.map((p) => ({
    ...p,
    price: Number(p.price ?? 0),
    rating: Number(p.rating ?? 0),
    quantity: Number(p.quantity ?? 0),
    createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
  }));

  const res = await productsCol.insertMany(cleaned);
  console.log("✅ Seed done. Inserted:", res.insertedCount);
  process.exit(0);
}

seed().catch((e) => {
  console.error("❌ Seed failed:", e);
  process.exit(1);
});
