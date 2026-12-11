const mongoose = require("mongoose");

const timelineStepSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    location: { type: String, required: true },
    timestamp: { type: String, required: true },
  },
  { _id: false },
);

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: Number, required: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    price: { type: Number, required: true },
    discount: { type: String, default: "" },
    image: { type: String, required: true },
    size: { type: String, default: "M" },
    quantity: { type: Number, default: 1 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: {
      type: [orderItemSchema],
      default: [],
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    shippingAddress: {
      type: String,
      required: true,
    },
    paymentMethod: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Confirmed", "In Transit", "Delivered", "Cancelled"],
      default: "Confirmed",
    },
    tracking: {
      carrier: { type: String, default: "Myntra Express" },
      trackingNumber: { type: String, required: true },
      timeline: { type: [timelineStepSchema], default: [] },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
