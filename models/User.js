const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    rut:    { type: String, required: true, unique: true },
    name:   { type: String, required: true },
    comuna: { type: String },
    phone:  { type: String },
    email:  { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.passwordHash; // ocultar hash al responder JSON
        return ret;
      }
    }
  }
);

// Asigna y encripta la contraseña
userSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, 10);
};

// Verifica contraseña
userSchema.methods.checkPassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

module.exports = mongoose.model("User", userSchema);
