const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    user:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    center: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true }, // 👈 lo usas en server.js
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },

    date:   { type: String, required: true }, // formato esperado: "YYYY-MM-DD"
    time:   { type: String, required: true }, // formato esperado: "HH:mm"

    status: { type: String, default: "Reservado" } // Reservado | Cancelado (si luego quieres manejarlo)
  },
  { timestamps: true }
);

// Evita duplicados: mismo doctor + fecha + hora
appointmentSchema.index({ doctor: 1, date: 1, time: 1 }, { unique: true });

module.exports = mongoose.model("Appointment", appointmentSchema);

