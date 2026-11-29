const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  authorName: { type: String, required: true },
  text: { type: String, required: true },
}, { timestamps: true });

const feedbackThreadSchema = new mongoose.Schema({
  assetReviewId: { type: mongoose.Schema.Types.ObjectId, ref: "AssetReview", required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  revisionNumber: { type: Number, default: 1 },
  isResolved: { type: Boolean, default: false },
  pinLocation: {
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  },
  comments: [commentSchema]
}, { timestamps: true });

module.exports = mongoose.model("FeedbackThread", feedbackThreadSchema);
