/** @format */

const mongoose = require("mongoose");
const ParkingSpot = require("../models/parkingSpotModel");

async function getParkingSlotes(req, res) {
  try {
    const emptySpots = await ParkingSpot.find({ booked: "available" }).sort({
      slotName: 1,
    });
    return res.status(200).json({
      success: true,
      message: "Empty parking spots fetched successfully",
      data: emptySpots,
    });
  } catch (error) {
    console.error("Error fetching empty parking spots:", error);
    return res
      .status(500)
      .json({ success: false, message: "Error finding parking spots" });
  }
}

async function bookParkingSlotes(req, res) {
  try {
    const { slotId, vehicleNumber } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: user information missing",
      });
    }

    const finalVehicleNumber = (vehicleNumber || req.user?.vehicleNumber || "")
      .trim()
      .toUpperCase();

    if (!slotId || !finalVehicleNumber) {
      return res.status(400).json({
        success: false,
        message: "slotId and vehicleNumber are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(slotId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid slotId format",
      });
    }

    const bookedSpot = await ParkingSpot.findOneAndUpdate(
      {
        _id: slotId,
        booked: "available", // adjust if your schema uses a different "not booked" value
      },
      {
        $set: {
          booked: "booked", // adjust to match your booked enum value
          vehicleNumber: finalVehicleNumber,
          parkingTime: new Date(),
          bookedBy: userId,
        },
      },
      { new: true },
    ).populate("bookedBy", "name contactNumber vehicleNumber");

    if (!bookedSpot) {
      const existingSpot = await ParkingSpot.findById(slotId);

      if (!existingSpot) {
        return res.status(404).json({
          success: false,
          message: "Parking slot not found",
        });
      }

      return res.status(409).json({
        success: false,
        message: "Parking slot is already booked",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Parking slot booked successfully",
      data: bookedSpot,
    });
  } catch (error) {
    console.error("Problem booking parking slot", error);
    return res
      .status(500)
      .json({ success: false, message: "Can't book parking slot" });
  }
}

module.exports = { getParkingSlotes, bookParkingSlotes };
