const mongoose = require("mongoose");

// Builds a handler for PUT { ids: [...] } that saves each document's position
module.exports = (Model, field) => async (req, res) => {
  const ids = req.body?.ids;

  const valid =
    Array.isArray(ids) &&
    ids.length > 0 &&
    ids.every((id) => typeof id === "string" && mongoose.isValidObjectId(id)) &&
    new Set(ids).size === ids.length;

  if (!valid) {
    return res.status(400).json({
      success: false,
      message: "A list of unique record ids is required.",
    });
  }

  try {
    await Model.bulkWrite(
      ids.map((id, index) => ({
        updateOne: { filter: { _id: id }, update: { $set: { [field]: index } } },
      }))
    );

    res.json({ success: true, message: "Order saved successfully." });
  } catch (err) {
    console.error("Reorder error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
