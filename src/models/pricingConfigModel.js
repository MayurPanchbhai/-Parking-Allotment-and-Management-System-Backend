/** @format */

const mongoose = require("mongoose");

const pricingConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
    },
    ratePerHour: {
      type: Number,
      required: true,
      min: 0,
      default: 20,
    },
    minBillableHours: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
  },
  { timestamps: true },
);
const PricingConfig = mongoose.model("PricingConfig", pricingConfigSchema);

module.exports = { PricingConfig };
