const express = require("express");
const Bag = require("../models/Bag");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// GET /api/bag
router.get("/", authMiddleware, async (req, res) => {
  try {
    const bag = await Bag.findOne({ userId: req.userId });
    return res.json(bag ? bag.items : []);
  } catch (err) {
    console.error("Get bag error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/bag
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      productId,
      name,
      brand,
      price,
      discount = "",
      image,
      size = "M",
    } = req.body;
    let bag = await Bag.findOne({ userId: req.userId });
    if (!bag) {
      bag = new Bag({ userId: req.userId, items: [] });
    }

    const existing = bag.items.find(
      (i) => i.productId === Number(productId) && i.size === size,
    );
    if (existing) {
      existing.quantity += 1;
    } else {
      bag.items.push({
        productId: Number(productId),
        name,
        brand,
        price: Number(price),
        discount,
        image,
        size,
        quantity: 1,
      });
    }

    await bag.save();
    return res.json(bag.items);
  } catch (err) {
    console.error("Add to bag error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/bag
router.put("/", authMiddleware, async (req, res) => {
  try {
    const { productId, size, delta } = req.body;
    const bag = await Bag.findOne({ userId: req.userId });
    if (!bag) return res.json([]);

    bag.items = bag.items
      .map((item) => {
        if (item.productId === Number(productId) && item.size === size) {
          return {
            ...item.toObject(),
            quantity: item.quantity + Number(delta),
          };
        }
        return item;
      })
      .filter((item) => item.quantity > 0);

    await bag.save();
    return res.json(bag.items);
  } catch (err) {
    console.error("Update bag error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/bag/:productId
router.delete("/:productId", authMiddleware, async (req, res) => {
  try {
    const { size } = req.query;
    const bag = await Bag.findOne({ userId: req.userId });
    if (!bag) return res.json([]);

    bag.items = bag.items.filter((item) => {
      if (item.productId !== Number(req.params.productId)) return true;
      if (size && item.size !== String(size)) return true;
      return false;
    });

    await bag.save();
    return res.json(bag.items);
  } catch (err) {
    console.error("Delete bag item error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
