/** @format */

const dotenv = require("dotenv");
const mongoose = require("mongoose");
const ParkingHistory = require("../models/parkingHistoryModel");
const ParkingSpot = require("../models/parkingSpotModel");
const User = require("../models/userModel");

dotenv.config({ path: require("path").resolve(__dirname, "../../.env") });

async function seedParkingHistory() {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL is missing from .env");
    }

    await mongoose.connect(process.env.MONGO_URL);

    // Use real records so history references can be populated by the API.
    const [users, spots] = await Promise.all([
      User.find({}).sort({ createdAt: 1 }).limit(5),
      ParkingSpot.find({}).sort({ slotname: 1 }).limit(7),
    ]);

    if (users.length === 0) {
      throw new Error("No users found. Sign up at least one user first.");
    }
    if (spots.length === 0) {
      throw new Error("No parking spots found. Run the parking spot seed first.");
    }

    // Remove prior demo rows, making this script safe to run repeatedly.
    await ParkingHistory.deleteMany({ slotname: /^DEMO-/ });

    const now = Date.now();
    const entries = Array.from({ length: 30 }, (_, index) => {
      const user = users[index % users.length];
      const spot = spots[index % spots.length];
      const checkInTime = new Date(now - (index + 1) * 3 * 60 * 60 * 1000);
      const isActive = index === 0;

      return {
        spotId: spot._id,
        // Mark demo rows so reruns can replace them without touching real history.
        slotname: `DEMO-${spot.slotname}`,
        userId: user._id,
        vehicalNumber: user.vehicleNumber || `DEMO${String(index + 1).padStart(4, "0")}`,
        checkInTime,
        checkOutTime: isActive
          ? null
          : new Date(checkInTime.getTime() + (45 + index * 10) * 60 * 1000),
        status: isActive ? "active" : "completed",
      };
    });

    const created = await ParkingHistory.insertMany(entries);
    console.log(`Added ${created.length} demo parking history records.`);
  } catch (error) {
    console.error("Could not seed parking history:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedParkingHistory();
