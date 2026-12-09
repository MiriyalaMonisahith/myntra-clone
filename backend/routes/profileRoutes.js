const express = require("express");
const User = require("../models/User");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// GET /api/profile
router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.json(user);
  } catch (err) {
    console.error("Get profile error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/profile
router.put("/", authMiddleware, async (req, res) => {
  try {
    const allowedFields = [
      "fullname",
      "email",
      "phone",
      "gender",
      "dateOfBirth",
      "sizes",
      "preferences",
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updated = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true },
    ).select("-password");

    if (!updated) {
      return res.status(404).json({ error: "User not found" });
    }
    return res.json(updated);
  } catch (err) {
    console.error("Update profile error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/profile
router.delete("/", authMiddleware, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.userId);
    return res.json({ message: "Profile deleted" });
  } catch (err) {
    console.error("Delete profile error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
