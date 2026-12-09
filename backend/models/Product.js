const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "General",
    },
    price: {
      type: Number,
      required: true,
    },
    mrp: {
      type: Number,
      required: true,
    },
    discount: {
      type: String,
      default: "",
    },
    rating: {
      type: String,
      default: "4.5",
    },
    reviews: {
      type: String,
      default: "1k",
    },
    description: {
      type: String,
      default: "",
    },
    sizes: {
      type: [String],
      default: ["S", "M", "L", "XL"],
    },
    images: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
