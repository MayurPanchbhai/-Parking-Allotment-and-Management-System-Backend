/** @format */

const express = require("express");
const {
  getAllParkingSlotes,
  addParkingSlotes,
  deleteParkingSlotes,
} = require("../controllers/adminController");

const adminRouter = express.Router();

adminRouter
  .get("/", getAllParkingSlotes)
  .post("/", addParkingSlotes)
  .delete("/:slotId", deleteParkingSlotes);

module.exports = { adminRouter };
