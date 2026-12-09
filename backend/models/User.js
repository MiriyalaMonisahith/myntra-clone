const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Non-Binary", "Prefer not to say"],
    },
    dateOfBirth: {
      type: String,
    },
    sizes: {
      topwear: { type: String },
      bottomwear: { type: String },
      footwear: { type: String },
    },
    preferences: {
      stylePreference: { type: String },
      notifications: { type: Boolean },
      emailUpdates: { type: Boolean },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
