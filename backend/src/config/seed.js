const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

const User = require('../models/User');
const Workspace = require('../models/Workspace');
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const AssetReview = require('../models/AssetReview');
const FeedbackThread = require('../models/FeedbackThread');

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/flexspace';
    console.log('[Seeder] Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('[Seeder] Connected successfully.');

    console.log('[Seeder] Clearing existing collections...');
    await User.deleteMany({});
    await Workspace.deleteMany({});
    await Project.deleteMany({});
    await Invoice.deleteMany({});
    await AssetReview.deleteMany({});
    await FeedbackThread.deleteMany({});
    console.log('[Seeder] Collections cleared.');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const users = await User.insertMany([
      { name: 'Alex Morgan', email: 'alex@flexspace.studio', password: hashedPassword, role: 'StudioOwner', avatar: 'AM' },
      { name: 'Jordan Lee', email: 'jordan@flexspace.studio', password: hashedPassword, role: 'StudioOwner', avatar: 'JL' },
      { name: 'Camila Reed', email: 'camila@acmecorp.com', password: hashedPassword, role: 'Client', avatar: 'CR' },
      { name: 'Amina Patel', email: 'amina@atlasfinance.com', password: hashedPassword, role: 'Client', avatar: 'AP' },
      { name: 'Daniel Cho', email: 'daniel@northstar.com', password: hashedPassword, role: 'Client', avatar: 'DC' },
      { name: 'Sofia Martinez', email: 'sofia@meridianhealth.com', password: hashedPassword, role: 'Client', avatar: 'SM' }
    ]);
    console.log(`[Seeder] Seeded ${users.length} users.`);

    const workspaces = await Workspace.insertMany([
      { name: 'Acme Corp Brand', ownerId: users[0]._id, clientId: users[2]._id },
      { name: 'Atlas Finance Dashboard', ownerId: users[0]._id, clientId: users[3]._id },
      { name: 'Northstar Omnichannel', ownerId: users[1]._id, clientId: users[4]._id }
    ]);
    console.log(`[Seeder] Seeded ${workspaces.length} workspaces.`);

    const projects = await Project.insertMany([
      { workspaceId: workspaces[0]._id, title: 'SaaS Redesign Phase 2', client: 'Acme Corp', category: 'active', status: 'Active', progress: 64, budget: 24500, milestones: [{ title: 'Wireframe Approval', dueDate: new Date(), status: 'Completed' }, { title: 'Frontend Sprint 1', dueDate: new Date(), status: 'InProgress' }] },
      { workspaceId: workspaces[1]._id, title: 'Investment Dashboard', client: 'Atlas Finance', category: 'active', status: 'Active', progress: 82, budget: 52000, milestones: [{ title: 'Stakeholder Interviews', dueDate: new Date(), status: 'Completed' }] }
    ]);
    console.log(`[Seeder] Seeded ${projects.length} projects.`);

    const invoices = await Invoice.insertMany([
      { projectId: projects[0]._id, amount: 8400, status: 'Overdue', dueDate: new Date() },
      { projectId: projects[1]._id, amount: 12500, status: 'Pending', dueDate: new Date() }
    ]);
    console.log(`[Seeder] Seeded ${invoices.length} invoices.`);

    console.log('[Seeder] Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error]:', error);
    process.exit(1);
  }
};

seedDatabase();
