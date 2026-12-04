/** @format */

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // User's full name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },

    // Mobile number used for login
    contactNumber: {
      type: String,
      required: [true, "Contact number is required"],
      unique: true,
      trim: true,
    },

    // Vehicle registration number
    vehicleNumber: {
      type: String,
      required: function () {
        return this.role === "customer";
      },
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
    },

    // Hashed password
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },

    // User role and permissions
    role: {
      type: String,
      enum: ["customer", "staff", "admin"],
      default: "customer",
    },

    // Account status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

module.exports = User;
