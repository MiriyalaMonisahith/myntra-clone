const express = require("express");
const Bag = require("../models/Bag");
const Order = require("../models/Order");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// GET /api/orders
router.get("/", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId }).sort({
      createdAt: -1,
    });
    return res.json(orders);
  } catch (err) {
    console.error("Get orders error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/orders/:orderId
router.get("/:orderId", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({
      orderId: req.params.orderId,
      userId: req.userId,
    });
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    return res.json(order);
  } catch (err) {
    console.error("Get order by id error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/orders
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      items = [],
      totalAmount,
      shippingAddress,
      paymentMethod,
    } = req.body;

    if (!shippingAddress || !paymentMethod) {
      return res
        .status(400)
        .json({ error: "Shipping address and payment method are required" });
    }

    const orderId = `MYN-${Math.floor(10000 + Math.random() * 90000)}`;
    const timestamp = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const computedTotal =
      typeof totalAmount === "number"
        ? totalAmount
        : items.reduce(
            (sum, i) => sum + Number(i.price) * Number(i.quantity),
            0,
          );

    const order = await Order.create({
      orderId,
      userId: req.userId,
      items,
      totalAmount: computedTotal,
      shippingAddress,
      paymentMethod,
      status: "Confirmed",
      tracking: {
        carrier: "Myntra Express",
        trackingNumber: `TRK${orderId.replace(/\D/g, "")}89`,
        timeline: [
          {
            status: "Order Confirmed",
            location: "Online",
            timestamp,
          },
          {
            status: "Preparing for Dispatch",
            location: "Fulfillment Center",
            timestamp: "Expected today",
          },
        ],
      },
    });

    await Bag.updateOne({ userId: req.userId }, { $set: { items: [] } });

    return res.status(201).json(order);
  } catch (err) {
    console.error("Create order error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
