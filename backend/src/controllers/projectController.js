const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const Invoice = require("../models/Invoice");
const mongoose = require("mongoose");

const getDashboardData = async (req, res, next) => {
  try {
    const user = req.user;
    let query = {};
    if (user.role === 'Client') {
      const workspaces = await Workspace.find({ clientId: user._id });
      const workspaceIds = workspaces.map(w => w._id);
      query = { workspaceId: { $in: workspaceIds } };
    }
    const projects = await Project.find(query).populate("workspaceId").sort({ createdAt: -1 });
    const projectIds = projects.map(p => p._id);
    const invoices = await Invoice.find({ projectId: { $in: projectIds } });
    const totalActiveContracts = projects.filter(p => p.status === 'Active').length;
    const aggregatedPipelineValue = projects.filter(p => p.status === 'Active').reduce((sum, p) => sum + (p.budget || 0), 0);
    const paidRevenue = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + (i.amount || 0), 0);
    const pendingInvoicesCount = invoices.filter(i => i.status === 'Pending').length;
    res.status(200).json({
      status: "success",
      data: {
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
        metrics: { totalActiveContracts, aggregatedPipelineValue, paidRevenue, pendingInvoicesCount },
        projects,
        invoices
      }
    });
  } catch (error) { next(error); }
};

const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ status: "error", message: "Invalid ID format" });
    const project = await Project.findById(id).populate("workspaceId");
    if (!project) return res.status(404).json({ status: "error", message: "Project not found" });
    const invoices = await Invoice.find({ projectId: project._id });
    res.status(200).json({ status: "success", data: { ...project.toObject(), invoices } });
  } catch (error) { next(error); }
};

const updateProjectProgress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { milestoneId, milestoneStatus } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ status: "error", message: "Invalid ID format" });
    if (!mongoose.Types.ObjectId.isValid(milestoneId)) return res.status(400).json({ status: "error", message: "A valid milestoneId is required" });
    if (!['Pending', 'InProgress', 'Completed'].includes(milestoneStatus)) {
      return res.status(400).json({ status: "error", message: "milestoneStatus must be Pending, InProgress, or Completed" });
    }
    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ status: "error", message: "Project not found" });
    const milestone = project.milestones.id(milestoneId);
    if (!milestone) return res.status(404).json({ status: "error", message: "Milestone not found" });
    milestone.status = milestoneStatus;
    if (project.milestones && project.milestones.length > 0) {
      const completedCount = project.milestones.filter(m => m.status === 'Completed').length;
      project.progress = Math.round((completedCount / project.milestones.length) * 100);
      if (project.progress === 100) {
        project.status = 'Completed';
        project.category = 'completed';
      } else if (project.status === 'Completed') {
        project.status = 'Active';
        project.category = 'active';
      }
    }
    await project.save();
    res.status(200).json({ status: "success", data: project, message: "Project updated successfully" });
  } catch (error) { next(error); }
};

const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find().populate("workspaceId").sort({ createdAt: -1 });
    const projectIds = projects.map(p => p._id);
    const invoices = await Invoice.find({ projectId: { $in: projectIds } });
    const invoicesByProject = {};
    invoices.forEach(inv => {
      const key = inv.projectId.toString();
      if (!invoicesByProject[key]) invoicesByProject[key] = [];
      invoicesByProject[key].push(inv);
    });
    const data = projects.map(p => ({ ...p.toObject(), invoices: invoicesByProject[p._id.toString()] || [] }));
    res.status(200).json({ status: "success", count: data.length, data });
  } catch (error) { next(error); }
};

const createProject = async (req, res, next) => {
  try {
    const { title, client, category, status, progress, budget, workspaceId, milestones, invoices } = req.body;
    if (!title || !client) return res.status(400).json({ status: "error", message: "Title and client are required" });
    let targetWorkspaceId = workspaceId;
    if (!targetWorkspaceId || !mongoose.Types.ObjectId.isValid(targetWorkspaceId)) {
      let defaultWorkspace = await Workspace.findOne();
      if (!defaultWorkspace) {
        defaultWorkspace = new Workspace({ name: "Default Client Workspace", ownerId: req.user ? req.user._id : new mongoose.Types.ObjectId() });
        await defaultWorkspace.save();
      }
      targetWorkspaceId = defaultWorkspace._id;
    }
    const project = new Project({ workspaceId: targetWorkspaceId, title, client, category: category || "active", status: status || "Active", progress: progress || 0, budget: budget || 0, milestones: milestones || [] });
    await project.save();
    let createdInvoices = [];
    if (invoices && Array.isArray(invoices) && invoices.length > 0) {
      const invoiceDocs = invoices.map(inv => ({ projectId: project._id, amount: inv.amount || 0, status: inv.status || "Pending", dueDate: inv.dueDate || new Date() }));
      createdInvoices = await Invoice.insertMany(invoiceDocs);
    }
    res.status(201).json({ status: "success", data: { ...project.toObject(), invoices: createdInvoices }, message: "Project created successfully" });
  } catch (error) { next(error); }
};

module.exports = {
  getDashboardData,
  getProjectById,
  updateProjectProgress,
  getProjects,
  createProject
};

