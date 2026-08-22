# Monitoring & Observability

## Metrics (Prometheus + Grafana)
- API exposes `/metrics` via `prom-client`: `http_requests_total`, `http_request_duration_seconds` histogram, plus default Node.js metrics.
- `monitoring/prometheus/prometheus.yml` scrapes `api:4000`.
- Grafana auto-provisions the Prometheus datasource and the **"Sufyan Store — API Overview"** dashboard
  (`monitoring/grafana/dashboards/sufyan-store.json`).
- Local URLs: Prometheus `:9090`, Grafana `:3001` (login from `.env`).

## Infrastructure (Zabbix)
Host CPU/RAM/disk/network + availability. See `monitoring/zabbix/README.md` for setup and how it
coexists with Prometheus without duplication.

## Logging
Structured request logging via Morgan + per-request `x-request-id`. For centralized logs, ship container
stdout to Loki/ELK (documented next step).
