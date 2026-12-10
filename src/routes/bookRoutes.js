/** @format */

const express = require("express");
const {
  getParkingSlotes,
  bookParkingSlotes,
} = require("../controllers/parkingController");
const { verifyToken } = require("../middlewares/authMiddleware");

const bookRouter = express.Router();

bookRouter.use(verifyToken);

bookRouter.get("/", getParkingSlotes).post("/", bookParkingSlotes);

module.exports = bookRouter;
