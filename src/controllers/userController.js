/** @format */

const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

function handleUserData(req, res) {
  res.status(200).json({
    success: true,
    message: "here is the user data",
  });
}

async function handleUserLogin(req, res) {
  try {
    const { contactNumber, password } = req.body;

    if (!contactNumber || !password) {
      return res.status(400).json({
        success: false,
        message: "Login details not provided",
      });
    }

    const normalizedContact = String(contactNumber).trim();
    const user = await User.findOne({
      contactNumber: normalizedContact,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid contact number or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid contact number or password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        contactNumber: user.contactNumber,
        vehicleNumber: user.vehicleNumber,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
        algorithm: "HS256",
      },
    );

    return res.status(200).json({
      success: true,
      message: "User verified successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        contactNumber: user.contactNumber,
        vehicleNumber: user.vehicleNumber,
      },
    });
  } catch (error) {
    console.error("Error validating user:", error);
    return res.status(500).json({
      success: false,
      message: "Error validating user",
    });
  }
}

async function handleUserSignup(req, res) {
  try {
    const { name, contactNumber, vehicleNumber, password } = req.body;
    if (!name || !contactNumber || !vehicleNumber || !password) {
      return res
        .status(400)
        .json({ success: false, message: "All feilds are requied" });
    }

    const existingUser = await User.findOne({ contactNumber });
    if (existingUser) {
      return res.status(409).json({
        status: false,
        message: "user with contact number already exists",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      contactNumber,
      vehicleNumber,
      password: hashPassword,
    });

    return res.status(201).json({
      status: true,
      message: "User register successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        contactNumber: newUser.contactNumber,
        vehicleNumber: newUser.vehicleNumber,
      },
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "error creating user",
      error: error.message,
    });
  }
}

async function getCurrentUser(req, res) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user context",
      });
    }

    const user = await User.findById(req.user.id).select(
      "name contactNumber vehicleNumber role",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        name: user.name,
        contactNumber: user.contactNumber,
        vehicleNumber: user.vehicleNumber,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal error while fetching user details",
    });
  }
}

module.exports = { handleUserLogin, handleUserSignup, getCurrentUser };
