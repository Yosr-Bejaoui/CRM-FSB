<p align="center">
  <img src="docs/images/banner.jpg" alt="FSB Portail — Faculté des Sciences de Bizerte" width="100%" />
</p>

<h1 align="center">FSB Portail — Academic CRM</h1>

<p align="center">
  Unified academic portal &amp; campus CRM for the <strong>Faculté des Sciences de Bizerte (FSB)</strong>, Université de Carthage.<br />
  Bilingual <strong>French / Arabic (RTL)</strong> · Role-based dashboards · Microservices architecture · Swiss Academic design system.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-1d4ed8?style=flat-square&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Vite-Frontend-0f1419?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-1d4ed8?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js-Express_5-3e4852?style=flat-square&logo=node.js&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Docker-Compose-1d4ed8?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose" />
  <img src="https://img.shields.io/badge/i18n-FR%20%2F%20AR%20RTL-0f1419?style=flat-square" alt="FR/AR RTL" />
</p>

---

## Overview

**FSB Portail** centralizes institutional communication, student affairs, teaching schedules, executive analytics, recruitment pipelines, and industry partnerships in a single cohesive web application.

Built with a restrained **Swiss Academic** visual system — crisp light-mode default, calm monochrome dark mode, `Manrope` / `Public Sans` / `IBM Plex Mono` / `IBM Plex Sans Arabic` typography, and a single Mediterranean Cobalt accent (`#1d4ed8`).

<p align="center">
  <img src="frontend/public/images/fsb-campus-real.png" alt="Faculté des Sciences de Bizerte campus entrance" width="76%" />
  <br />
  <sub><em>Faculté des Sciences de Bizerte — Université de Carthage (37.266° N, 9.882° E)</em></sub>
</p>

---

## Key Features

- **Public Institutional Landing Page** — Asymmetric editorial news feed with category filters, numbered LMD program directory, structured registrar forms table with pre-filled PDF generation, governance overview, and official institutional links.
- **Role-Based Dashboards (7 Roles)** — Dedicated workspaces for **Students**, **Teachers**, **Department Heads**, **Administration**, **Direction**, **Candidates**, and **Industry Partners** — plus a customizable widget layout for administration.
- **Bilingual FR / AR with Full RTL** — Instant language switching with automatic `dir="rtl"` layout mirroring and Arabic typography.
- **Light & Monochrome Dark Modes** — Persistent theme preference (`fsb-theme-v3`) with pre-paint initialization to eliminate flicker on reload.
- **Administrative & Academic Workflows** — Student 360° dossier, grades & ECTS tracking, absence management, timetables & rooms, document request tracking, dynamic forms & polls, risk analysis agent PDF reports, and CSV exports.
- **Command Palette & Accessibility** — Keyboard-friendly navigation, focus-visible rings, reduced-motion support, and clean empty/skeleton states.

---

## Architecture

<p align="center">
  <img src="docs/images/architecture.jpg" alt="FSB Portail 4-tier system architecture diagram" width="100%" />
</p>

The repository supports **two running modes**:

1. **Unified Dev / Demo Server (`server.mjs`)** — Single-command Express 5 server hosting the Vite-built React frontend plus built-in API routes backed by an in-memory store (zero external database setup required).
2. **Full Microservices Stack (`docker-compose.yml`)** — Containerized multi-service deployment behind **Kong API Gateway** with **PostgreSQL**, **Keycloak SSO**, **ChromaDB**, and **Appsmith**.

### Services & Ports

| Service | Path | Port | Description |
| :--- | :--- | :---: | :--- |
| **Web Frontend & Unified Server** | `frontend/` · `server.mjs` | `3000` | React + Vite portal and unified Express API |
| **API Gateway (Kong)** | `services/api-gateway/` | `4000` / `4001` | Declarative reverse proxy & admin API |
| **User Service** | `services/user-service/` | `3002` | Profiles, accounts & roles |
| **Academic Service** | `services/academic-service/` | `3003` | Courses, groups, grades & absences |
| **Notification Service** | `services/notification-service/` | `3004` | Email & in-app notifications |
| **Copilote RAG Service** | `services/copilote-service/` | `3005` | Python assistant + ChromaDB knowledge base |
| **Risk Agent Service** | `services/risk-agent-service/` | `3006` | Automated student risk analysis |
| **Auth Service** | `services/auth-service/` | `3001` | JWT & authentication helpers |
| **Candidats Service** | `services/candidats-service/` | `5010` | Candidate dossiers |
| **Recrutement Service** | `services/recrutement-service/` | `5020` | Open positions & applications |
| **Partenariats Service** | `services/partenariats-service/` | `5030` | Internships, projects & partners |
| **Planning Service** | `services/planning-service/` | `5040` | Schedules, sessions & rooms |
| **Keycloak SSO** | `keycloak/` | `8081` | Identity & realm import |

---

## Project Structure

```text
crm-fsb/
├── .github/workflows/       # CI pipeline
├── docs/                    # Documentation & README visual assets
│   ├── images/              # Banner & architecture diagram
│   └── AUTH_SETUP.md        # Authentication setup notes
├── frontend/                # React + Vite + Tailwind CSS application
│   ├── public/images/       # Campus photography
│   └── src/
│       ├── api/             # REST API client
│       ├── auth/            # Auth helpers
│       ├── components/      # Shell, sidebar, modals & UI primitives
│       ├── config/          # Roles & permissions
│       ├── context/         # Auth provider
│       ├── contexts/        # Theme, Language (FR/AR), UI & Notifications
│       ├── data/            # Institutional portal data & mock fallback
│       ├── hooks/           # Custom hooks
│       ├── pages/           # Public pages & role-specific modules
│       └── utils/           # CSV & PDF generators
├── k8s/                     # Kubernetes manifests
├── keycloak/                # Keycloak realm export
├── packages/                # Shared workspace packages (auth, database)
├── prisma/                  # Root Prisma schema
├── scripts/                 # Maintenance & auth seeding scripts
├── services/                # Backend microservices (Node.js & Python)
├── tests/                   # Auth tests
├── docker-compose.yml       # Full microservices orchestration
├── package.json             # Monorepo scripts & workspaces
└── server.mjs               # Unified Express server (port 3000)
```

---

## Quick Start

### 1. Unified App (Recommended for Development & Demo)

```bash
# Install dependencies
npm install

# Run the unified server (frontend + API on http://localhost:3000)
npm run dev
```

Production build:

```bash
npm run build
npm start
```

### 2. Full Microservices Stack (Docker)

```bash
# Copy environment template and configure secrets (optional GROQ_API_KEY, etc.)
cp .env.example .env

# Start PostgreSQL, Kong, Keycloak, ChromaDB, and all microservices
docker compose up --build
```

---

## Demo Accounts

When running via `server.mjs`, the following pre-seeded accounts are available (password for all demo accounts: **`password123`**):

| Role | Email | Dashboard |
| :--- | :--- | :--- |
| **Admin** | `admin@fsb.tn` | Customizable administration overview & queue |
| **Direction** | `nadia.gharbi@fsb.tn` | Institutional KPIs, department matrix & comparative chart |
| **Chef de département** | `hichem.mansouri@fsb.tn` | At-risk tracking, priorities & group pass rates |
| **Agent administratif** | `salma.trabelsi@fsb.tn` | Scolarité document queue & student dossiers |
| **Enseignant** | `karim.benali@fsb.tn` | Groups, weekly timetable, attendance & juries |
| **Étudiant** | `amira.trabelsi@fsb.tn` | Grades, ECTS credits, absences & document tracker |
| **Candidat** | `ahmed.bensalah@gmail.com` | Application tracking & open positions |
| **Partenaire** | `contact@techcorp.com` | Internships, projects, seminars & sponsorship |

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the unified Express + Vite server on port `3000` |
| `npm run build` | Builds the production frontend bundle (`frontend/dist`) |
| `npm start` | Runs the production server (`NODE_ENV=production node server.mjs`) |
| `npm run lint` | Runs ESLint on the `frontend` workspace |
| `npm run dev:<service>` | Starts an individual microservice (e.g. `dev:academic`, `dev:planning`) |

---

## Design System

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas** | `#f6f7f8` | `#0c0e11` | App background |
| **Surface** | `#ffffff` | `#13161b` | Cards, panels & sidebar |
| **Hairline Border** | `#e2e6eb` | `#232830` | Crisp 1px structural dividers |
| **Primary Ink** | `#0f1419` | `#f1f3f5` | Headings & primary numerals |
| **Muted Ink** | `#64707d` | `#848e9a` | Captions, labels & metadata |
| **Accent (Cobalt)** | `#1d4ed8` | `#3b82f6` | Active actions, links & primary data series |

- **Typography:** `Manrope` (headings & numerals), `Public Sans` (body), `IBM Plex Mono` (codes, dates & `tabular-nums`), `IBM Plex Sans Arabic` (RTL content).

---

## Documentation

- [Authentication Setup Guide](docs/AUTH_SETUP.md)
- [Frontend Architecture & Guide](frontend/README.md)

---

<p align="center">
  <sub>Faculté des Sciences de Bizerte · Université de Carthage · Built for academic operations and student success.</sub>
</p>
