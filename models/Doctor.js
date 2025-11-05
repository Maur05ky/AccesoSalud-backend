const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  specialty:   { type: String, required: true },
  center:      { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true }
}, { timestamps: true });

module.exports = mongoose.model("Doctor", doctorSchema);

