/** @format */

const ParkingHistory = require("../models/parkingHistoryModel");

async function getHistory(req, res) {
  try {
    const { sort = "newest", field = "slotname" } = req.query;

    let sortOption = { createdAt: -1 }; // default: newest first

    if (sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else if (sort === "az") {
      const targetField = field === "vehicle" ? "vehicalNumber" : "slotname";
      sortOption = { [targetField]: 1 };
    } else if (sort === "za") {
      const targetField = field === "vehicle" ? "vehicalNumber" : "slotname";
      sortOption = { [targetField]: -1 };
    }

    const data = await ParkingHistory.find({})
      .populate("userId", "name email contactNumber")
      .populate("spotId", "slotname")
      .sort(sortOption);

    return res.status(200).json({
      success: true,
      message: "History got executed successfully",
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "failed to fetch history data",
      error: error.message,
    });
  }
}

module.exports = { getHistory };
