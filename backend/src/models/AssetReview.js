const mongoose = require("mongoose");

const assetReviewSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  assetName: { type: String, required: true },
  currentRevision: { type: Number, default: 1 },
  fileUrl: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'ChangesRequested'], default: 'Pending' },
}, { timestamps: true });

module.exports = mongoose.model("AssetReview", assetReviewSchema);
