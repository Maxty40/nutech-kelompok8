# Architecture Overview — ShopSec E-Commerce (DevSecOps Capstone)

## 1. High-Level Architecture

```mermaid
flowchart LR
  User["User / Browser / OWASP ZAP"] --> App["Node.js + Express App (:3000)"]
  App --> DB["PostgreSQL 16 (:5432)"]
  App -->|"Fallback when DB offline"| Mock["In-Memory Mock Store"]
  Prom["Prometheus"] -->|"GET /metrics"| App
  ELK["ELK Stack (Logstash/Filebeat)"] -->|"stdout JSON logs"| App
  Health["Docker HEALTHCHECK / CI-CD"] -->|"GET /health"| App
```

## 2. Repository Structure

| Path | Purpose |
| --- | --- |
| `app/` | Express backend API, observability middleware, and DB layer |
| `frontend/` | React.js + Vite frontend (`src/` built into `frontend/dist`, served by Express) |
| `tests/unit/` | Unit tests for crypto, logger, and database fallback logic |
| `tests/integration/` | Supertest API integration tests for all routes and observability endpoints |
| `docker/` | Multi-stage Dockerfile (`node:22-alpine`, non-root) and PostgreSQL seed script (`init.sql`) |
| `docs/` | Architecture documentation and ADRs |
| `monitoring/` | Reserved for Prometheus, Grafana, and ELK Stack configurations |
| `policy/` | Reserved for OPA/Rego, SonarQube, and Trivy security policies |
| `k8s/` | Reserved for Kubernetes manifests |
| `terraform/` | Reserved for Terraform IaC modules |

## 3. Core API & DevSecOps Endpoints

- `GET /health` — Returns HTTP 200 `{"status": "healthy"}` for container health checks and staging smoke tests.
- `GET /metrics` — Exposes Prometheus metrics via `prom-client`:
  - `http_requests_total`
  - `http_errors_total` (4xx/5xx)
  - `http_request_duration_seconds`
  - `ecommerce_*` Node.js default process metrics
- `POST /api/login` — Authenticates user credentials and issues a JWT token.
- `GET /api/products?search=...` — Lists and searches products with embedded reviews.
- `GET /api/products/:id` — Returns a single product and its reviews.
- `POST /api/products/:id/reviews` — Submits a new product review.
- `GET /api/admin/users` — Lists registered users (without `password_hash`).

## 4. Structured Logging (ELK Ready)

Every HTTP request writes a single-line JSON object to `stdout`:

```json
{
  "timestamp": "2026-12-28T12:40:00.000Z",
  "level": "INFO",
  "message": "HTTP request completed",
  "method": "GET",
  "url": "/api/products",
  "statusCode": 200,
  "responseTime": "4.21ms"
}
```

## 5. Controlled Vulnerabilities Inventory (Remediation Roadmap)

| ID | Category | Location | Issue | Planned Remediation |
| --- | --- | --- | --- | --- |
| `VULN-1` | SAST / SQL Injection | `app/routes/products.js`, `app/config/db.js` | Direct string concatenation into SQL query | Use parameterized queries (`$1`, `$2`) |
| `VULN-2` | SAST / Hardcoded Secret | `app/routes/auth.js` | Hardcoded `JWT_SECRET` string | Load from `process.env.JWT_SECRET` / secret manager |
| `VULN-3` | SAST / Weak Cryptography | `app/utils/crypto.js`, `app/config/db.js`, `docker/init.sql` | Unsalted MD5 password hashing | Migrate to `bcrypt` or `argon2` with per-user salt |
| `VULN-4` | DAST / Stored XSS | `app/routes/products.js`, `frontend/src/components/ProductCard.jsx` | Unsanitized review storage & `dangerouslySetInnerHTML` rendering | Sanitize/validate input and render escaped JSX text |
| `VULN-5` | DAST / Misconfiguration & Broken Access Control | `app/app.js`, `app/routes/admin.js`, `frontend/src/api.js` | No Helmet, wildcard CORS `*`, unprotected `/api/admin/users` (no `Authorization` header sent) | Enable `helmet`, restrict CORS origins, enforce JWT + `role === 'admin'` middleware, send `Authorization: Bearer <token>` |
