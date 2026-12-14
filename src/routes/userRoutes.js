/** @format */

const express = require("express");
const {
  handleUserLogin,
  handleUserSignup,
  getCurrentUser,
} = require("../controllers/userController");
const { verifyToken } = require("../middlewares/authMiddleware");

const router = express.Router();

router
  .get("/", verifyToken, getCurrentUser)
  .post("/login", handleUserLogin)
  .post("/signup", handleUserSignup);

module.exports = router;
