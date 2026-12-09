const express = require("express");
const Wishlist = require("../models/Wishlist");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// GET /api/wishlist
router.get("/", authMiddleware, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.userId });
    return res.json(wishlist ? wishlist.items : []);
  } catch (err) {
    console.error("Get wishlist error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/wishlist/toggle
router.post("/toggle", authMiddleware, async (req, res) => {
  try {
    const { productId, name, brand, price, discount = "", image } = req.body;
    let wishlist = await Wishlist.findOne({ userId: req.userId });
    if (!wishlist) {
      wishlist = new Wishlist({ userId: req.userId, items: [] });
    }

    const exists = wishlist.items.some(
      (i) => i.productId === Number(productId),
    );
    if (exists) {
      wishlist.items = wishlist.items.filter(
        (i) => i.productId !== Number(productId),
      );
    } else {
      wishlist.items.push({
        productId: Number(productId),
        name,
        brand,
        price: Number(price),
        discount,
        image,
      });
    }

    await wishlist.save();
    return res.json(wishlist.items);
  } catch (err) {
    console.error("Toggle wishlist error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/wishlist/:productId
router.delete("/:productId", authMiddleware, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.userId });
    if (!wishlist) return res.json([]);

    wishlist.items = wishlist.items.filter(
      (i) => i.productId !== Number(req.params.productId),
    );
    await wishlist.save();
    return res.json(wishlist.items);
  } catch (err) {
    console.error("Remove wishlist error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
