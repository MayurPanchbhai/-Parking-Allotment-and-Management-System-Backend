/** @format */

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const useRouter = require("./src/routes/userRoutes");
const connectDB = require("./src/config/connectdb");
const PORT = process.env.PORT || 5000;

const app = express();

app.use(express.json());
connectDB();
app.use(cors());

app.use("/user", useRouter);

app.get("/", (req, res) => {
  res.send("hello from the server");
});

app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
