/** @format */

const mongoose = require("mongoose");
const parkingSpotScehma = new mongoose.Schema(
  {
    slotname: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    booked: {
      type: String,
      enum: ["available", "booked"],
      default: "available",
    },
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    lockExpiresAt: {
      type: Date,
      default: null,
    },
    vehicalNumber: {
      type: String,
      trim: true,
      default: null,
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    parkingTime: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("ParkingSpot", parkingSpotScehma);
