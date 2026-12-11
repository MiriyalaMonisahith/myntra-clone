const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/Userroutes");
const profileRoutes = require("./routes/profileRoutes");
const {
  router: productRoutes,
  DEFAULT_PRODUCTS,
} = require("./routes/productRoutes");
const {
  router: categoryRoutes,
  DEFAULT_CATEGORIES,
} = require("./routes/categoryRoutes");
const bagRoutes = require("./routes/bagRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const orderRoutes = require("./routes/orderRoutes");
const Product = require("./models/Product");
const Category = require("./models/Category");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = (
  process.env.MONGO_URI ||
  process.env.MANGO_URI ||
  ""
).trim();

let dbConnectPromise = null;
let seeded = false;
let lastDbError = null;

async function seedDefaultData() {
  if (seeded) return;
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(DEFAULT_PRODUCTS);
    console.log("Seeded default Myntra products");
  }
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log("Seeded default Myntra categories");
  }
  seeded = true;
}

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    lastDbError = null;
    return;
  }
  if (!MONGO_URI || MONGO_URI.includes("<db_password>")) {
    lastDbError = "MONGO_URI environment variable is missing or placeholder";
    return;
  }
  if (!dbConnectPromise) {
    dbConnectPromise = mongoose
      .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
      .then(async () => {
        lastDbError = null;
        console.log("MongoDB connected");
        await seedDefaultData();
      })
      .catch((err) => {
        dbConnectPromise = null;
        lastDbError = err.message;
        console.error("MongoDB connection error:", err.message);
      });
  }
  await dbConnectPromise;
}

// CORS middleware for Expo Web & mobile clients
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization",
  );
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  return next();
});

app.use(express.json({ limit: "1mb" }));

// Ensure MongoDB is connected before handling requests (supports Vercel serverless)
app.use(async (req, res, next) => {
  await connectDB();
  next();
});

// Health check
app.get("/", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.json({
    message: "Myntra backend API is running",
    database: connected ? "connected" : "disconnected",
    ...(connected || !lastDbError ? {} : { dbError: lastDbError }),
  });
});

app.get("/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: "ok",
    database: connected ? "connected" : "disconnected",
    ...(connected || !lastDbError ? {} : { dbError: lastDbError }),
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/api/user", userRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/products", productRoutes);
app.use("/product", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/category", categoryRoutes);
app.use("/api/bag", bagRoutes);
app.use("/bag", bagRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/order", orderRoutes);
app.use("/orders", orderRoutes);

app.use((err, req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

if (require.main === module) {
  connectDB().finally(() => {
    app.listen(PORT, () => {
      console.log(`Server is running in the port ${PORT}`);
    });
  });
}

module.exports = app;
