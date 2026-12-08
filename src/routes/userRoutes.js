/** @format */

const express = require("express");
const {
  handleUserLogin,
  handleUserSignup,
} = require("../controllers/userController");

const router = express.Router();

router.get("/", handleUserLogin).post("/", handleUserSignup);

module.exports = router;
