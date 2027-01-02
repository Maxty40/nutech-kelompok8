# ShopSec — E-Commerce DevSecOps Capstone Project

ShopSec is a small e-commerce application built with React and Vite, Node.js and Express, and PostgreSQL. The repository also contains a Jenkins CI pipeline, a staging deployment playbook, and an ELK logging stack. The application exposes Prometheus-format metrics, but Prometheus and Grafana are not deployed by the current Compose configuration.

> **Security exercise:** The application intentionally retains controlled vulnerabilities (`VULN-1` to `VULN-5`) for baseline security assessment. It is not suitable for production deployment in its current state. See [ADR 002](docs/adr/002-controlled-vulnerabilities.md).

## Current Architecture

```text
Browser
  |
  +--> ShopSec app: Express API + built React frontend (port 3000)
  |      +--> PostgreSQL 16
  |      +--> GET /health
  |      +--> GET /metrics (Prometheus exposition endpoint)
  |
  +--> Kibana UI (port 5601)

Docker stdout logs from labeled app container
  --> Filebeat autodiscover --> Logstash (Beats port 5044)
  --> Elasticsearch (port 9200) --> Kibana
```

The Compose file currently defines six services: `app`, `db`, `elasticsearch`, `logstash`, `kibana`, and `filebeat`. Nginx, Prometheus, Grafana, Alertmanager, and production deployment/rollback stages are not currently configured. Only `app`, `db`, and Elasticsearch have Compose health checks; runtime health of the stack has not been confirmed in this repository.

See [architecture details](docs/architecture.md), [ADRs](docs/adr/), and [current progress](PROGRESS.md).

## Repository Structure

```text
.
├── app/                         # Express API, metrics, and JSON logging
├── frontend/                    # React/Vite app, built into frontend/dist
├── tests/                       # Jest unit and integration tests
├── docker/                      # Multi-stage Dockerfile and database seed SQL
├── monitoring/elk/
│   ├── filebeat/filebeat.yml    # Docker autodiscover and Logstash output
│   └── logstash/pipeline/       # JSON/Grok parsing and Elasticsearch indexes
├── docs/                        # Architecture, ADRs, and pipeline notes
├── scripts/smoke-test.sh        # /health probe with retries
├── Jenkinsfile                  # CI, SonarQube gate, and conditional staging deploy
├── deploy.yml                   # Ansible staging deployment playbook
├── requirements.yml             # Ansible collection requirements
├── secrets.yml                  # Ansible Vault encrypted file
├── sonar-project.properties     # SonarScanner project settings
└── docker-compose.yml           # App, database, and ELK services
```

## Run Locally with Node.js

Requirements: Node.js 20 or later and npm.

```bash
npm ci
npm --prefix frontend ci
npm run frontend:build
npm start
```

Open <http://localhost:3000>. If PostgreSQL is not configured or available, the app uses its in-memory fallback data.

For frontend hot reload, run `npm run dev` for the backend and `npm run frontend:dev` in separate terminals. Open <http://localhost:5173>; Vite proxies API, health, and metrics requests to port 3000.

## Run with Docker Compose

Compose requires `DB_PASSWORD` and `KIBANA_ENCRYPTION_KEY`. Create an ignored local `.env` from the example, then replace both placeholders with local values. Generate a Kibana key with `openssl rand -base64 32`.

```bash
cp .env.example .env
# Edit .env and set DB_PASSWORD and KIBANA_ENCRYPTION_KEY.
docker compose up --build -d
docker compose ps
```

Available endpoints:

- ShopSec UI and API: <http://localhost:3000>
- Health probe: <http://localhost:3000/health>
- Application metrics: <http://localhost:3000/metrics>
- Kibana: <http://localhost:5601>
- Elasticsearch: <http://localhost:9200>
- Logstash Beats input: port `5044`

The current Compose file has health checks for the app, database, and Elasticsearch. Check `docker compose ps` for their status; health checks are not yet defined for Logstash, Kibana, or Filebeat.

Stop the stack and retain named-volume data with:

```bash
docker compose down
```

## Tests and Coverage

```bash
npm test -- --coverage
```

Jest enforces a 70% minimum for branches, functions, lines, and statements. The Jenkins `Unit Test` stage runs the same coverage check.

## Jenkins CI/CD

The declarative `Jenkinsfile` defines Checkout, Build, Unit Test, SonarQube, and Archive Artifact stages. On branch `develop`, it also runs the staging deployment and health check when `STAGING_HOST` is configured. The staging health probe makes up to three attempts with 30-second waits between failures. An optional email notification runs when `BUILD_NOTIFY_TO` and Jenkins SMTP settings are configured.

Jenkins needs Node.js/npm, SonarScanner, Ansible, `curl`, the `community.docker` collection, and the Jenkins SonarQube Scanner, SSH Agent, and Credentials Binding plugins. The SonarQube server, Quality Gate rules, and webhook must also be configured in Jenkins/SonarQube for the gate to run. See [Jenkins and deployment setup](docs/devops-pipeline.md).

The encrypted `secrets.yml` is present, but the current `deploy.yml` still receives the staging database password from a Jenkins credential and does not load the Vault file. Vault integration and Ansible inventory/provisioning are incomplete.

### How to Trigger the Pipeline

Prerequisite: a Jenkins Multibranch Pipeline job and a GitHub webhook to `https://<jenkins-url>/github-webhook/` (events: pushes and pull requests).

- **Push to `develop`:** runs CI, then staging deployment and health check if `STAGING_HOST` is set.
- **Pull request to `main`:** runs the CI stages.
- **Merge into `main`:** runs CI, then waits at the Production Gate for manual approval before deploying. If the production deployment or health check fails, the previous successful version is restored.
- **Manual run:** use *Build with Parameters* in Jenkins. Tick `SIMULATE_PROD_FAILURE` on `main` to demonstrate rollback.

## Demo Accounts

| Username | Password | Role |
| --- | --- | --- |
| `admin` | `admin123` | `admin` |
| `alice` | `alice123` | `customer` |
| `bob` | `bob123` | `customer` |

These are seeded demo credentials for the controlled security exercise. Do not reuse them outside the local project environment.

## Remaining Work

- Configure and capture real SonarQube Quality Gate results.
- Integrate Ansible Vault into staging deployment and add inventory/provisioning.
- Add Nginx and Prometheus; complete Grafana, alerts, dashboards, and runtime verification.
- Add Kibana dashboard/alert and verify data ingestion into Elasticsearch.
- Add production approval, deployment, health check, and rollback stages.
- Complete security remediation evidence and project report/presentation.
