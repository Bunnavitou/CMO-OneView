# CMO-OneView Monorepo

Monorepo for: **React (web)** + **Express (API)** + **React Native (mobile)** + **shared types**, running on **Mac mini** with **Caddy** routing and **GitHub Actions CI/CD**.

---

## Architecture

```
                    GitHub (push to main)
                           │
                           ▼
                    GitHub Actions
                    ├─ CI: build + validate
                    └─ Deploy: SSH to Mac mini, run `npm run deploy`
                           │
                           ▼
    ┌───────────────────────────────────────────────────┐
    │  MAC MINI                                         │
    │                                                   │
    │   Cloudflare Tunnel ──▶ Caddy :80 ──▶ services    │
    │                                                   │
    │   ┌─────────────────────────────────────────┐     │
    │   │ Caddy (router)                          │     │
    │   │  /cmo-oneview-web/*    → localhost:4000 │     │
    │   │  /cmo-oneview-api/*    → localhost:4001 │     │
    │   │  /cmo-oneview-mobile/* → localhost:8088 │     │
    │   │  /deploy               → localhost:9000 │     │
    │   └──────────────┬──────────────────────────┘     │
    │                  │                                │
    │                  ▼                                │
    │   ┌─────────────────────────────────────────┐     │
    │   │ PM2 (process manager)                   │     │
    │   │  ├─ cmo-oneview-web    (static :4000)   │     │
    │   │  ├─ cmo-oneview-api    (Express :4001)  │     │
    │   │  ├─ webhook            (:9000)          │     │
    │   │  └─ …future services                    │     │
    │   └─────────────────────────────────────────┘     │
    └───────────────────────────────────────────────────┘
```

**Two-layer model:** Caddy routes traffic (like Tomcat's URL routing), PM2 manages processes (like Tomcat's lifecycle).

---

## Structure

```
CMO-OneView/
├── apps/
│   ├── web/                React + Vite
│   ├── api/                Express
│   └── mobile/             React Native skeleton
├── packages/
│   └── shared/             Types used by web + api + mobile
├── caddy/
│   └── Caddyfile           ← Version-controlled router config
├── scripts/
│   ├── setup.sh            One-time Mac mini setup
│   ├── deploy.sh           Pull + build + reload PM2/Caddy
│   ├── caddy-reload.sh     Hot reload Caddy config
│   └── webhook-server.js   Deploy webhook (alternative to SSH)
├── .github/workflows/
│   ├── ci.yml              Build + validate on every push
│   └── deploy.yml          Auto-deploy to Mac mini on push to main
├── ecosystem.config.js     PM2 services config
└── package.json            npm workspaces root
```

---

## What This Setup Gives You

| Capability | How |
|---|---|
| Monorepo (web + api + mobile) | npm workspaces |
| Shared types everywhere | `packages/shared` |
| Dev with hot reload | Vite + tsx watch |
| Multi-service routing (Tomcat-like) | Caddy + `Caddyfile` in repo |
| Zero-downtime reload | `pm2 reload` + `caddy reload` |
| Auto-start on reboot | `pm2 startup` + Caddy brew service |
| Public HTTPS URL | Cloudflare Quick Tunnel |
| One entry point, many services | Caddy listens on :80, routes by path |
| CI validation on every push | GitHub Actions (`ci.yml`) |
| Auto-deploy on push to main | GitHub Actions (`deploy.yml`) |
| Smart deploys (only rebuild what changed) | `deploy.sh` detects file changes |
| Caddyfile version-controlled | Symlinked from repo to macOS config |

---

## Quick start

```bash
npm install
npm run dev:web     # Vite → :4000
npm run dev:api     # Express → :4001
```

Production (Mac mini):

```bash
./scripts/setup.sh          # one-time
npm run build
pm2 start ecosystem.config.js
./scripts/caddy-reload.sh
```
