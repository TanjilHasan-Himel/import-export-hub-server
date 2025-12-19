const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { MongoClient, ObjectId } = require("mongodb");

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 5000;
const client = new MongoClient(process.env.MONGO_URI);

function isValidObjectId(id) {
  return ObjectId.isValid(id) && String(new ObjectId(id)) === id;
}

async function run() {
  await client.connect();

  const db = client.db(process.env.DB_NAME || "ImportExportHub");
  const productsCol = db.collection("products");
  const importsCol = db.collection("imports");

  app.get("/", (req, res) => {
    res.send("ImportExportHub Server is Running ✅");
  });

  // ✅ All products / latest (Home ব্যবহার করবে)
  app.get("/products", async (req, res) => {
    const limit = Number(req.query.limit || 0);
    const sort = req.query.sort;

    const cursor = productsCol.find({});

    if (sort === "latest") cursor.sort({ createdAt: -1, _id: -1 });
    if (limit > 0) cursor.limit(limit);

    const result = await cursor.toArray();
    res.send(result);
  });

  // ✅ Add Export/Product (Private)
  app.post("/products", async (req, res) => {
    const body = req.body;
    if (!body?.title || !body?.coverPhoto || !body?.exporterEmail) {
      return res.status(400).send({ message: "Missing fields" });
    }
    body.createdAt = body.createdAt ? new Date(body.createdAt) : new Date();
    const result = await productsCol.insertOne(body);
    res.send({ insertedId: result.insertedId });
  });

  // ✅ Product Details
  app.get("/products/:id", async (req, res) => {
    const id = req.params.id;
    if (!isValidObjectId(id)) return res.status(400).send({ message: "Invalid product id" });

    const product = await productsCol.findOne({ _id: new ObjectId(id) });
    if (!product) return res.status(404).send({ message: "Not found" });

    res.send(product);
  });

  // ✅ My Exports
  app.get("/exports", async (req, res) => {
    const email = req.query.email;
    if (!email) return res.status(400).send({ message: "email required" });

    const result = await productsCol
      .find({ exporterEmail: email })
      .sort({ createdAt: -1 })
      .toArray();

    res.send(result);
  });

  // ✅ Delete Export/Product
  app.delete("/products/:id", async (req, res) => {
    const id = req.params.id;
    const email = req.query.email;

    if (!isValidObjectId(id)) return res.status(400).send({ message: "Invalid id" });
    if (!email) return res.status(400).send({ message: "email required" });

    const product = await productsCol.findOne({ _id: new ObjectId(id) });
    if (!product) return res.status(404).send({ message: "Not found" });
    if (product.exporterEmail !== email) return res.status(403).send({ message: "Forbidden" });

    const result = await productsCol.deleteOne({ _id: new ObjectId(id) });
    res.send({ deletedCount: result.deletedCount });
  });
  // ✅ DEV ONLY: seed 15 products (run once then remove)
app.post("/dev/seed", async (req, res) => {
  const sample = [
    {
      title: "Frozen Shrimp Export Pack",
      coverPhoto: "/images/hero-1.jpg",
      promoVideo: "/videos/intro.mp4",
      category: "Seafood",
      description: "Premium frozen shrimp for export with cold-chain packaging.",
      rating: 4.8,
      price: 1200,
      quantity: 50,
      createdAt: new Date(),
    },
    {
      title: "Jute Fiber Bundle",
      coverPhoto: "/images/hero-1.jpg",
      promoVideo: "/videos/intro.mp4",
      category: "Agro",
      description: "High grade jute fiber for industrial use and export.",
      rating: 4.7,
      price: 650,
      quantity: 200,
      createdAt: new Date(),
    },
    {
      title: "Ready-Made Garments (RMG) Lot",
      coverPhoto: "/images/hero-1.jpg",
      promoVideo: "/videos/intro.mp4",
      category: "Textile",
      description: "Bulk garments shipment with QC report and packaging.",
      rating: 4.6,
      price: 2500,
      quantity: 30,
      createdAt: new Date(),
    },
    // ---- add more quickly (12 more)
    { title:"Tea Leaves Premium", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Agro", description:"Fresh premium tea leaves for export.", rating:4.5, price:480, quantity:180, createdAt:new Date() },
    { title:"Leather Goods Shipment", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Leather", description:"Finished leather goods in bulk.", rating:4.4, price:3400, quantity:22, createdAt:new Date() },
    { title:"Ceramic Tableware Set", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Home", description:"Export-grade ceramic tableware.", rating:4.3, price:1900, quantity:45, createdAt:new Date() },
    { title:"Spice Mix Bulk Pack", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Food", description:"Hygienic spice mix for global buyers.", rating:4.6, price:320, quantity:300, createdAt:new Date() },
    { title:"Dried Fish Export", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Seafood", description:"Sun-dried fish with sealed packs.", rating:4.2, price:700, quantity:110, createdAt:new Date() },
    { title:"Plastic Granules", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Industrial", description:"Industrial plastic granules for manufacturing.", rating:4.1, price:950, quantity:90, createdAt:new Date() },
    { title:"Fresh Potato Export", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Agro", description:"Fresh potato with sorting & grading.", rating:4.0, price:210, quantity:500, createdAt:new Date() },
    { title:"Cement Clinker Import", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Industrial", description:"High quality clinker for construction.", rating:4.2, price:5200, quantity:15, createdAt:new Date() },
    { title:"Electronics Components Import", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Electronics", description:"PCB components & connectors for factories.", rating:4.5, price:1600, quantity:70, createdAt:new Date() },
    { title:"Medical Gloves Shipment", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Medical", description:"Powder-free gloves in sealed cartons.", rating:4.7, price:1300, quantity:60, createdAt:new Date() },
    { title:"Rice Export (Miniket)", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Agro", description:"Miniket rice export with quality certificate.", rating:4.4, price:520, quantity:260, createdAt:new Date() },
    { title:"Construction Steel Bars", coverPhoto:"/images/hero-1.jpg", promoVideo:"/videos/intro.mp4", category:"Industrial", description:"Rebar bundles for large projects.", rating:4.3, price:8200, quantity:10, createdAt:new Date() },
  ];

  const result = await productsCol.insertMany(sample);
  res.send({ insertedCount: result.insertedCount });
});


  // ✅ Update Export/Product
  app.patch("/products/:id", async (req, res) => {
    const id = req.params.id;
    const email = req.query.email;
    const payload = req.body;

    if (!isValidObjectId(id)) return res.status(400).send({ message: "Invalid id" });
    if (!email) return res.status(400).send({ message: "email required" });

    const product = await productsCol.findOne({ _id: new ObjectId(id) });
    if (!product) return res.status(404).send({ message: "Not found" });
    if (product.exporterEmail !== email) return res.status(403).send({ message: "Forbidden" });

    const update = {
      $set: {
        title: payload.title,
        price: Number(payload.price),
        quantity: Number(payload.quantity),
        originCountry: payload.originCountry,
        rating: Number(payload.rating),
        updatedAt: new Date(),
      },
    };

    const result = await productsCol.updateOne({ _id: new ObjectId(id) }, update);
    res.send({ modifiedCount: result.modifiedCount });
  });

  // ✅ Import (qty decrement)
  app.post("/imports", async (req, res) => {
    const { productId, qty, importerEmail, importerName } = req.body;

    if (!productId || !qty || !importerEmail) {
      return res.status(400).send({ message: "Missing fields" });
    }
    if (!isValidObjectId(productId)) {
      return res.status(400).send({ message: "Invalid productId" });
    }

    const importQty = Number(qty);
    if (!importQty || importQty <= 0) return res.status(400).send({ message: "Invalid qty" });

    const product = await productsCol.findOne({ _id: new ObjectId(productId) });
    if (!product) return res.status(404).send({ message: "Product not found" });

    const available = Number(product.quantity || 0);
    if (importQty > available) return res.status(400).send({ message: "Qty exceeds available stock" });

    const importDoc = {
      productId: new ObjectId(productId),
      importerEmail,
      importerName: importerName || "",
      importedQty: importQty,
      importedAt: new Date(),
      productName: product.title || product.name || "",
      productImage: product.coverPhoto || product.image || "",
      productPrice: product.price ?? 0,
      productOrigin: product.originCountry || product.origin || "Unknown",
    };

    const insertResult = await importsCol.insertOne(importDoc);

    await productsCol.updateOne(
      { _id: new ObjectId(productId) },
      { $inc: { quantity: -importQty } }
    );

    res.send({ insertedId: insertResult.insertedId });
  });

  // ✅ My Imports
  app.get("/imports", async (req, res) => {
    const email = req.query.email;
    if (!email) return res.status(400).send({ message: "email required" });

    const result = await importsCol
      .find({ importerEmail: email })
      .sort({ importedAt: -1 })
      .toArray();

    res.send(result);
  });

  // ✅ Delete Import (optional: restore qty)
  app.delete("/imports/:id", async (req, res) => {
    const id = req.params.id;
    if (!isValidObjectId(id)) return res.status(400).send({ message: "Invalid id" });

    const doc = await importsCol.findOne({ _id: new ObjectId(id) });
    if (!doc) return res.status(404).send({ message: "Not found" });

    // restore stock
    await productsCol.updateOne(
      { _id: doc.productId },
      { $inc: { quantity: Number(doc.importedQty || 0) } }
    );

    const result = await importsCol.deleteOne({ _id: new ObjectId(id) });
    res.send({ deletedCount: result.deletedCount });
  });
}

run().catch(console.dir);

app.listen(port, () => console.log("Server running on port:", port));
