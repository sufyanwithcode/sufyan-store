# Zabbix — infrastructure monitoring (notes)

Prometheus + Grafana (already wired in `docker-compose.yml`) cover **application/service metrics**
(request rate, latency, errors, Node.js runtime). **Zabbix** complements this by watching the
**host/infrastructure layer** — Linux CPU/RAM/disk/network, process availability, and Docker host health —
with strong built-in alerting.

## How they coexist (no duplication)
| Concern | Tool |
|--------|------|
| App request rate / latency / error % | Prometheus + Grafana |
| Node.js heap / GC / event loop | Prometheus + Grafana |
| Linux CPU / RAM / disk / swap / inodes | Zabbix |
| Host up/down, SSH, service availability | Zabbix |
| Network throughput / packet loss | Zabbix |

## Quick setup
1. Run a Zabbix server (official `zabbix/zabbix-server-pgsql` + `zabbix-web-nginx-pgsql` compose, or a managed instance).
2. Install the agent on each host:
   ```bash
   apt install zabbix-agent2
   # /etc/zabbix/zabbix_agent2.conf
   Server=<zabbix-server-ip>
   Hostname=sufyan-store-app-1
   systemctl enable --now zabbix-agent2
   ```
3. In the Zabbix UI, add the host and attach the **"Linux by Zabbix agent"** template.
4. For Docker, enable the Docker plugin/UserParameter or use the "Docker by Zabbix agent 2" template.

## Example alert triggers
- CPU utilization > 85% for 5m
- Free disk space < 10%
- Available memory < 10%
- Host unreachable (agent unavailable) for 2m
