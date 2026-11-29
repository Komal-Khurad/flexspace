const express = require("express");
const router = express.Router();
const {
  getAssetsByProject,
  createFeedbackThread,
  resolveThread
} = require("../controllers/assetController");

router.get("/:projectId", getAssetsByProject);
router.post("/thread", createFeedbackThread);
router.patch("/thread/:threadId/resolve", resolveThread);

module.exports = router;
