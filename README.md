<p align="center">
  <img src="docs/images/banner.jpg" alt="FSB Portail — Distributed Academic CRM & AI Microservices Platform" width="100%" />
</p>

<h1 align="center">FSB Portail — Distributed Academic CRM &amp; AI Platform</h1>

<p align="center">
  Polyglot microservices platform built with <strong>Node.js / Express</strong>, <strong>Python / FastAPI</strong>, <strong>Kong API Gateway</strong>, <strong>Keycloak SSO</strong>, <strong>LangChain + ChromaDB (RAG)</strong>, and <strong>React 19</strong> for the Faculté des Sciences de Bizerte (Université de Carthage).
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Architecture-Polyglot_Microservices-0f1419?style=flat-square" alt="Microservices" />
  <img src="https://img.shields.io/badge/API_Gateway-Kong_3.6-1d4ed8?style=flat-square&logo=kong&logoColor=white" alt="Kong" />
  <img src="https://img.shields.io/badge/Node.js-20_%2F_Express_5-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Python-FastAPI_%2F_LangChain-1d4ed8?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Vector_DB-ChromaDB-0f1419?style=flat-square" alt="ChromaDB" />
  <img src="https://img.shields.io/badge/IAM-Keycloak_24_%2F_JWT-3e4852?style=flat-square&logo=keycloak&logoColor=white" alt="Keycloak" />
  <img src="https://img.shields.io/badge/ORM-Prisma_%2F_Mongoose-1d4ed8?style=flat-square&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/Infra-Docker_%2F_Kubernetes_%2F_GH_Actions-0f1419?style=flat-square&logo=kubernetes&logoColor=white" alt="Kubernetes" />
</p>

---

## Engineering Highlights

- **Polyglot Microservices Architecture:** 12 domain-scoped services across Node.js/Express and Python/FastAPI routed through a declarative **Kong 3.6** API gateway (`kong.yml`) with path-based routing and centralized CORS policy.
- **Source-Grounded RAG Copilot (`copilote-service`):** FastAPI + LangChain retrieval pipeline backed by a persistent **ChromaDB** vector store, PDF/web ingestion scripts (`scrape_fsb.py`, `ingest.py`), and multi-provider LLM adapters (Groq, Gemini, OpenAI) returning cited answers.
- **Autonomous Agent Workflows:**
  - **Recruitment Evaluation Agent (`recrutement-service/agent`):** Pydantic-typed scoring and rule-adjustment engine (`reviewer.py`, `qualifier.py`) supporting batch reviews and automated transactional HTML decision emails (`mailer.py`).
  - **Academic Risk Detection Agent (`risk-agent-service`):** Scheduled background job (`scheduler.js`) evaluating grade and absence thresholds with automated fallback handling and exportable PDF risk reports.
- **Role-Based Access Control (RBAC) & IAM:** JWT + `bcryptjs` authentication enforcing **8 distinct roles** (`ADMIN`, `DIRECTION`, `CHEF_DEPARTEMENT`, `AGENT_ADMINISTRATIF`, `ENSEIGNANT`, `ETUDIANT`, `CANDIDAT`, `PARTENAIRE`) with a centralized permission matrix and **Keycloak 24** realm export for federated SSO.
- **Dual-Mode Execution:** Zero-dependency unified server (`server.mjs`) with an in-memory seed store for instant local testing, alongside full multi-container **Docker Compose** and **Kubernetes** (`k8s/`) deployment manifests.
- **CI/CD Pipeline:** Automated GitHub Actions workflow (`.github/workflows/ci.yml`) running Node 20 dependency installation, frontend linting, and multi-service Docker Buildx image builds on pushes and pull requests to `main`.

---

## System Architecture

<p align="center">
  <img src="docs/images/architecture.jpg" alt="FSB Portail 4-tier microservices architecture diagram" width="100%" />
</p>

### Request Routing (Kong Declarative Config)

All client traffic enters through **Kong Gateway (`:4000`)** and dispatches to downstream domain services without coupling the frontend to internal topology:

| Service | Runtime | Port | Gateway Paths | Core Responsibilities |
| :--- | :--- | :---: | :--- | :--- |
| `api-gateway` | Kong 3.6 | `4000` / `4001` | `/*` | Declarative reverse proxy, CORS plugin & admin API |
| `auth-service` | Node.js / Express | `3001` | `/api/auth` | JWT issuance, bcrypt hashing & Atlas sync scripts |
| `user-service` | Node.js / Express / Prisma | `3002` | `/api/users`, `/api/students`, `/api/enseignants` | User directory, student dossiers & faculty records |
| `academic-service` | Node.js / Express / Prisma | `3003` | `/api/cours`, `/api/notes`, `/api/absences`, `/api/salles`, `/api/examens`, `/api/deliberation` | Courses, grading, attendance, exams & deliberations |
| `notification-service` | Node.js / Express / Prisma | `3004` | `/api/alerts` | Alert dispatch and institutional announcements |
| `copilote-service` | Python / FastAPI / LangChain | `3005` | `/api/copilote` (`strip_path: true`) | RAG chat endpoint, ChromaDB vector index & scraper |
| `risk-agent-service` | Node.js / Express / Mongoose | `3006` | `/api/risk` | Cron-scheduled dropout/failure risk scoring |
| `candidats-service` | Node.js / Express | `5010` | `/api/candidats` | Candidate profile & dossier CRUD |
| `recrutement-service` | Node.js + Python Agent | `5020` | `/api/candidatures`, `/api/postes` | Job postings, application pipeline & AI scoring agent |
| `partenariats-service` | Node.js / Express | `5030` | `/api/partenaires`, `/api/offres-stages`, `/api/candidatures-stage`, `/api/opportunites` | Industry partners, internship offers & PFE tracking |
| `planning-service` | Node.js / Express | `5040` | `/api/planning` | Timetables, room allocation & session scheduling |
| `forms-service` | Node.js / Express | — | `/api/forms`, `/api/polls` | Dynamic form & survey schemas and submissions |
| `dashboard-service` | Node.js / Express | — | `/api/dashboard-config` | Persisted widget layouts & user preferences |
| `keycloak` | Keycloak 24 | `8081` | `/auth` | OIDC / SSO identity provider with pre-exported realm |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router, Tailwind CSS v4, Recharts, Lucide React, i18n (FR/AR + RTL) |
| **API Gateway & IAM** | Kong 3.6 (declarative YAML), Keycloak 24, JWT, `bcryptjs`, RBAC permission matrix |
| **Backend Services** | Node.js 20, Express 5, Python 3, FastAPI, Uvicorn, Pydantic |
| **AI & Data Retrieval** | LangChain, ChromaDB, Groq / OpenAI / Google GenAI adapters, PyPDF |
| **Data & Persistence** | Prisma ORM (MongoDB schema), Mongoose, PostgreSQL (container stack), in-memory store (`server.mjs`) |
| **Client Utilities** | Client-side PDF report & official form generators, CSV exporter, drag-and-drop dashboard grid |
| **DevOps & Infra** | Docker, Docker Compose, Kubernetes manifests (`k8s/`), GitHub Actions (Buildx), ESLint, Supertest |

---

## Data Model (Prisma Schema)

Core domain entities defined in [`prisma/schema.prisma`](prisma/schema.prisma):

```text
User ──┬── Student ──┬── Note ──── Cours ──── Enseignant
       │             ├── Absence ──┘
       │             └── Groupe
       └── Alert ────── Groupe (optional scope)
```

Additional service-level models cover `Candidat`, `Poste`, `Candidature`, `Partenaire`, `OffreStage`, `DashboardConfig`, `UserPreferences`, `Form`, and `Poll`.

---

## AI & Automation Deep Dive

### 1. RAG Copilot (`services/copilote-service`)
- **Ingestion:** `scrape_fsb.py` crawls institutional pages and PDFs into `data/`; `ingest.py` chunks and embeds documents into **ChromaDB** (`chroma_db/`).
- **Serving:** FastAPI exposes `POST /api/copilote/chat` and `GET /health`, returning synthesized responses alongside deduplicated source filenames for verifiability.

### 2. Recruitment Scoring Agent (`services/recrutement-service/agent`)
- Accepts single or batch candidate payloads validated via **Pydantic** (`models.py`).
- Executes LLM-assisted evaluation (`reviewer.py`) followed by deterministic business-rule adjustments (`qualifier.py` → `ajuster_selon_regles`).
- Dispatches templated HTML status emails (`ACCEPTE` / decision feedback) via `mailer.py`.

### 3. Academic Risk Agent (`services/risk-agent-service`)
- Runs on-demand (`POST /api/risk/run`) or via a toggleable background scheduler (`RISK_SCHEDULER_ENABLED`).
- Flags students breaching grade (`< 10/20`) or absence thresholds and outputs structured JSON consumed directly by the client-side PDF report generator.
- Automatically degrades to mock fallback data when `MONGODB_URI` is unreachable.

---

## Repository Structure

```text
crm-fsb/
├── .github/workflows/ci.yml        # Lint + Docker Buildx CI pipeline
├── docs/
│   ├── images/                     # README banner & architecture diagram
│   └── AUTH_SETUP.md               # Authentication migration notes
├── frontend/                       # React 19 + Vite workspace
│   └── src/
│       ├── api/                    # Centralized REST client
│       ├── auth/                   # Token & session utilities
│       ├── components/             # Layout, command palette, modals, UI primitives
│       ├── config/roles.js         # 8-role RBAC permission matrix
│       ├── context/                # AuthProvider
│       ├── contexts/               # Theme, Language (FR/AR), UI, Notifications
│       ├── pages/                  # Domain modules & role-based dashboards
│       └── utils/                  # PDF & CSV generation utilities
├── k8s/                            # Kubernetes manifests (gateway, db, IAM, services)
├── keycloak/realm-export.json      # Pre-configured SSO realm
├── packages/                       # Shared internal packages (@crm/auth, @crm/database)
├── prisma/schema.prisma            # Root Prisma data model
├── scripts/                        # Port cleanup & auth seeding scripts
├── services/                       # 12 domain microservices (Node.js & Python)
├── tests/auth.test.js              # Supertest integration tests for auth routes
├── docker-compose.yml              # Multi-container local orchestration
├── package.json                    # Monorepo scripts & npm workspaces
└── server.mjs                      # Unified Express 5 server (port 3000)
```

---

## Quick Start

### Option A — Unified Local / Demo Server (Fastest)

Runs the frontend and unified Express 5 API on `http://localhost:3000` with an in-memory seed store (no external database required):

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm start
```

### Option B — Full Microservices Stack (Docker Compose)

Spins up PostgreSQL, Kong API Gateway (`:4000`), Keycloak (`:8081`), Appsmith (`:8080`), ChromaDB, and all domain services:

```bash
cp .env.example .env
# Optional: set GROQ_API_KEY in .env to enable live LLM responses
docker compose up --build
```

### Option C — Kubernetes Deployment

```bash
kubectl apply -f k8s/databases.yaml
kubectl apply -f k8s/keycloak.yaml
kubectl apply -f k8s/microservices.yaml
kubectl apply -f k8s/api-gateway.yaml
```

---

## Available Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts unified Express + frontend server on `:3000` |
| `npm run build` | Compiles production frontend bundle (`frontend/dist`) |
| `npm start` | Starts production server (`NODE_ENV=production node server.mjs`) |
| `npm run lint` | Runs ESLint across `frontend/` |
| `npm run dev:<service>` | Starts a single microservice (`gateway`, `auth`, `academic`, `user`, `planning`, `copilote`, `risk`, `recrutement`, `candidats`, `partenariats`, `notification`, `forms`, `dashboard`) |

---

## Test Credentials (Unified Server)

Password for all pre-seeded accounts in `server.mjs`: **`password123`**

| Role | Email | Scope |
| :--- | :--- | :--- |
| `ADMIN` | `admin@fsb.tn` | Full platform access & customizable dashboard |
| `DIRECTION` | `nadia.gharbi@fsb.tn` | Faculty-wide analytics, departments & exports |
| `CHEF_DEPARTEMENT` | `hichem.mansouri@fsb.tn` | Department KPIs, group comparison & at-risk queue |
| `AGENT_ADMINISTRATIF` | `salma.trabelsi@fsb.tn` | Registrar workflows & document request queue |
| `ENSEIGNANT` | `karim.benali@fsb.tn` | Courses, attendance, grading & schedules |
| `ETUDIANT` | `amira.trabelsi@fsb.tn` | Grades, ECTS credits, absences & document requests |
| `CANDIDAT` | `ahmed.bensalah@gmail.com` | Application submission & tracking |
| `PARTENAIRE` | `contact@techcorp.com` | Internship offers, projects & seminars |

---

## Notes & Known Architecture Details

- **Database Strategy:** `docker-compose.yml` provisions PostgreSQL for Keycloak and containerized service configurations, while root/service Prisma schemas (`prisma/schema.prisma`) and `risk-agent-service` target MongoDB (with graceful in-memory/mock fallback when no DB URI is configured).
- **CI Pipeline:** GitHub Actions verifies frontend linting and full `docker compose build` on every PR and push to `main`.

---

## Further Documentation

- [Authentication Setup Guide](docs/AUTH_SETUP.md)
- [Frontend Workspace README](frontend/README.md)

<p align="center">
  <img src="frontend/public/images/fsb-campus-real.png" alt="Faculté des Sciences de Bizerte" width="52%" />
  <br />
  <sub>Built for the <strong>Faculté des Sciences de Bizerte</strong> — Université de Carthage</sub>
</p>
