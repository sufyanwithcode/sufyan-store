# Deployment

## 1) Docker Compose (single host)
```bash
cp .env.example .env      # set strong secrets
docker compose up -d --build
docker compose exec api npm run prisma:seed
```
Put a TLS-terminating proxy (or the provided Nginx) in front, point DNS at the host.

## 2) Kubernetes (manifests)
```bash
kubectl apply -f kubernetes/namespace.yaml
cp kubernetes/secret.example.yaml kubernetes/secret.yaml   # edit real values
kubectl apply -f kubernetes/secret.yaml -f kubernetes/configmap.yaml
kubectl apply -f kubernetes/postgres.yaml -f kubernetes/redis.yaml
kubectl apply -f kubernetes/api.yaml -f kubernetes/web.yaml
kubectl apply -f kubernetes/ingress.yaml -f kubernetes/hpa.yaml
kubectl -n sufyan-store exec deploy/api -- npx prisma db push
```

## 3) Helm
```bash
helm upgrade --install sufyan-store ./helm/sufyan-store \
  -f helm/sufyan-store/values.yaml \
  -f helm/sufyan-store/values-prod.yaml \
  --set-string secrets.DATABASE_URL="postgresql://…" \
  --set-string secrets.JWT_ACCESS_SECRET="…" \
  --set-string secrets.JWT_REFRESH_SECRET="…"
```

## Images
Build & push in CI to `ghcr.io/sufyanwithcode/sufyan-store-{api,web}` (see `.github/workflows/ci.yml`,
`jenkins/Jenkinsfile`, `.gitlab-ci.yml`). The web image needs `--build-arg NEXT_PUBLIC_API_URL=…`.

## Cloud (Terraform starter)
`terraform/` provisions VPC + a compute instance to run the compose stack. Extend to managed
K8s (EKS/GKE/AKS) + managed Postgres/Redis + load balancer for full production. See notes in that file.
