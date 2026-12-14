/** @format */

const express = require("express");
const { getHistory } = require("../controllers/historyController");
const { checkUserrole } = require("../middlewares/checkUserMiddleware");
const { verifyToken } = require("../middlewares/authMiddleware");

const historyRouter = express.Router();

historyRouter.get("/", verifyToken, checkUserrole, getHistory);

module.exports = historyRouter;
