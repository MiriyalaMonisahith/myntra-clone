const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const { getJwtSecret } = require("../middleware/auth");

const router = express.Router();

router.post("/signup", async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: "Database not connected" });
  }
  const { fullname, fullName, email, password, phone, gender } = req.body;
  const resolvedName = (fullName || fullname || "").trim();
  try {
    if (!resolvedName) {
      return res.status(400).json({ message: "Full name is required" });
    }
    if (!email || !/\S+@\S+\.\S+/.test(email.trim())) {
      return res.status(400).json({ message: "Valid email is required" });
    }
    if (!password || password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userPayload = {
      fullname: resolvedName,
      email: normalizedEmail,
      password: hashedPassword,
    };
    if (phone && String(phone).trim()) {
      userPayload.phone = String(phone).trim();
    }
    if (gender) {
      userPayload.gender = gender;
    }
    const user = await User.create(userPayload);

    const token = jwt.sign({ userId: user._id }, getJwtSecret(), {
      expiresIn: "7d",
    });

    const { password: _, ...userData } = user.toObject();
    return res.status(201).json({
      token,
      user: userData,
      fullName: userData.fullname,
      email: userData.email,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
});

router.post("/login", async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: "Database not connected" });
  }
  const { email, password } = req.body;
  try {
    const normalizedEmail = (email || "").trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res
        .status(404)
        .json({ message: "Account not found. Please create an account first." });
    }

    const isMatch = await bcrypt.compare(password || "", user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Incorrect password. Please try again." });
    }

    const token = jwt.sign({ userId: user._id }, getJwtSecret(), {
      expiresIn: "7d",
    });

    const { password: _, ...userData } = user.toObject();
    return res.status(200).json({
      token,
      user: userData,
      fullName: userData.fullname,
      email: userData.email,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = router;
