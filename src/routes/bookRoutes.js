/** @format */

const express = require("express");
const {
  getParkingSlotes,
  bookParkingSlotes,
  lockParkingSpot,
  releaseParkingSlot,
  getCheckoutBill,
} = require("../controllers/parkingController");
const { verifyToken } = require("../middlewares/authMiddleware");

const bookRouter = express.Router();

bookRouter.use(verifyToken);

bookRouter
  .get("/", getParkingSlotes)
  .post("/lock", lockParkingSpot)
  .post("/", bookParkingSlotes)
  .post("/checkout-preview", getCheckoutBill)
  .post("/release", releaseParkingSlot);

module.exports = bookRouter;
