const express = require("express");
const mongoose = require("mongoose");
const Category = require("../models/Category");

const router = express.Router();

const DEFAULT_CATEGORIES = [
  {
    name: "Men",
    subcategory: [
      "T-Shirts",
      "Shirts",
      "Jeans",
      "Trousers",
      "Suits",
      "Activewear",
    ],
    image:
      "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=500&auto=format&fit=crop",
  },
  {
    name: "Women",
    subcategory: [
      "Dresses",
      "Tops",
      "Ethnic Wear",
      "Western Wear",
      "Activewear",
    ],
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop",
  },
  {
    name: "Kids",
    subcategory: [
      "Boys Clothing",
      "Girls Clothing",
      "Infants",
      "Toys",
      "School Essentials",
    ],
    image:
      "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=500&auto=format&fit=crop",
  },
  {
    name: "Beauty",
    subcategory: [
      "Makeup",
      "Skincare",
      "Haircare",
      "Fragrances",
      "Personal Care",
    ],
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&auto=format&fit=crop",
  },
  {
    name: "Accessories",
    subcategory: ["Watches", "Bags", "Jewellery", "Sunglasses", "Belts"],
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop",
  },
];

// GET /api/categories (or /category)
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find().populate("productId");
    return res.status(200).json(categories);
  } catch (err) {
    console.error("Get categories error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
});

// GET /api/categories/:id (or /category/:id)
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { name: new RegExp(`^${id}$`, "i") };
    const category = await Category.findOne(query).populate("productId");
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    return res.status(200).json(category);
  } catch (err) {
    console.error("Get category by id error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
});

// POST /api/categories/seed
router.post("/seed", async (req, res) => {
  try {
    for (const item of DEFAULT_CATEGORIES) {
      await Category.updateOne(
        { name: item.name },
        { $setOnInsert: item },
        { upsert: true },
      );
    }
    const categories = await Category.find();
    return res.json({
      message: "Categories seeded",
      count: categories.length,
    });
  } catch (err) {
    console.error("Seed categories error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = { router, DEFAULT_CATEGORIES };
