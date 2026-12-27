const mongoose = require("mongoose");

const equipmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },

    description: { type: String, default: "", trim: true },

    applications: { type: [String], default: [] },

    specs: {
      type: [
        {
          _id: false,
          label: { type: String, required: true, trim: true },
          value: { type: String, required: true, trim: true },
        },
      ],
      default: [],
    },

    status: {
      type: String,
      enum: ["Operational", "Under Maintenance", "Out of Service"],
      default: "Operational",
    },

    image: {
      url: { type: String, default: "" },
      public_id: { type: String, default: "" },
    },

    // Controls display order
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Equipment", equipmentSchema);
