/** @format */

const express = require("express");
const {
  handleUserData,
  handleUserSignup,
} = require("../controllers/userController");

const router = express.Router();

router.get("/", handleUserData).post("/", handleUserSignup);

module.exports = router;
