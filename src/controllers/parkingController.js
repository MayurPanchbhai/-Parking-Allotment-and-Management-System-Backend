/** @format */

const mongoose = require("mongoose");
const ParkingSpot = require("../models/parkingSpotModel");
const ParkingHistory = require("../models/parkingHistoryModel");
const { getPricingConfig, calculateFee } = require("../utils/pricing");

const LOCK_DURATION_MS = 2 * 60 * 1000; // 2 minutes

async function getParkingSlotes(req, res) {
  try {
    const now = new Date();

    const allSpots = await ParkingSpot.find().sort({ slotname: 1 }).lean();

    const spots = allSpots.map((spot) => {
      const isLocked =
        Boolean(spot.lockedBy) &&
        spot.lockExpiresAt &&
        new Date(spot.lockExpiresAt) > now;

      return {
        ...spot,
        isLocked,
        status:
          spot.booked !== "available"
            ? spot.booked
            : isLocked
              ? "locked"
              : "available",
      };
    });

    return res.status(200).json({
      success: true,
      message: "All parking spots fetched successfully",
      data: spots,
    });
  } catch (error) {
    console.error("Error fetching parking spots:", error);
    return res
      .status(500)
      .json({ success: false, message: "Error finding parking spots" });
  }
}

async function bookParkingSlotes(req, res) {
  try {
    const { slotId, vehicalNumber, vehicleNumber } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: user information missing",
      });
    }

    const rawVehicle =
      vehicalNumber || vehicleNumber || req.user?.vehicleNumber || "";
    const finalVehicalNumber = String(rawVehicle).trim().toUpperCase();

    if (!slotId || !finalVehicalNumber) {
      return res.status(400).json({
        success: false,
        message: "slotId and vehicalNumber are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(slotId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid slotId format",
      });
    }

    const now = new Date();

    const bookedSpot = await ParkingSpot.findOneAndUpdate(
      {
        _id: slotId,
        booked: "available",
        $or: [
          { lockedBy: null },
          { lockExpiresAt: { $lte: now } },
          { lockedBy: userId },
        ],
      },
      {
        $set: {
          booked: "booked",
          vehicalNumber: finalVehicalNumber,
          parkingTime: now,
          bookedBy: userId,
          lockedBy: null,
          lockExpiresAt: null,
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
        message:
          existingSpot.booked === "booked"
            ? "Parking slot is already booked"
            : "Parking slot is currently locked by another user",
      });
    }

    await ParkingHistory.create({
      spotId: bookedSpot._id,
      slotname: bookedSpot.slotname,
      userId,
      vehicalNumber: finalVehicalNumber,
      checkInTime: now,
      status: "active",
    });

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

async function lockParkingSpot(req, res) {
  try {
    const { slotId } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: user information missing",
      });
    }

    if (!slotId || !mongoose.Types.ObjectId.isValid(slotId)) {
      return res.status(400).json({
        success: false,
        message: "Valid slotId is required",
      });
    }

    const now = new Date();
    const lockExpiresAt = new Date(now.getTime() + LOCK_DURATION_MS);

    const lockedSpot = await ParkingSpot.findOneAndUpdate(
      {
        _id: slotId,
        booked: "available",
        $or: [
          { lockedBy: null },
          { lockExpiresAt: { $lte: now } },
          { lockedBy: userId },
        ],
      },
      {
        $set: {
          lockedBy: userId,
          lockExpiresAt,
        },
      },
      { new: true },
    );

    if (!lockedSpot) {
      const existingSpot = await ParkingSpot.findById(slotId);

      if (!existingSpot) {
        return res.status(404).json({
          success: false,
          message: "Parking spot not found",
        });
      }

      return res.status(409).json({
        success: false,
        message:
          existingSpot.booked === "booked"
            ? "Parking spot is already booked"
            : "Parking spot is currently locked by another user",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Parking spot locked temporarily",
      lockExpiresAt,
      data: lockedSpot,
    });
  } catch (error) {
    console.error("Problem locking parking spot", error);
    return res
      .status(500)
      .json({ success: false, message: "Can't lock parking spot" });
  }
}

async function getCheckoutBill(req, res) {
  try {
    const { slotId } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: user information missing",
      });
    }

    if (!slotId || !mongoose.Types.ObjectId.isValid(slotId)) {
      return res.status(400).json({
        success: false,
        message: "Valid slotId is required",
      });
    }

    const spot = await ParkingSpot.findOne({
      _id: slotId,
      booked: "booked",
      bookedBy: userId,
    });

    if (!spot) {
      return res.status(404).json({
        success: false,
        message: "Active booked slot not found for this user",
      });
    }

    const activeHistory = await ParkingHistory.findOne({
      spotId: spot._id,
      userId,
      status: "active",
    });

    const now = new Date();
    const pricing = await getPricingConfig();
    const checkInTime =
      activeHistory?.checkInTime ||
      activeHistory?.createdAt ||
      spot.parkingTime;

    const { durationMinutes, billableHours, amount } = calculateFee(
      checkInTime,
      now,
      pricing.ratePerHour,
      pricing.minBillableHours,
    );

    return res.status(200).json({
      success: true,
      message: "Checkout bill calculated. Complete payment to release slot.",
      data: {
        slotId: spot._id,
        slotname: spot.slotname,
        vehicalNumber: spot.vehicalNumber,
        billing: {
          checkInTime,
          estimatedCheckOutTime: now,
          durationMinutes,
          billableHours,
          ratePerHour: pricing.ratePerHour,
          minBillableHours: pricing.minBillableHours,
          amount,
          paymentStatus: "pending",
        },
      },
    });
  } catch (error) {
    console.error("Error calculating checkout bill:", error);
    return res.status(500).json({
      success: false,
      message: "Could not calculate checkout bill",
    });
  }
}

async function releaseParkingSlot(req, res) {
  try {
    const {
      slotId,
      paymentConfirmed,
      paymentMethod = "simulated_card",
    } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: user information missing",
      });
    }

    if (!slotId || !mongoose.Types.ObjectId.isValid(slotId)) {
      return res.status(400).json({
        success: false,
        message: "Valid slotId is required",
      });
    }

    // Block checkout/release unless payment action was triggered
    if (paymentConfirmed !== true) {
      return res.status(400).json({
        success: false,
        message: "Payment is required before completing checkout",
      });
    }

    const activeHistory = await ParkingHistory.findOne({
      spotId: slotId,
      userId,
      status: "active",
    });

    const releasedSpot = await ParkingSpot.findOneAndUpdate(
      {
        _id: slotId,
        booked: "booked",
        bookedBy: userId,
      },
      {
        $set: {
          booked: "available",
          vehicalNumber: null,
          bookedBy: null,
          parkingTime: null,
          lockedBy: null,
          lockExpiresAt: null,
        },
      },
      { new: true },
    );

    if (!releasedSpot) {
      return res.status(404).json({
        success: false,
        message: "Booked slot not found or not booked by you",
      });
    }

    const now = new Date();
    const pricing = await getPricingConfig();
    const checkInTime =
      activeHistory?.checkInTime ||
      activeHistory?.createdAt ||
      releasedSpot.parkingTime;

    const { durationMinutes, billableHours, amount } = calculateFee(
      checkInTime,
      now,
      pricing.ratePerHour,
      pricing.minBillableHours,
    );

    const updatedHistory = await ParkingHistory.findOneAndUpdate(
      {
        _id: activeHistory?._id,
        spotId: releasedSpot._id,
        userId,
        status: "active",
      },
      {
        $set: {
          checkOutTime: now,
          durationMinutes,
          ratePerHour: pricing.ratePerHour,
          amount,
          paymentStatus: "paid",
          paymentMethod,
          paidAt: now,
          status: "completed",
        },
      },
      { new: true },
    );

    return res.status(200).json({
      success: true,
      message: "Payment successful and parking slot released",
      data: {
        spot: releasedSpot,
        billing: {
          checkInTime,
          checkOutTime: now,
          durationMinutes,
          billableHours,
          ratePerHour: pricing.ratePerHour,
          minBillableHours: pricing.minBillableHours,
          amount,
          paymentStatus: "paid",
          paymentMethod,
          paidAt: now,
          historyId: updatedHistory?._id,
        },
      },
    });
  } catch (error) {
    console.error("Problem releasing parking slot:", error);
    return res
      .status(500)
      .json({ success: false, message: "Can't release parking slot" });
  }
}

module.exports = {
  getParkingSlotes,
  bookParkingSlotes,
  lockParkingSpot,
  releaseParkingSlot,
  getCheckoutBill,
};
