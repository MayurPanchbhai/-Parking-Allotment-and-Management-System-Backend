/** @format */

const ParkingSpot = require("../models/parkingSpotModel");
const mongoose = require("mongoose");

async function getAllParkingSlotes(req, res) {
  try {
    const slotes = await ParkingSpot.find({}).sort({ slotname: 1 }).lean();

    return res.status(201).json({
      success: true,
      message: "Got all the parking slotes names",
      slotes: slotes,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

async function addParkingSlotes(req, res) {
  try {
    const slotname = req.body.slotname?.trim().toUpperCase();

    if (!slotname) {
      return res.status(400).json({
        success: false,
        message: "Slot name is required",
      });
    }

    const newSlot = await ParkingSpot.create({ slotname });

    return res.status(201).json({
      success: true,
      message: "Parking spot added successfully",
      data: newSlot,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

async function deleteParkingSlotes(req, res) {
  try {
    const { slotId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(slotId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid slot ID",
      });
    }

    const deleteSlot = await ParkingSpot.findOneAndDelete({ _id: slotId });

    if (!deleteSlot) {
      return res.status(404).json({
        success: false,
        message: "Parking spot not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Deleted parking spot",
      data: deleteSlot,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

module.exports = { getAllParkingSlotes, addParkingSlotes, deleteParkingSlotes };
