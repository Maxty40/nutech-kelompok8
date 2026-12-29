# ADR-002: Controlled Security Vulnerabilities Baseline

- **Status:** Accepted (Remediation Pending)
- **Date:** 2026-12-28

## Context

To demonstrate a realistic DevSecOps pipeline (SonarQube SAST, Trivy container/dependency scan, OWASP ZAP DAST), the initial baseline release must contain reproducible, clearly documented vulnerabilities without exposing real secrets or harming production systems.

## Decision

1. Insert five controlled vulnerabilities tagged with `// TODO: VULN-X` comments:
   - `VULN-1`: SQL Injection in product search (`GET /api/products?search=`)
   - `VULN-2`: Hardcoded JWT secret in `app/routes/auth.js`
   - `VULN-3`: Weak MD5 password hashing in `app/utils/crypto.js`
   - `VULN-4`: Stored XSS in product reviews (`POST /api/products/:id/reviews` & `frontend/src/components/ProductCard.jsx` via `dangerouslySetInnerHTML`)
   - `VULN-5`: Security Misconfiguration (no Helmet, CORS `*`) & Broken Access Control (`GET /api/admin/users`)
2. Do **not** install a local GitLeaks pre-commit hook on the initial baseline branch so the team can commit and capture baseline scanner findings first.
3. Remediate vulnerabilities iteratively via tracked pull requests after baseline reports are recorded.

## Consequences

- Security scans will produce deterministic, expected findings tied to `VULN-1` through `VULN-5`.
- Remediation PRs must keep all tests green and coverage >= 70%.
