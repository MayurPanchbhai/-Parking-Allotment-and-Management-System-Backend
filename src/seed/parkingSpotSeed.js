/** @format */

const mongoose = require("mongoose");
const dotenv = require("dotenv");

const ParkingSpot = require("../models/parkingSpotModel");

dotenv.config({ path: require("path").resolve(__dirname, "../../.env") });

const initialSpots = [
  {
    slotname: "A01",
  },
  {
    slotname: "A02",
  },
  {
    slotname: "A03",
  },
  {
    slotname: "A04",
  },
  {
    slotname: "A05",
  },
  {
    slotname: "A06",
  },
  {
    slotname: "A07",
  },
];

async function seedParkingSpots() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    await ParkingSpot.insertMany(initialSpots, { ordered: false });
    console.log("parking spots seeded");
  } catch (error) {
    console.error("problem adding parking spots", error.message);
  } finally {
    await mongoose.connection.close();
  }
}

seedParkingSpots();
