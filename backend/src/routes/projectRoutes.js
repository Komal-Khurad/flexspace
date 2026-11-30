const express = require("express");
const router = express.Router();
const {
  getProjects,
  createProject,
  getDashboardData,
  getProjectById,
  updateProjectProgress
} = require("../controllers/projectController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

router.get("/dashboard", protect, getDashboardData);
router.get("/projects", getProjects);
router.get("/projects/:id", protect, getProjectById);
router.post("/projects", protect, restrictTo("StudioOwner", "StudioMember"), createProject);
router.patch("/projects/:id/milestones", protect, restrictTo("StudioOwner", "StudioMember"), updateProjectProgress);

module.exports = router;

