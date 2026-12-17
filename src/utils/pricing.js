/** @format */

const { PricingConfig } = require("../models/pricingConfigModel");

async function getPricingConfig() {
  let config = await PricingConfig.findOne({ key: "default" });

  if (!config) {
    config = await PricingConfig.create({
      key: "default",
      ratePerHour: 20,
      minBillableHours: 1,
    });
  }

  return config;
}

function calculateFee(
  checkInTime,
  checkOutTime,
  ratePerHour = 20,
  minBillableHours = 1,
) {
  if (!checkInTime) {
    return {
      durationMinutes: 0,
      billableHours: minBillableHours,
      amount: minBillableHours * ratePerHour,
    };
  }

  const diffMs = Math.max(0, new Date(checkOutTime) - new Date(checkInTime));
  const durationMinutes = Math.ceil(diffMs / (1000 * 60));
  const billableHours = Math.max(
    minBillableHours,
    Math.ceil(durationMinutes / 60),
  );
  const amount = billableHours * ratePerHour;

  return { durationMinutes, billableHours, amount };
}

module.exports = { calculateFee, getPricingConfig };
