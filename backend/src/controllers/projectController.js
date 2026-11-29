const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const Invoice = require("../models/Invoice");
const mongoose = require("mongoose");

// GET /api/projects
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find()
      .populate("workspaceId")
      .sort({ createdAt: -1 });

    // Fetch invoices for these projects
    const projectIds = projects.map(p => p._id);
    const invoices = await Invoice.find({ projectId: { $in: projectIds } });

    const invoicesByProject = {};
    invoices.forEach(inv => {
      const key = inv.projectId.toString();
      if (!invoicesByProject[key]) invoicesByProject[key] = [];
      invoicesByProject[key].push(inv);
    });

    const data = projects.map(p => ({
      ...p.toObject(),
      invoices: invoicesByProject[p._id.toString()] || []
    }));

    res.status(200).json({
      status: "success",
      count: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects
const createProject = async (req, res, next) => {
  try {
    const { title, client, category, status, progress, budget, workspaceId, milestones, invoices } = req.body;

    if (!title || !client) {
      return res.status(400).json({ status: "error", message: "Title and client are required" });
    }

    let targetWorkspaceId = workspaceId;
    if (!targetWorkspaceId || !mongoose.Types.ObjectId.isValid(targetWorkspaceId)) {
      // Find or create a default workspace
      let defaultWorkspace = await Workspace.findOne();
      if (!defaultWorkspace) {
        defaultWorkspace = new Workspace({ name: "Default Client Workspace" });
        await defaultWorkspace.save();
      }
      targetWorkspaceId = defaultWorkspace._id;
    }

    const project = new Project({
      workspaceId: targetWorkspaceId,
      title,
      client,
      category: category || "active",
      status: status || "Active",
      progress: progress || 0,
      budget: budget || 0,
      milestones: milestones || []
    });

    await project.save();

    // Create invoices if provided
    let createdInvoices = [];
    if (invoices && Array.isArray(invoices) && invoices.length > 0) {
      const invoiceDocs = invoices.map(inv => ({
        projectId: project._id,
        amount: inv.amount || 0,
        status: inv.status || "Pending",
        dueDate: inv.dueDate || new Date()
      }));
      createdInvoices = await Invoice.insertMany(invoiceDocs);
    }

    res.status(201).json({
      status: "success",
      data: {
        ...project.toObject(),
        invoices: createdInvoices
      },
      message: "Project created successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  createProject
};
