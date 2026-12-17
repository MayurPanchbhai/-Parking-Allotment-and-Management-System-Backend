/** @format */

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const userRouter = require("./src/routes/userRoutes");
const connectDB = require("./src/config/connectdb");
const bookRouter = require("./src/routes/bookRoutes");
const historyRouter = require("./src/routes/historyRoutes");
const { adminRouter } = require("./src/routes/adminRoutes");
const PORT = process.env.PORT || 5000;

const app = express();

app.use(express.json());
connectDB();
app.use(cors());

app.use("/user", userRouter);
app.use("/book", bookRouter);
app.use("/history", historyRouter);
app.use("/admin", adminRouter);

app.get("/", (req, res) => {
  res.send("hello from the server");
});

app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
