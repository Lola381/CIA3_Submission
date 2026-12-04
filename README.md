# PokéPal — React + Node DevOps Mini Project

A tiny Pokémon companion (not a Pokédex): three pages for a welcome, picking up to three pals, and a friendly random matchup. React/Vite frontend plus Express API; one container serves the built UI and API. API routes: `/api/pokemon`, `/api/battle`, `/health`, `/metrics`.

Flow: Git push → GitHub Actions tests and publishes a GHCR image → Kubernetes runs two replicas → Prometheus scrapes metrics → Grafana displays request rate.

## Prerequisites

Git, GitHub, Node.js 22+, Docker Desktop with Kubernetes or Minikube/kind, kubectl, Helm 3.

## 1. Run locally

```powershell
npm install --prefix backend
node backend/server.js
```

Open `http://localhost:5000`, choose Pick a team, select up to three, then see the matchup. Inspect `/api/pokemon`, `/health`, and `/metrics` too. Rebuild with `npm run build --prefix frontend` after UI changes. For hot reload, run `npm run dev --prefix frontend` in another terminal and visit `http://localhost:5173` while the backend stays on port 5000.

**Screenshot 1:** welcome at localhost:5000 with PokéPal and Pikachu.
**Screenshot 2:** team picker with cards and selections.
**Screenshot 3:** friendly matchup with your pals and new friend.
**Screenshot 4:** `/api/pokemon` JSON or `/health` response.

## 2. Push and run CI

Create an empty GitHub repo, then:

```powershell
git init
git add .
git commit -m "Build PokéPal React and Node app"
git branch -M main
git remote add origin https://github.com/YOUR-USER/YOUR-REPO.git
git push -u origin main
```

In GitHub Settings → Actions → General, allow package write permission if asked. Actions runs a Node API test, builds, and publishes `ghcr.io/<owner>/<repo>:<commit-sha>`. Make the GHCR package public, or configure cluster pull credentials.

**Screenshot 5:** successful Actions run, test/build/publish green.
**Screenshot 6:** GHCR package and SHA tag.

## 3. Deploy to Kubernetes

Enable Docker Desktop Kubernetes or run `minikube start`. Confirm `kubectl get nodes` shows Ready. Then substitute your owner, repo, and full Actions commit SHA:

```powershell
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/app.yaml
kubectl set image deployment/devops-demo app=ghcr.io/YOUR-USER/YOUR-REPO:COMMIT_SHA -n devops-demo
kubectl rollout status deployment/devops-demo -n devops-demo
kubectl get pods,svc -n devops-demo
```

Docker Desktop URL: `http://localhost:30080`. Minikube: `minikube service devops-demo -n devops-demo --url`, then open its URL.

**Screenshot 7:** node Ready and two app pods Running/Ready.
**Screenshot 8:** PokéPal page served through the cluster URL.

## 4. Prometheus and Grafana

```powershell
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm upgrade --install monitoring prometheus-community/kube-prometheus-stack --namespace devops-demo --create-namespace --values monitoring/values.yaml
kubectl rollout status deployment/monitoring-grafana -n devops-demo --timeout=5m
kubectl apply -f monitoring/servicemonitor.yaml
```

In separate terminals, forward the services:

```powershell
kubectl port-forward svc/monitoring-kube-prometheus-prometheus 9090:9090 -n devops-demo
kubectl port-forward svc/monitoring-grafana 3000:80 -n devops-demo
```

Prometheus `http://localhost:9090/targets`: confirm `devops-demo` is UP. Grafana `http://localhost:3000`, login `admin` / `devops-demo-change-me`. Create a dashboard panel with:

```promql
sum by (route) (rate(http_requests_total[5m]))
```

Browse the app, wait for scrapes, set Last 15 minutes. `up{job="devops-demo"}` should be 1. Change the sample password in `monitoring/values.yaml` before using a shared cluster.

**Screenshot 9:** Prometheus Targets showing app UP.
**Screenshot 10:** Grafana request-rate panel and query after visiting app pages.

## 5. Demonstrate an update

Edit a headline in `frontend/src/App.jsx`, then commit and push. Once Actions publishes the new image, deploy its SHA:

```powershell
git add .
git commit -m "Update PokéPal welcome message"
git push
kubectl set image deployment/devops-demo app=ghcr.io/YOUR-USER/YOUR-REPO:NEW_COMMIT_SHA -n devops-demo
kubectl rollout status deployment/devops-demo -n devops-demo
```

**Screenshot 11:** new successful Actions run and rollout completion.
**Screenshot 12:** changed app headline; capture Grafana activity separately if desired.

## Troubleshooting and cleanup

- ImagePullBackOff: check tag, package visibility and GHCR access (`kubectl describe pod -n devops-demo`).
- Missing scrape target: verify Ready app pods and ServiceMonitor label `release: monitoring`, port `http`.
- Empty Grafana panel: check Prometheus target, browse app, choose recent time range.
- Artwork is loaded from public PokeAPI sprite URLs and needs browser internet.

```powershell
helm uninstall monitoring -n devops-demo
kubectl delete namespace devops-demo
```

