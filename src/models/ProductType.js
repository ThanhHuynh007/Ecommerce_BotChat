const mongoose = require("mongoose");

const productTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    normalized: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

productTypeSchema.pre("validate", function (next) {
  if (this.name) {
    this.name = this.name.trim();
    this.normalized = this.name.toLowerCase();
  }
  next();
});

const ProductType = mongoose.model("ProductType", productTypeSchema);

module.exports = ProductType;
