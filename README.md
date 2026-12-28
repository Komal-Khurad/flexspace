# FlexSpace

### A dedicated client portal for freelancer–client project collaboration

FlexSpace is a MERN-stack client portal designed to give freelancers and micro-agencies a more organized way to work with their clients. Instead of scattering project updates, milestone reviews, invoices, and feedback across email threads and chat tools, FlexSpace brings those activities into a dedicated client workspace.

Clients can review project progress, inspect milestone deliverables, access invoices, and share feedback in one place. The application combines a React frontend with a Node.js and Express API, MongoDB persistence, JWT-based authentication, and request validation with Zod.

<p align="center">
  <a href="https://flexspace-one.vercel.app/login"><strong>Open Live Application</strong></a>
  &nbsp;·&nbsp;
  <a href="https://flexspace-backend-4eka.onrender.com"><strong>Backend Service</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Komal-Khurad/flexspace"><strong>Source Code</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=20232A" alt="React">
  <img src="https://img.shields.io/badge/Node.js-Runtime-339933?logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express.js-Backend-000000?logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/TypeScript%2FJavaScript-Application-F7DF1E?logo=javascript&logoColor=20232A" alt="JavaScript">
  <img src="https://img.shields.io/badge/Validation-Zod-3E67B1" alt="Zod">
  <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="MIT License">
</p>

---

## Contents

- [Live application](#live-application)
- [The problem](#the-problem)
- [Product capabilities](#product-capabilities)
- [Typical client workflow](#typical-client-workflow)
- [Architecture](#architecture)
- [Engineering highlights](#engineering-highlights)
- [Technology stack](#technology-stack)
- [Run locally](#run-locally)
- [Environment configuration](#environment-configuration)
- [Project structure](#project-structure)
- [Security considerations](#security-considerations)
- [Known documentation gaps](#known-documentation-gaps)
- [Potential next steps](#potential-next-steps)
- [License](#license)

## Live application

| Component | Link |
|---|---|
| FlexSpace frontend | [https://flexspace-one.vercel.app/login](https://flexspace-one.vercel.app/login) |
| FlexSpace backend | [https://flexspace-backend-4eka.onrender.com](https://flexspace-backend-4eka.onrender.com) |
| GitHub repository | [Komal-Khurad/flexspace](https://github.com/Komal-Khurad/flexspace) |

The frontend link opens the application login page. The backend link points to the deployed API service; it is included as a service reference and is not presented as API documentation.

## The problem

Freelancers and small agencies often manage client work across disconnected tools. Project updates may live in email, feedback in chat, deliverables in file-sharing links, and invoices in separate documents. This fragmentation can make it difficult for clients to understand progress and for service providers to keep project communication organized.

FlexSpace addresses this by providing a dedicated client portal where project information and client-facing activities are brought together.

**The product goal:** create a more structured, transparent, and professional collaboration experience for both service providers and their clients.

## Product capabilities

### Client workspaces

Clients access a dedicated portal to review their active projects, project deliverables, and invoices. The portal is designed to keep client-facing information organized around the work being delivered.

### Project milestone tracking

Visual milestone progress indicators help clients understand project progress and see the status of key delivery stages.

### Billing and invoice visibility

The billing area supports invoice status tracking, including:

- Paid
- Pending
- Overdue

Clients can also download payment summaries, keeping billing information accessible from their workspace.

### Deliverable feedback and approvals

Feedback is organized around project deliverables rather than being detached in unrelated communication threads. Clients can use the feedback area to comment on and review submitted work.

### Secure access

The application uses JWT-based authentication, bcryptjs password hashing, and secure HTTP-only cookie patterns. Backend request validation is handled with Zod, while Mongoose schemas provide document-level data validation.

## Typical client workflow

The following illustrates the intended client-facing journey supported by the portal:

```mermaid
flowchart TD
    A["Client signs in"] --> B["Opens dedicated client workspace"]
    B --> C["Reviews active project and milestones"]
    C --> D["Inspects milestone deliverables"]
    D --> E["Shares comments or approval feedback"]
    B --> F["Opens billing and invoice area"]
    F --> G["Checks invoice status"]
    G --> H["Downloads payment summary"]
```

## Architecture

FlexSpace follows a modular MERN architecture. The React application communicates with a Node.js and Express backend. The backend applies authentication middleware and request validation before working with MongoDB through Mongoose models.

```mermaid
flowchart LR
    subgraph Frontend["Frontend — React + Vite"]
        UI["Client portal UI"]
        Views["Project, milestone, billing and feedback views"]
        UI --> Views
    end

    subgraph Backend["Backend — Node.js + Express"]
        Routes["REST API routes"]
        Middleware["JWT authentication and security middleware"]
        Validation["Zod request validation"]
        Controllers["Controllers / application logic"]
        Models["Mongoose models"]
        Routes --> Middleware
        Middleware --> Validation
        Validation --> Controllers
        Controllers --> Models
    end

    DB[("MongoDB")]
    Frontend <-->|"HTTP requests / responses"| Routes
    Models <--> DB
```

### Architectural responsibilities

| Layer | Responsibility |
|---|---|
| React frontend | Renders the client portal and project-facing workflows. |
| Express API | Exposes backend routes and coordinates request handling. |
| Authentication middleware | Verifies authenticated requests using JWT-based access patterns. |
| Zod validation | Validates incoming request payloads at runtime. |
| Controllers | Handle application request logic. |
| Mongoose models | Define MongoDB document schemas and interact with persisted data. |
| MongoDB | Stores application data. |

## Engineering highlights

### Authentication and password security

- JWT-based authentication supports stateless authentication.
- Secure HTTP-only cookie patterns are used for handling authentication tokens.
- bcryptjs is used for password hashing.
- Authentication and security middleware protect backend routes.

### Request and data validation

FlexSpace uses validation at more than one boundary:

- **Zod** validates incoming request payloads at runtime.
- **Mongoose schemas** define and validate the structure of persisted MongoDB documents.

Keeping request validation and database schema validation as distinct responsibilities helps protect the application from malformed input and inconsistent document structures.

### Modular backend organization

The backend separates configuration, controllers, middleware, models, and routes. This makes responsibilities easier to locate and gives future contributors clear places to extend API behaviour.

### Client-focused product design

The application groups project progress, deliverables, feedback, and billing into a dedicated workspace. This is a product-level design decision: clients can find the information related to their work without needing to navigate internal freelancer tooling.

## Technology stack

| Layer | Technologies | Usage |
|---|---|---|
| Frontend | React, Vite | Client portal interface and frontend development/build tooling. |
| Styling | Tailwind CSS | Utility-first interface styling. |
| Icons | Lucide Icons | Interface iconography. |
| Backend | Node.js, Express.js | Server runtime and REST API. |
| Database | MongoDB | Application data persistence. |
| ODM | Mongoose | MongoDB schemas and data access. |
| Authentication | JWT, bcryptjs | Token-based authentication and password hashing. |
| Security / configuration | CORS, dotenv | Cross-origin configuration and environment-variable loading. |
| Validation | Zod | Runtime request-payload validation. |

## Run locally

### Prerequisites

- Node.js 18 or later
- npm
- A local MongoDB instance or MongoDB Atlas connection string
- Git

The repository contains separate `backend/` and `frontend/` applications. Install dependencies and run each application independently.

### 1. Clone the repository

```bash
git clone https://github.com/Komal-Khurad/flexspace.git
cd flexspace
```

### 2. Configure and start the backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/flexspace
JWT_SECRET=replace_with_a_long_random_secret
NODE_ENV=development
```

Start the backend development server:

```bash
npm run dev
```

The API server is configured to run at:

```text
http://localhost:5000
```

### 3. Configure and start the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Vite normally serves the frontend at:

```text
http://localhost:5173
```

Open the local URL printed in the terminal.

> **Note:** The current project README documents the backend environment variables above but does not specify a frontend environment-variable name. Check the frontend API configuration in the source before adding or changing frontend `.env` values.

## Environment configuration

Create `backend/.env` locally. Do not commit this file.

| Variable | Purpose | Example for local development |
|---|---|---|
| `PORT` | Port used by the backend server. | `5000` |
| `MONGODB_URI` | MongoDB connection string. | `mongodb://127.0.0.1:27017/flexspace` |
| `JWT_SECRET` | Secret used for JWT signing/verification. | Use a long, randomly generated secret. |
| `NODE_ENV` | Runtime environment. | `development` |

For a deployed environment, configure secrets and database connection strings through the hosting provider's environment-variable settings. Never publish real credentials, signing secrets, or database connection strings in source control.

## Project structure

```text
flexspace/
├── backend/
│   ├── src/
│   │   ├── config/          # Database and environment configuration
│   │   ├── controllers/     # Request handling and application logic
│   │   ├── middleware/      # JWT authentication and security middleware
│   │   ├── models/          # Mongoose schemas and models
│   │   ├── routes/          # REST API route definitions
│   │   └── server.js        # Express server entry point
│   ├── .env                 # Local environment configuration (not committed)
│   └── package.json
├── frontend/
│   ├── public/              # Static assets and favicons
│   ├── src/                 # React components, pages, hooks and views
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js
└── .gitignore
```

## Security considerations

- Keep `.env` files out of version control.
- Use a unique, randomly generated `JWT_SECRET` outside local development.
- Do not reuse demo or development credentials in a public deployment.
- Keep authentication tokens in the intended HTTP-only cookie flow; avoid exposing sensitive tokens to browser-accessible storage.
- Configure CORS to allow only the frontend origins required by the deployment.
- Validate and authorize requests on the backend; do not rely on frontend visibility or route guards as the only access control.

These are operational recommendations for running and maintaining the application; configure them to match the deployed environment.

## Known documentation gaps

The original project README does not currently document the following details. They should be added only after checking the implementation:

- Exact API endpoint paths, request bodies, and response examples.
- Frontend environment-variable names and API base URL configuration.
- Available test commands and automated test coverage.
- Screenshots of the live application and individual portal screens.
- Any demo account credentials or public demo-access flow.

This README intentionally avoids inventing these details. The backend `routes/`, `controllers/`, and `models/` directories are the best places to inspect when adding precise API documentation.

## Potential next steps

These are suggested enhancements to the project documentation and product presentation, not claims that they are already implemented:

- Add screenshots of the login page, client dashboard, milestone timeline, deliverable feedback, and invoice views.
- Record a short walkthrough showing a client reviewing a milestone and leaving feedback.
- Document API endpoints with example requests and responses.
- Add frontend and backend test instructions once the test setup is confirmed.
- Add a deployment guide covering the Vercel frontend and Render backend configuration.
- Add a CI workflow for linting, build verification, and automated tests if those checks are available.

---

## About

FlexSpace is a full-stack portfolio project demonstrating the design and implementation of a client-facing project collaboration portal. It brings together frontend product experience, REST API development, authentication, request validation, MongoDB data modelling, and deployment of a live application.

**Developer:** [Komal Khurad](https://github.com/Komal-Khurad)

**Repository:** [github.com/Komal-Khurad/flexspace](https://github.com/Komal-Khurad/flexspace)

**Live application:** [flexspace-one.vercel.app/login](https://flexspace-one.vercel.app/login)

## License

Distributed under the MIT License. See the [`LICENSE`](LICENSE) file for details.
