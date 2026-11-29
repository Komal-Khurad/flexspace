const mongoose = require("mongoose");

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['Pending', 'InProgress', 'Completed'], default: 'Pending' }
}, { timestamps: true });

const projectSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
  title: { type: String, required: true, trim: true },
  client: { type: String, required: true, trim: true },
  category: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
  status: { type: String, enum: ['Active', 'Completed', 'OnHold'], default: 'Active' },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  budget: { type: Number, default: 0 },
  milestones: [milestoneSchema]
}, { timestamps: true });

module.exports = mongoose.model("Project", projectSchema);

