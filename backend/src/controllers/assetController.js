const AssetReview = require("../models/AssetReview");
const FeedbackThread = require("../models/FeedbackThread");
const mongoose = require("mongoose");

// GET /api/assets/:projectId -> Fetches all assets and their associated pin/feedback threads
const getAssetReview = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ status: "error", message: "Invalid project ID format" });
    }

    const assets = await AssetReview.find({ projectId }).sort({ createdAt: -1 });

    if (!assets || assets.length === 0) {
      return res.status(200).json({ status: "success", data: [], message: "No asset reviews found for this project" });
    }

    // Fetch threads for all assets
    const assetIds = assets.map(asset => asset._id);
    const threads = await FeedbackThread.find({ assetReviewId: { $in: assetIds } })
      .sort({ createdAt: 1 })
      .populate("authorId", "name email avatar");

    // Group threads by assetReviewId
    const threadsByAsset = {};
    threads.forEach(thread => {
      const key = thread.assetReviewId.toString();
      if (!threadsByAsset[key]) {
        threadsByAsset[key] = [];
      }
      threadsByAsset[key].push(thread);
    });

    const result = assets.map(asset => ({
      ...asset.toObject(),
      threads: threadsByAsset[asset._id.toString()] || []
    }));

    res.status(200).json({
      status: "success",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/assets/threads -> Places a new pin comment thread with coordinates
const createFeedbackThread = async (req, res, next) => {
  try {
    const { assetReviewId, authorId, authorName, text, revisionNumber, pinLocation } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(assetReviewId)) {
      return res.status(400).json({ status: "error", message: "A valid assetReviewId is required" });
    }

    if (
      !pinLocation ||
      typeof pinLocation !== "object" ||
      Array.isArray(pinLocation) ||
      !Number.isFinite(pinLocation.x) ||
      !Number.isFinite(pinLocation.y) ||
      pinLocation.x < 0 ||
      pinLocation.x > 100 ||
      pinLocation.y < 0 ||
      pinLocation.y > 100
    ) {
      return res.status(400).json({ status: "error", message: "pinLocation.x and pinLocation.y must be percentages between 0 and 100" });
    }

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ status: "error", message: "Comment text is required" });
    }

    if (authorId && !mongoose.Types.ObjectId.isValid(authorId)) {
      return res.status(400).json({ status: "error", message: "Invalid authorId format" });
    }

    if (revisionNumber !== undefined && (!Number.isInteger(revisionNumber) || revisionNumber < 1)) {
      return res.status(400).json({ status: "error", message: "revisionNumber must be a positive integer" });
    }

    const asset = await AssetReview.findById(assetReviewId);
    if (!asset) {
      return res.status(404).json({ status: "error", message: "Asset review not found" });
    }

    const newThread = new FeedbackThread({
      assetReviewId,
      authorId,
      revisionNumber: revisionNumber === undefined ? asset.currentRevision : revisionNumber,
      pinLocation,
      comments: [
        {
          authorName: typeof authorName === "string" && authorName.trim() ? authorName.trim() : "Workspace member",
          text: text.trim()
        }
      ]
    });

    await newThread.save();

    res.status(201).json({
      status: "success",
      data: newThread,
      message: "Pin feedback thread created successfully"
    });
  } catch (error) {
    next(error);
  }
};

// POST/PATCH /api/assets/threads/:threadId/resolve -> Updates a thread's resolution status
const toggleResolveThread = async (req, res, next) => {
  try {
    const { threadId } = req.params;
    const { isResolved } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(threadId)) {
      return res.status(400).json({ status: "error", message: "Invalid thread ID format" });
    }

    const thread = await FeedbackThread.findById(threadId);
    if (!thread) {
      return res.status(404).json({ status: "error", message: "Feedback thread not found" });
    }

    thread.isResolved = typeof isResolved === "boolean" ? isResolved : !thread.isResolved;
    await thread.save();

    res.status(200).json({
      status: "success",
      data: thread,
      message: thread.isResolved ? "Thread resolved & pin removed" : "Thread unresolved"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAssetReview,
  getAssetsByProject: getAssetReview,
  createFeedbackThread,
  toggleResolveThread,
  resolveThread: toggleResolveThread
};

