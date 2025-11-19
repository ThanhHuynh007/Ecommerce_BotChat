const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    label: { type: String, default: "" },
    recipientName: { type: String, default: "" },
    phone: { type: String, default: "" },
    addressLine: { type: String, required: true },
    city: { type: String, default: "" },
    district: { type: String, default: "" },
    ward: { type: String, default: "" },
    province: { type: String, default: "" },
    country: { type: String, default: "Vietnam" },
    postalCode: { type: String, default: "" },
    note: { type: String, default: "" },
    isDefault: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

const Address = mongoose.model("Address", addressSchema);

module.exports = Address;
