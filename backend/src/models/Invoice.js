const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  amount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['Paid', 'Pending', 'Overdue'], default: 'Pending' },
  dueDate: { type: Date, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Invoice", invoiceSchema);
