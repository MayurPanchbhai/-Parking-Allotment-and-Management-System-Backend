/** @format */

const dotenv = require("dotenv");
const { default: mongoose } = require("mongoose");
dotenv.config();

const MONGO_URL = process.env.MONGO_URL;
const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to Mongo DB ");
  } catch (error) {
    console.error("Mongoose connection error:", error);
  }
};

module.exports = connectDB;
