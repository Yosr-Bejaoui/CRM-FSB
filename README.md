# CRM for education

Monorepo containing backend (Python/FastAPI), frontend (React), and infra utilities.

Quick start (requires Docker & Docker Compose):

```bash
docker compose up --build
```

Services:
- `backend` — FastAPI Python service (port 8000)
- `frontend` — React app (port 3000)
- `mongo` — MongoDB

See `docs/structure.md` for repository layout and per-service notes.
