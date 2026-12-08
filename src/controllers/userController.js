/** @format */

const User = require("../models/userModel");
const bcrypt = require("bcrypt");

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
      return res.status(401).json({
        status: false,
        message: "Login details not provided",
      });
    }

    const user = await User.findOne({ contactNumber }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid password",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User verified successfully",
      user: {
        id: user._id,
        name: user.name,
        contactNumber: user.contactNumber,
        vehicleNumber: user.vehicleNumber,
      },
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "error validating user",
      error: error.message,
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

module.exports = { handleUserLogin, handleUserSignup };
