const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "", trim: true, maxlength: 300 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
