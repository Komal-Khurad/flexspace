const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, default: 'Studio owner' },
  avatar: { type: String, default: 'AM' },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
