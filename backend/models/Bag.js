const mongoose = require("mongoose");

const bagItemSchema = new mongoose.Schema(
  {
    productId: { type: Number, required: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    price: { type: Number, required: true },
    discount: { type: String, default: "" },
    image: { type: String, required: true },
    size: { type: String, default: "M" },
    quantity: { type: Number, default: 1, min: 1 },
  },
  { _id: false },
);

const bagSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: {
      type: [bagItemSchema],
      default: [],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Bag", bagSchema);
