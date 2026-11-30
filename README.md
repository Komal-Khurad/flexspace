# FlexSpace — Premium B2B Freelancer Client Portal

<div align="center">
  <p><strong>Transforming Freelancer-Client Collaboration with Enterprise-Grade MERN Architecture</strong></p>
  <p>
    <img src="https://img.shields.io/badge/Stack-MERN%20(MongoDB%2C%20Express%2C%20React%2C%20Node.js)-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="MERN Stack">
    <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License">
    <img src="https://img.shields.io/badge/Status-Production%20Ready-success" alt="Status">
  </p>
</div>

---

## 🚀 Problem Statement

Freelancers and micro-agencies often struggle with chaotic communication, fragmented invoice tracking, lost feedback loops, and scattered project assets across endless email threads and Slack channels. This leads to scope creep, delayed payments, and unprofessional client onboarding experiences.

**FlexSpace** solves this by providing a unified, secure, white-labeled B2B Client Portal. It gives each client a dedicated workspace to view real-time project milestones, inspect milestone deliveries, download invoices, and review design or code deliverables without friction.

---

## 🏛️ Architectural Overview

FlexSpace is built on a modular, enterprise-grade **MERN** stack architecture designed for performance, security, and scalability.

```
FlexSpace/
├── backend/                  # Node.js & Express API Server
│   ├── src/
│   │   ├── config/           # Database & environment configurations
│   │   ├── controllers/      # Business logic controllers
│   │   ├── middleware/       # JWT auth & security middleware
│   │   ├── models/           # Mongoose ODM schemas
│   │   ├── routes/           # REST API endpoints
│   │   └── server.js         # Entry point & Express server bootstrap
│   ├── .env                  # Environment variables (git-ignored)
│   └── package.json
├── frontend/                 # React & Vite Client Portal
│   ├── public/               # Static assets & favicons
│   ├── src/                  # Components, pages, hooks, and views
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js
└── .gitignore                # Global ignore rules for secrets & node_modules
```

### Key Architectural Pillars:
- **API Security:** Stateless JWT (JSON Web Tokens) authentication with secure HTTP-only cookie patterns and bcryptjs password hashing.
- **Data Integrity:** Strict runtime validation using Zod for incoming payloads and Mongoose schemas for MongoDB document validation.
- **Modern Frontend UX:** Powered by Vite, React, and Tailwind CSS for lightning-fast asset loading and responsive design.

---

## 💻 Tech Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Lucide Icons |
| **Backend** | Node.js, Express.js |
| **Database & ODM** | MongoDB, Mongoose |
| **Authentication & Security** | JSON Web Tokens (JWT), bcryptjs, CORS, dotenv |
| **Validation & Utilities** | Zod |

---

## ✨ Core Features

1. **Role-Based Client Dashboards:** Dedicated client portals where customers view only their active projects, deliverables, and invoices.
2. **Fluid Visual Timeline Tracking:** Real-time milestone progress bars showing project completion status.
3. **Interactive Billing & Invoicing:** Secure invoice status tracking (Paid, Pending, Overdue) with downloadable payment summaries.
4. **Deliverable Feedback Hub:** Centralized comment and approval threads attached directly to project deliverables.

---

## 🛠️ Installation & Getting Started

Follow these steps to set up FlexSpace locally on your machine.

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (Local instance running on `mongodb://127.0.0.1:27017/flexspace` or MongoDB Atlas URI)

---

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/flexspace.git
cd FlexSpace
```

---

### 2. Backend Setup

Navigate to the `backend` directory, install dependencies, and configure environment variables.

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with the following variables:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/flexspace
JWT_SECRET=dev_secret_super_secure_key_12345
NODE_ENV=development
```

Start the backend development server (with hot reload via Nodemon):
```bash
npm run dev
```
*(The API server will run on `http://localhost:5000`)*

---

### 3. Frontend Setup

Open a new terminal tab/window, navigate to the `frontend` directory, and install dependencies:

```bash
cd frontend
npm install
```

Start the Vite development server:
```bash
npm run dev
```
*(The client portal will run on `http://localhost:5173`)*

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.
