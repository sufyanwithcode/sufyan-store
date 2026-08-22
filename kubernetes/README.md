# Kubernetes manifests

Apply order:

```bash
kubectl apply -f namespace.yaml
cp secret.example.yaml secret.yaml   # edit real values
kubectl apply -f secret.yaml -f configmap.yaml
kubectl apply -f postgres.yaml -f redis.yaml
kubectl apply -f api.yaml -f web.yaml
kubectl apply -f ingress.yaml -f hpa.yaml
```

Images are expected at `ghcr.io/sufyanwithcode/sufyan-store-{api,web}` — build & push them in CI first.
Run DB migrations as a one-off: `kubectl -n sufyan-store exec deploy/api -- npx prisma db push`.
