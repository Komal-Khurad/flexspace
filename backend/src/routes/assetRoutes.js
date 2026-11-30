const express = require("express");
const router = express.Router();
const {
  getAssetReview,
  createFeedbackThread,
  toggleResolveThread
} = require("../controllers/assetController");

router.get("/:projectId", getAssetReview);
router.post("/threads", createFeedbackThread);
router.post("/thread", createFeedbackThread); // Alias for compatibility
router.post("/threads/:threadId/resolve", toggleResolveThread);
router.post("/thread/:threadId/resolve", toggleResolveThread); // Alias for compatibility
router.patch("/threads/:threadId/resolve", toggleResolveThread);
router.patch("/thread/:threadId/resolve", toggleResolveThread); // Alias for compatibility

module.exports = router;

