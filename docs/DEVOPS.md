# DevOps lifecycle

```
Developer → Git → GitHub/GitLab → CI (GitHub Actions / Jenkins / GitLab CI)
  → Lint/Typecheck → Build → Docker build → (scan) → Registry (GHCR)
  → Deploy (K8s/Helm) → Prometheus + Grafana + Zabbix → Alerts → Operations
```

- **CI:** `.github/workflows/ci.yml` (api build, web build, docker build). Mirror stages in
  `jenkins/Jenkinsfile` and `.gitlab-ci.yml`.
- **Registry:** GitHub Container Registry (`ghcr.io/sufyanwithcode`).
- **Deploy:** `kubernetes/` manifests or the `helm/sufyan-store` chart (dev/prod values).
- **Observability:** Prometheus scrapes API `/metrics`; Grafana provisioned dashboard; Zabbix for hosts.
- **Secrets:** never in git — `.env` locally, K8s Secret / Helm `--set-string` / CI secrets in pipelines.
