const express = require("express");
const Bag = require("../models/Bag");
const Order = require("../models/Order");
const Product = require("../models/Product");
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
      items: bodyItems = [],
      shippingAddress,
      paymentMethod,
    } = req.body;

    if (!shippingAddress || !paymentMethod) {
      return res
        .status(400)
        .json({ error: "Shipping address and payment method are required" });
    }

    let sourceItems = Array.isArray(bodyItems) ? bodyItems : [];
    if (sourceItems.length === 0) {
      const bag = await Bag.findOne({ userId: req.userId });
      sourceItems = bag ? bag.items : [];
    }
    if (sourceItems.length === 0) {
      return res.status(400).json({ error: "Your bag is empty" });
    }

    const productIds = sourceItems.map((i) => String(i.productId));
    const dbProducts = await Product.find({ productId: { $in: productIds } });
    const priceByProductId = new Map(
      dbProducts.map((p) => [String(p.productId), Number(p.price)]),
    );

    const normalizedItems = sourceItems.map((item) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const authoritativePrice = priceByProductId.has(String(item.productId))
        ? priceByProductId.get(String(item.productId))
        : Number(item.price) || 0;
      return {
        productId: Number(item.productId),
        name: item.name,
        brand: item.brand,
        price: authoritativePrice,
        discount: item.discount || "",
        image: item.image,
        size: item.size || "M",
        quantity: qty,
      };
    });

    const computedTotal = normalizedItems.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0,
    );

    const orderId = `MYN-${Math.floor(10000 + Math.random() * 90000)}`;
    const timestamp = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const order = await Order.create({
      orderId,
      userId: req.userId,
      items: normalizedItems,
      totalAmount: computedTotal,
      shippingAddress: String(shippingAddress).trim(),
      paymentMethod: String(paymentMethod).trim(),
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

// PATCH /api/orders/:orderId/cancel
router.patch("/:orderId/cancel", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({
      orderId: req.params.orderId,
      userId: req.userId,
    });
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    if (order.status !== "Confirmed") {
      return res.status(400).json({
        error: `Cannot cancel order with status "${order.status}"`,
      });
    }

    const timestamp = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    order.status = "Cancelled";
    order.tracking.timeline.push({
      status: "Order Cancelled",
      location: "Requested by customer",
      timestamp,
    });
    await order.save();
    return res.json(order);
  } catch (err) {
    console.error("Cancel order error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
