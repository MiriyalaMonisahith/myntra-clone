const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const DEFAULT_PRODUCTS = [
  {
    productId: "1",
    name: "Casual White T-Shirt",
    brand: "Roadster",
    category: "Men",
    price: 499,
    mrp: 1249,
    discount: "60% OFF",
    rating: "4.4",
    reviews: "1.8k",
    description:
      "Classic cotton crew-neck casual white t-shirt tailored for everyday comfort and effortless layering.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&auto=format&fit=crop",
    ],
  },
  {
    productId: "2",
    name: "Denim Jacket",
    brand: "Levis",
    category: "Men",
    price: 2499,
    mrp: 4199,
    discount: "40% OFF",
    rating: "4.6",
    reviews: "940",
    description:
      "Timeless washed denim trucker jacket with button-flap chest pockets and structured casual fit.",
    sizes: ["S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop",
    ],
  },
  {
    productId: "3",
    name: "Summer Dress",
    brand: "ONLY",
    category: "Women",
    price: 1299,
    mrp: 2599,
    discount: "50% OFF",
    rating: "4.5",
    reviews: "1.2k",
    description:
      "Lightweight breezy summer dress designed with a flattering silhouette for daytime outings and brunch.",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=500&auto=format&fit=crop",
    ],
  },
  {
    productId: "4",
    name: "Classic Sneakers",
    brand: "Nike",
    category: "Footwear",
    price: 3499,
    mrp: 4999,
    discount: "30% OFF",
    rating: "4.7",
    reviews: "2.4k",
    description:
      "Versatile sneakers that combine style and comfort. Perfect for both casual wear and light exercise.",
    sizes: ["UK6", "UK7", "UK8", "UK9", "UK10"],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=500&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&auto=format&fit=crop",
    ],
  },
];

// GET /api/products
router.get("/", async (req, res) => {
  try {
    const { category, brand, search, q, minPrice, maxPrice, sort, page, limit } =
      req.query;
    const filter = {};
    if (category) {
      filter.category = new RegExp(String(category), "i");
    }
    if (brand) {
      filter.brand = new RegExp(String(brand), "i");
    }
    const queryText = search || q;
    if (queryText) {
      const regex = new RegExp(String(queryText), "i");
      filter.$or = [
        { name: regex },
        { brand: regex },
        { category: regex },
        { description: regex },
      ];
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    let sortObj = { productId: 1 };
    if (sort === "price_asc") sortObj = { price: 1 };
    else if (sort === "price_desc") sortObj = { price: -1 };
    else if (sort === "newest") sortObj = { createdAt: -1 };

    if (page !== undefined || limit !== undefined) {
      const pageNum = Math.max(1, Number(page) || 1);
      const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
      const [products, total] = await Promise.all([
        Product.find(filter)
          .sort(sortObj)
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum),
        Product.countDocuments(filter),
      ]);
      return res.json({
        products,
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      });
    }

    const products = await Product.find(filter).sort(sortObj);
    return res.json(products);
  } catch (err) {
    console.error("Get products error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/products/:id (or /product/:id)
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ productId: id }, { _id: id }] }
      : { productId: id };
    const product = await Product.findOne(query);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    return res.json(product);
  } catch (err) {
    console.error("Get product by id error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/products/seed
router.post("/seed", async (req, res) => {
  try {
    for (const item of DEFAULT_PRODUCTS) {
      await Product.updateOne(
        { productId: item.productId },
        { $setOnInsert: item },
        { upsert: true },
      );
    }
    const products = await Product.find().sort({ productId: 1 });
    return res.json({ message: "Products seeded", count: products.length });
  } catch (err) {
    console.error("Seed products error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = { router, DEFAULT_PRODUCTS };
