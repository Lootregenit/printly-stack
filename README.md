# 3D-Printly

A small full-stack web app for a fictional 3D-printing service based in Bern.
Customers submit print requests through a public landing page (in German); an
admin dashboard lists, adds, edits, and deletes those submissions.

The whole thing runs as a single `docker compose` stack and is exposed to the
internet through a Cloudflare tunnel — no port forwarding, no public IP.

## Stack

- **Apache** — serves the static site and reverse-proxies `/api/*` to Node.
  Handles basic auth on `/admin.html` and the admin API routes.
- **Node + Express** — small JSON API for the contact form and admin CRUD.
- **MariaDB** — stores submissions.
- **Cloudflared** — outbound-only tunnel; nothing is exposed on the host.

## Kubernetes

The same app also runs on a 3-node K3s cluster in my homelab (lab-zrh-pve-01), deployed with GitOps:

- **GitHub Actions** (`.github/workflows/images.yml`) builds `ghcr.io/lootregenit/printly-web` and
  `ghcr.io/lootregenit/printly-api`, tests them the way the cluster runs them (fixed non-root user,
  read-only root filesystem) and pushes them on `main`, tagged with the commit.
- **Flux** deploys them from my homelab repo: web and API with 2 replicas each, MariaDB as a StatefulSet,
  secrets encrypted with SOPS, the `restricted` Pod Security level, and NetworkPolicies (only cloudflared
  reaches the web server, only the web server reaches the API, only the API reaches the database).
- **Cloudflare Tunnel** publishes it at https://printly.lootregen.com, with no open ports at home.

It is a demo: 3D-Printly is not a real company, and the page says so.

## File structure

```
.
├── docker-compose.yml          # orchestrates all four services
├── .github/workflows/images.yml # builds, tests and pushes the two images
├── .env                        # secrets (gitignored)
│
├── apache/
│   ├── Dockerfile              # httpd + the site, as www-data on port 8080 (build from the repo root)
│   ├── printly.conf            # vhost: proxy /api, protect /admin
│   └── entrypoint.sh           # generates /tmp/.htpasswd from env on startup
│
├── api/
│   ├── Dockerfile              # node:24-alpine, runs as user node
│   ├── package.json            # express + mysql2
│   └── server.js               # REST endpoints (contact form + admin CRUD)
│
├── db/
│   └── init.sql                # creates the `submissions` table on first run
│
└── html/
    ├── index.html              # public landing page + contact form
    └── admin.html              # protected dashboard (list / add / edit / delete)
```
