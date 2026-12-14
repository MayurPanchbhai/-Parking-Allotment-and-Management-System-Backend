/** @format */

const express = require("express");
const {
  getParkingSlotes,
  bookParkingSlotes,
  lockParkingSpot,
  releaseParkingSlot,
} = require("../controllers/parkingController");
const { verifyToken } = require("../middlewares/authMiddleware");

const bookRouter = express.Router();

bookRouter.use(verifyToken);

bookRouter
  .get("/", getParkingSlotes)
  .post("/lock", lockParkingSpot)
  .post("/", bookParkingSlotes)
  .post("/release", releaseParkingSlot);

module.exports = bookRouter;
