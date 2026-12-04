# staging

2026-12-04 11:25 CET | Junie | Lowercased GHCR image owner in `.github/workflows/_deploy.yml` (`${{ lower(github.repository_owner) }}` for `FRONTEND_IMAGE`/`BACKEND_IMAGE`, plus `tr '[:upper:]' '[:lower:]'` guard on the VPS before `docker login`) to fix `invalid reference format: repository name (IUStudents/kudadalje-frontend) must be lowercase` | YAML parses (`yaml.safe_load`), no app typecheck/build affected (workflow-only change); actionlint not installed locally
