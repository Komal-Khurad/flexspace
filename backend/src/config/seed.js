const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/User");
const Workspace = require("../models/Workspace");
const Project = require("../models/Project");
const Invoice = require("../models/Invoice");
const AssetReview = require("../models/AssetReview");
const FeedbackThread = require("../models/FeedbackThread");

dotenv.config();

const SEED_PASSWORD = "password123";

const userSeeds = [
  { key: "alex", name: "Alex Morgan", email: "alex@flexspace.studio", role: "StudioOwner", avatar: "AM" },
  { key: "jordan", name: "Jordan Lee", email: "jordan@flexspace.studio", role: "StudioOwner", avatar: "JL" },
  { key: "camila", name: "Camila Reed", email: "camila@acmecorp.com", role: "Client", avatar: "CR" },
  { key: "amina", name: "Amina Patel", email: "amina@atlasfinance.com", role: "Client", avatar: "AP" },
  { key: "daniel", name: "Daniel Cho", email: "daniel@northstar.com", role: "Client", avatar: "DC" },
  { key: "sofia", name: "Sofia Martinez", email: "sofia@meridianhealth.com", role: "Client", avatar: "SM" },
  { key: "taylor", name: "Taylor Brooks", email: "taylor@flexspace.studio", role: "StudioMember", avatar: "TB" },
  { key: "morgan", name: "Morgan Ellis", email: "morgan@flexspace.studio", role: "StudioMember", avatar: "ME" },
];

const workspaceSeeds = [
  { key: "acme", name: "Acme Corp Brand", owner: "alex", client: "camila", team: ["taylor"] },
  { key: "stellar", name: "Stellar App Launch", owner: "alex", client: "amina", team: ["morgan"] },
  { key: "apex", name: "Apex Corp SEO", owner: "jordan", client: "daniel", team: ["taylor", "morgan"] },
  { key: "vortex", name: "Vortex E-Commerce", owner: "jordan", client: "sofia", team: ["taylor"] },
  { key: "nexus", name: "Nexus Design Retainer", owner: "alex", client: "amina", team: ["morgan"] },
];

const daysFromNow = (days) => {
  const date = new Date();
  date.setUTCHours(12, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
};

const milestone = (title, days, status) => ({
  title,
  dueDate: daysFromNow(days),
  status,
});

const projectSeeds = [
  {
    key: "acme-redesign",
    workspace: "acme",
    title: "SaaS Redesign Phase 2",
    client: "Acme Corp",
    category: "active",
    status: "Active",
    progress: 64,
    budget: 24500,
    milestones: [
      milestone("Discovery and stakeholder interviews", -28, "Completed"),
      milestone("V1 Canvas Delivery", -8, "Completed"),
      milestone("Revisions and accessibility review", 6, "InProgress"),
      milestone("Final sign-off and handoff", 20, "Pending"),
    ],
  },
  {
    key: "acme-brand",
    workspace: "acme",
    title: "Brand System Modernization",
    client: "Acme Corp",
    category: "active",
    status: "Active",
    progress: 35,
    budget: 18600,
    milestones: [
      milestone("Brand discovery workshop", -12, "Completed"),
      milestone("Visual direction concepts", 4, "InProgress"),
      milestone("Design system and usage guide", 18, "Pending"),
      milestone("Final approval and delivery", 30, "Pending"),
    ],
  },
  {
    key: "stellar-mobile",
    workspace: "stellar",
    title: "Stellar Mobile App Launch",
    client: "Stellar App",
    category: "active",
    status: "Active",
    progress: 15,
    budget: 38200,
    milestones: [
      milestone("Product discovery", -3, "InProgress"),
      milestone("V1 Canvas Delivery", 14, "Pending"),
      milestone("Usability revisions", 28, "Pending"),
      milestone("Launch-ready handoff", 42, "Pending"),
    ],
  },
  {
    key: "apex-seo",
    workspace: "apex",
    title: "Apex Organic Growth Program",
    client: "Apex Corp",
    category: "active",
    status: "Active",
    progress: 42,
    budget: 22750,
    milestones: [
      milestone("Technical SEO audit", -15, "Completed"),
      milestone("Content architecture", -2, "InProgress"),
      milestone("Landing page optimization", 12, "Pending"),
      milestone("Performance review", 26, "Pending"),
    ],
  },
  {
    key: "vortex-storefront",
    workspace: "vortex",
    title: "Vortex E-Commerce Storefront",
    client: "Vortex Commerce",
    category: "active",
    status: "Active",
    progress: 90,
    budget: 46800,
    milestones: [
      milestone("Commerce discovery", -35, "Completed"),
      milestone("V1 storefront canvas", -20, "Completed"),
      milestone("Checkout and mobile revisions", -5, "Completed"),
      milestone("Final sign-off and launch", 5, "InProgress"),
    ],
  },
  {
    key: "vortex-merchandising",
    workspace: "vortex",
    title: "Merchandising UX Optimization",
    client: "Vortex Commerce",
    category: "active",
    status: "Active",
    progress: 58,
    budget: 19400,
    milestones: [
      milestone("Catalog behavior review", -18, "Completed"),
      milestone("Search and filter prototypes", -4, "Completed"),
      milestone("Revisions and validation", 9, "InProgress"),
      milestone("Final sign-off", 23, "Pending"),
    ],
  },
  {
    key: "nexus-retainer",
    workspace: "nexus",
    title: "Nexus Design Retainer",
    client: "Nexus Studio",
    category: "active",
    status: "Active",
    progress: 74,
    budget: 12600,
    milestones: [
      milestone("Monthly planning and intake", -10, "Completed"),
      milestone("V1 Canvas Delivery", -2, "Completed"),
      milestone("Creative revisions", 8, "InProgress"),
      milestone("Monthly final sign-off", 19, "Pending"),
    ],
  },
];

const invoiceSeeds = [
  { project: "acme-redesign", amount: 8400, status: "Overdue", dueDate: new Date("2026-11-18T12:00:00.000Z") },
  { project: "acme-brand", amount: 6200, status: "Paid", dueDate: new Date("2026-11-10T12:00:00.000Z") },
  { project: "stellar-mobile", amount: 9550, status: "Pending", dueDate: new Date("2026-12-10T12:00:00.000Z") },
  { project: "apex-seo", amount: 4300, status: "Overdue", dueDate: new Date("2026-11-22T12:00:00.000Z") },
  { project: "vortex-storefront", amount: 14400, status: "Paid", dueDate: new Date("2026-11-05T12:00:00.000Z") },
  { project: "vortex-merchandising", amount: 6250, status: "Pending", dueDate: new Date("2026-12-07T12:00:00.000Z") },
  { project: "nexus-retainer", amount: 3150, status: "Paid", dueDate: new Date("2026-11-02T12:00:00.000Z") },
];

const assetSeeds = [
  { key: "acme-hero", project: "acme-redesign", assetName: "Acme SaaS Homepage Hero", currentRevision: 3, status: "ChangesRequested", colors: ["#172554", "#38bdf8"] },
  { key: "acme-guide", project: "acme-brand", assetName: "Acme Brand Style Guide", currentRevision: 2, status: "Pending", colors: ["#431407", "#fb923c"] },
  { key: "stellar-wireframe", project: "stellar-mobile", assetName: "Stellar Mobile App Wireframes", currentRevision: 1, status: "Pending", colors: ["#312e81", "#a78bfa"] },
  { key: "apex-landing", project: "apex-seo", assetName: "Apex Search Landing Canvas", currentRevision: 4, status: "Approved", colors: ["#064e3b", "#34d399"] },
  { key: "vortex-checkout", project: "vortex-storefront", assetName: "Vortex Checkout Flow", currentRevision: 5, status: "ChangesRequested", colors: ["#7f1d1d", "#fb7185"] },
  { key: "vortex-catalog", project: "vortex-merchandising", assetName: "Vortex Product Catalog UI", currentRevision: 2, status: "Pending", colors: ["#713f12", "#facc15"] },
  { key: "nexus-board", project: "nexus-retainer", assetName: "Nexus Quarterly Moodboard", currentRevision: 6, status: "Approved", colors: ["#164e63", "#67e8f9"] },
];

const feedbackSeeds = [
  { asset: "acme-hero", author: "camila", x: 24.5, y: 45.2, isResolved: false, text: "Please increase the contrast on the primary call-to-action before sign-off." },
  { asset: "acme-hero", author: "taylor", x: 71.2, y: 18.6, isResolved: true, text: "The navigation spacing is aligned with the approved desktop grid." },
  { asset: "acme-guide", author: "alex", x: 38.4, y: 62.7, isResolved: false, text: "Can we include the accessible color pairing beside each palette swatch?" },
  { asset: "acme-guide", author: "camila", x: 82.1, y: 29.8, isResolved: true, text: "Approved the updated logo clear-space guidance." },
  { asset: "stellar-wireframe", author: "amina", x: 52.3, y: 34.1, isResolved: false, text: "Move the onboarding progress indicator closer to the screen title." },
  { asset: "stellar-wireframe", author: "morgan", x: 19.8, y: 77.4, isResolved: false, text: "The secondary action should remain visible above the keyboard fold." },
  { asset: "apex-landing", author: "daniel", x: 63.6, y: 48.9, isResolved: true, text: "This headline hierarchy is approved for the organic search campaign." },
  { asset: "apex-landing", author: "jordan", x: 33.2, y: 22.5, isResolved: false, text: "Please add the revised meta description to the handoff notes." },
  { asset: "vortex-checkout", author: "sofia", x: 44.7, y: 56.3, isResolved: false, text: "Show delivery estimates before the customer reaches payment details." },
  { asset: "vortex-checkout", author: "taylor", x: 88.4, y: 81.6, isResolved: true, text: "The order summary now remains pinned on wide screens." },
  { asset: "vortex-catalog", author: "sofia", x: 27.1, y: 39.5, isResolved: false, text: "Add a clear reset action when several product filters are active." },
  { asset: "vortex-catalog", author: "morgan", x: 69.8, y: 66.2, isResolved: true, text: "The product-card image crop has been approved." },
  { asset: "nexus-board", author: "amina", x: 35.6, y: 28.4, isResolved: false, text: "Please keep the type scale consistent with the retainer design system." },
  { asset: "nexus-board", author: "alex", x: 76.3, y: 73.1, isResolved: true, text: "The final palette and material references are approved." },
];

const createPreviewUrl = (assetName, colors) => {
  const label = assetName.replace(/[<>&]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs><rect width="1200" height="1500" fill="#f3f4f6"/><rect x="150" y="100" width="900" height="1300" rx="28" fill="url(#bg)"/><circle cx="820" cy="500" r="220" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><circle cx="820" cy="500" r="160" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M250 1040h700M250 1095h520M250 1150h610" stroke="#fff" stroke-opacity=".45" stroke-width="8" stroke-linecap="round"/><text x="250" y="300" fill="#fff" font-family="Arial,sans-serif" font-size="30" letter-spacing="8">FLEXSPACE REVIEW</text><text x="250" y="900" fill="#fff" font-family="Arial,sans-serif" font-size="58" font-weight="700">${label}</text><text x="250" y="1260" fill="#fff" font-family="Arial,sans-serif" font-size="22" opacity=".8">SEED REVIEW PREVIEW · REVISION</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const runPhase = async (label, operation) => {
  console.log(`[Seeder] ${label}...`);
  try {
    const result = await operation();
    console.log(`[Seeder] ${label} complete.`);
    return result;
  } catch (error) {
    console.error(`[Seeder] ${label} failed: ${error.message}`);
    throw error;
  }
};

const ensureDocument = async (Model, filter, values) => {
  const existing = await Model.findOne(filter);
  if (existing) return existing;
  return Model.create(values);
};

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://localhost:27017/flexspace";
    console.log("[Seeder] Connecting to the configured MongoDB database...");
    const connection = await mongoose.connect(mongoUri);
    console.log(`[Seeder] Connected to MongoDB host ${connection.connection.host}.`);
    console.log("[Seeder] Seed mode is additive and idempotent; existing collections are not cleared.");

    const usersByKey = await runPhase("Ensuring 8 user accounts", async () => {
      const users = {};
      for (const userSeed of userSeeds) {
        users[userSeed.key] = await ensureDocument(
          User,
          { email: userSeed.email },
          {
            name: userSeed.name,
            email: userSeed.email,
            password: SEED_PASSWORD,
            role: userSeed.role,
            avatar: userSeed.avatar,
          },
        );
      }
      return users;
    });

    const workspacesByKey = await runPhase("Ensuring 5 connected workspaces", async () => {
      const workspaces = {};
      for (const workspaceSeed of workspaceSeeds) {
        const teamMemberIds = workspaceSeed.team.map((key) => usersByKey[key]._id);
        const workspace = await Workspace.findOneAndUpdate(
          { name: workspaceSeed.name },
          {
            $setOnInsert: {
              name: workspaceSeed.name,
              ownerId: usersByKey[workspaceSeed.owner]._id,
              clientId: usersByKey[workspaceSeed.client]._id,
            },
            $addToSet: { teamMemberIds: { $each: teamMemberIds } },
          },
          { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
        );
        workspaces[workspaceSeed.key] = workspace;
      }
      return workspaces;
    });

    const projectsByKey = await runPhase("Ensuring 7 projects and milestone plans", async () => {
      const projects = {};
      for (const projectSeed of projectSeeds) {
        const filter = { workspaceId: workspacesByKey[projectSeed.workspace]._id, title: projectSeed.title };
        let project = await Project.findOne(filter);
        if (!project) {
          project = await Project.create({
            workspaceId: filter.workspaceId,
            title: projectSeed.title,
            client: projectSeed.client,
            category: projectSeed.category,
            status: projectSeed.status,
            progress: projectSeed.progress,
            budget: projectSeed.budget,
            milestones: projectSeed.milestones,
          });
        } else if (
          projectSeed.key === "acme-redesign" &&
          project.milestones.length === 2 &&
          project.milestones.every((item) => ["Wireframe Approval", "Frontend Sprint 1"].includes(item.title))
        ) {
          const legacyTitles = {
            "Wireframe Approval": "V1 Canvas Delivery",
            "Frontend Sprint 1": "Revisions and accessibility review",
          };
          const existingByTitle = new Map(
            project.milestones.map((item) => [legacyTitles[item.title], item]),
          );
          project.milestones = projectSeed.milestones.map((planned) => {
            const existing = existingByTitle.get(planned.title);
            if (!existing) return planned;
            existing.title = planned.title;
            return existing.toObject();
          });
          await project.save();
        } else {
          let milestonesAdded = false;
          for (const plannedMilestone of projectSeed.milestones) {
            if (
              project.milestones.length < 5 &&
              !project.milestones.some((current) => current.title === plannedMilestone.title)
            ) {
              project.milestones.push(plannedMilestone);
              milestonesAdded = true;
            }
          }
          if (milestonesAdded) await project.save();
        }
        projects[projectSeed.key] = project;
      }
      return projects;
    });

    await runPhase("Ensuring 7 invoice records", async () => {
      for (const invoiceSeed of invoiceSeeds) {
        const projectId = projectsByKey[invoiceSeed.project]._id;
        await Invoice.findOneAndUpdate(
          { projectId, amount: invoiceSeed.amount, dueDate: invoiceSeed.dueDate },
          { $setOnInsert: { projectId, amount: invoiceSeed.amount, status: invoiceSeed.status, dueDate: invoiceSeed.dueDate } },
          { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
        );
      }
    });

    const assetsByKey = await runPhase("Ensuring 7 asset review canvases", async () => {
      const assets = {};
      for (const assetSeed of assetSeeds) {
        const projectId = projectsByKey[assetSeed.project]._id;
        assets[assetSeed.key] = await AssetReview.findOneAndUpdate(
          { projectId, assetName: assetSeed.assetName },
          {
            $setOnInsert: {
              projectId,
              assetName: assetSeed.assetName,
              currentRevision: assetSeed.currentRevision,
              fileUrl: createPreviewUrl(assetSeed.assetName, assetSeed.colors),
              status: assetSeed.status,
            },
          },
          { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
        );
      }
      return assets;
    });

    await runPhase(`Ensuring ${feedbackSeeds.length} coordinate feedback threads`, async () => {
      for (const feedback of feedbackSeeds) {
        const assetReviewId = assetsByKey[feedback.asset]._id;
        const authorId = usersByKey[feedback.author]._id;
        const pinLocation = { x: feedback.x, y: feedback.y };
        await FeedbackThread.findOneAndUpdate(
          {
            assetReviewId,
            revisionNumber: assetsByKey[feedback.asset].currentRevision,
            "pinLocation.x": feedback.x,
            "pinLocation.y": feedback.y,
          },
          {
            $setOnInsert: {
              assetReviewId,
              authorId,
              revisionNumber: assetsByKey[feedback.asset].currentRevision,
              isResolved: feedback.isResolved,
              pinLocation,
              comments: [{ authorName: usersByKey[feedback.author].name, text: feedback.text }],
            },
          },
          { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
        );
      }
    });

    console.log("[Seeder] Provisioning completed: users, workspaces, projects, milestones, invoices, assets, and feedback threads are linked.");
    await mongoose.disconnect();
    console.log("[Seeder] MongoDB connection closed cleanly.");
    process.exit(0);
  } catch (error) {
    console.error("[Seeder Error] Database provisioning failed:", error);
    if (mongoose.connection.readyState !== 0) {
      try {
        await mongoose.disconnect();
      } catch (disconnectError) {
        console.error("[Seeder Error] Failed to close the MongoDB connection:", disconnectError);
      }
    }
    process.exit(1);
  }
};

seedDatabase();
