# ADR-001: Tech Stack and Dual-Mode Database Strategy

- **Status:** Accepted
- **Date:** 2026-12-28

## Context
The Capstone DevSecOps project requires a lightweight, containerized web e-commerce target application that can be built, unit-tested quickly in CI without external database dependencies, and deployed with PostgreSQL for staging and DAST testing.

## Decision
1. Use **Node.js (Express 4)** for the REST API and static asset serving.
2. Use **React.js + Vite** (`frontend/`) for the frontend UI, built into static assets (`frontend/dist`) and served directly by Express in production (with Vite dev server proxy in development).
3. Use **PostgreSQL 16** (`pg`) as the primary relational database in Docker Compose and production.
4. Provide an automatic **in-memory mock data fallback** when PostgreSQL connection variables are unset or unreachable so local development and Jest/Supertest runs stay fast and self-contained.
5. Instrument observability from day one using `prom-client` (`/metrics`), a lightweight `/health` probe, and single-line JSON logging to `stdout`.

## Consequences
- CI pipelines can run `npm test -- --coverage` without spinning up a PostgreSQL sidecar.
- Docker Compose starts both `app` and `db` with health checks and deterministic seed data (`docker/init.sql`).
