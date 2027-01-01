# ShopSec — E-Commerce DevSecOps Capstone Project

Target **Web E-Commerce** application (Option A) built with React.js (Vite), Node.js (Express), PostgreSQL (with in-memory mock fallback), Prometheus metrics, ELK-ready JSON logs, and a controlled set of security vulnerabilities (`VULN-1` to `VULN-5`) for SAST/DAST scanning and staged remediation.

> **Disclaimer:** This repository intentionally contains security vulnerabilities marked with `// TODO: VULN-X` for educational DevSecOps testing (SonarQube, Trivy, OWASP ZAP). Do not deploy this baseline version to production.

## Architecture Overview

```text
Browser / OWASP ZAP
        |
        v
Express API + Frontend (Port 3000)
  ├── GET  /health                  (Docker HEALTHCHECK & CI/CD probe)
  ├── GET  /metrics                 (Prometheus via prom-client)
  ├── POST /api/login               (Auth + JWT - VULN-2, VULN-3)
  ├── GET  /api/products?search=... (Catalog & Search - VULN-1)
  ├── GET  /api/products/:id        (Product Detail + Reviews)
  ├── POST /api/products/:id/reviews(Submit Review - VULN-4)
  └── GET  /api/admin/users         (User List - VULN-5)
        |
        +---> PostgreSQL 16 (docker-compose)
        +---> In-Memory Mock Data (automatic fallback when DB is unavailable)
```

See [docs/architecture.md](docs/architecture.md) and [docs/adr/](docs/adr/) for detailed design notes.

## Repository Structure

```text
.
├── app/                 # Backend (Express)
├── frontend/            # Frontend (React.js + Vite -> built to frontend/dist)
├── tests/
│   ├── unit/            # Unit tests (crypto, logger, db fallback)
│   └── integration/     # API & observability tests (Supertest)
├── docker/              # Multi-stage Dockerfile & init.sql
├── docs/                # architecture.md & adr/
├── monitoring/          # Prometheus/Grafana/ELK configs (.gitkeep)
├── policy/              # Security policy-as-code (.gitkeep)
├── k8s/                 # Kubernetes manifests (.gitkeep)
├── terraform/           # Terraform IaC (.gitkeep)
├── docker-compose.yml   # Local stack (app + postgres)
└── jest.config.js       # Test & coverage config (>= 70%)
```

## Demo Credentials

| Username | Password | Role |
| --- | --- | --- |
| `admin` | `admin123` | `admin` |
| `alice` | `alice123` | `customer` |
| `bob` | `bob123` | `customer` |

## Getting Started (Local Node.js + React)

1. Install backend & frontend dependencies:
   ```bash
   npm install
   npm run frontend:install
   ```
2. Build the React frontend and run Express (serves `frontend/dist` and automatically uses in-memory mock data if PostgreSQL is not configured):
   ```bash
   npm run frontend:build
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000).
3. For frontend hot-reload development, run the backend in one terminal (`npm run dev`) and Vite in another (`npm run frontend:dev`), then open [http://localhost:5173](http://localhost:5173). Vite proxies `/api`, `/health`, and `/metrics` to `http://localhost:3000`.
4. Optional: copy `.env.example` to `.env` to point at an existing PostgreSQL instance.

## Running Tests & Coverage

```bash
npm test -- --coverage
```

Minimum enforced coverage threshold in `jest.config.js`: **70%** for `branches`, `functions`, `lines`, and `statements`.

## Running with Docker Compose

```bash
docker compose up --build -d
docker compose ps
```

Check health and metrics:
- App UI: `http://localhost:3000`
- Healthcheck: `http://localhost:3000/health`
- Prometheus Metrics: `http://localhost:3000/metrics`

Stop services:
```bash
docker compose down -v
```

Jenkins CI/CD setup, staging deployment, and Docker image-size verification are documented in [docs/devops-pipeline.md](docs/devops-pipeline.md).

## Note on GitLeaks Pre-Commit Hook

As planned for the baseline security assessment, **no GitLeaks pre-commit hook** is installed locally yet so the initial vulnerable baseline (`VULN-1` to `VULN-5`) can be committed and scanned by the Security team first.
