# Deployment

## Overview

Each micro frontend and the backend API are **independently deployable**. They produce separate build artifacts and can be deployed to different servers, CDN paths, or containers without coordinating a monolithic release.

```
                      CDN / Static Hosting
                    ┌──────────────────────────┐
                    │                          │
  pnpm turbo build  │  /shell/    → index.html │  ← Browser loads this first
  ─────────────────▶│  /dashboard/→ remoteEntry.js + chunks │
                    │  /settings/ → remoteEntry.js + chunks │
                    │  /reports/  → remoteEntry.js + chunks │
                    │                          │
                    └──────────────────────────┘

                      Container / VM
                    ┌──────────────────────────┐
                    │  /api/      → Node.js    │
                    │             Express       │
                    │             MySQL client  │
                    └──────────────────────────┘
```

## Build Outputs

Each app produces an independent `dist/` folder:

| App | Build Command | Output | Contents |
|---|---|---|---|
| `@mfe/shell` | `pnpm --filter @mfe/shell build` | `apps/shell/dist/` | `index.html`, JS bundles |
| `@mfe/dashboard` | `pnpm --filter @mfe/dashboard build` | `apps/dashboard/dist/` | `remoteEntry.js`, JS chunks |
| `@mfe/settings` | `pnpm --filter @mfe/settings build` | `apps/settings/dist/` | `remoteEntry.js`, JS chunks |
| `@mfe/api` | `pnpm --filter @mfe/api build` | `apps/api/dist/` | Compiled JS (CommonJS) |

Build everything at once:

```bash
pnpm turbo build
```

Turborepo runs builds in dependency order and caches results.

## Independent Deploy Strategy

### Why Independent Deploys?

- Teams can release their MFE without waiting for other teams.
- A bug in the dashboard doesn't block a settings release.
- Rollbacks are per-MFE, not per-monorepo.

### How It Works

1. The shell's `webpack.config.js` references remote MFEs by URL:

   ```js
   remotes: {
     dashboard: `dashboard@${DASHBOARD_URL}/remoteEntry.js`,
     settings:  `settings@${SETTINGS_URL}/remoteEntry.js`,
   }
   ```

2. These URLs are configured via environment variables at build time (or runtime -- see below).

3. Each remote deploys its `dist/` folder to its own CDN path. The shell fetches `remoteEntry.js` at runtime.

4. Updating a remote is as simple as deploying new files to its CDN path. The shell picks up changes on the next page load.

## Environment Configuration

### Per-Environment Remote URLs

Set remote URLs via environment variables when building the shell:

```bash
# Production
DASHBOARD_URL=https://cdn.example.com/dashboard \
SETTINGS_URL=https://cdn.example.com/settings \
pnpm --filter @mfe/shell build
```

### API Configuration

The backend reads all config from environment variables (see [Backend API docs](backend-api.md)):

```bash
PORT=4000 \
DB_HOST=prod-db.example.com \
DB_PASSWORD=prod-secret \
JWT_SECRET=prod-jwt-secret \
ALLOWED_ORIGINS=https://app.example.com \
node dist/index.js
```

## CI/CD Pipeline

### Recommended Pipeline Structure

```yaml
# Example GitHub Actions workflow (conceptual)

on:
  push:
    branches: [main]

jobs:
  detect-changes:
    # Use Turborepo's --filter to detect which apps changed
    # Output: list of affected apps

  build-shell:
    needs: detect-changes
    if: needs.detect-changes.outputs.shell == 'true'
    steps:
      - pnpm install
      - pnpm --filter @mfe/shell build
      - Deploy apps/shell/dist/ to CDN /shell/

  build-dashboard:
    needs: detect-changes
    if: needs.detect-changes.outputs.dashboard == 'true'
    steps:
      - pnpm install
      - pnpm --filter @mfe/dashboard build
      - Deploy apps/dashboard/dist/ to CDN /dashboard/

  build-settings:
    needs: detect-changes
    if: needs.detect-changes.outputs.settings == 'true'
    steps:
      - pnpm install
      - pnpm --filter @mfe/settings build
      - Deploy apps/settings/dist/ to CDN /settings/

  build-api:
    needs: detect-changes
    if: needs.detect-changes.outputs.api == 'true'
    steps:
      - pnpm install
      - pnpm --filter @mfe/api build
      - Deploy to container registry / VM
```

### Selective Builds with Turborepo

Turborepo can detect which packages changed and only build affected apps:

```bash
# Only build apps affected by changes since the last commit
pnpm turbo build --filter=...[HEAD^1]
```

This dramatically reduces CI time -- changing a file in `apps/dashboard/` only rebuilds the dashboard, not the shell or settings.

### Shared Package Changes

If a shared package changes (e.g., `@mfe/design-system`), Turborepo's dependency graph ensures all consuming apps are rebuilt:

```bash
# Change in packages/design-system → rebuilds shell, dashboard, settings
pnpm turbo build
```

## Hosting Options

### Frontend (Static Assets)

| Option | Notes |
|---|---|
| **AWS S3 + CloudFront** | Upload each app's `dist/` to a separate S3 prefix. CloudFront serves with caching. |
| **Vercel / Netlify** | Each MFE as a separate project. Configure custom domains or path rewrites. |
| **Nginx** | Serve each app from a different location block. Good for self-hosted setups. |
| **Docker + Nginx** | One container per MFE serving static files. Orchestrate with Docker Compose or Kubernetes. |

### Backend (Node.js API)

| Option | Notes |
|---|---|
| **Docker** | Build a container with `node dist/index.js`. Stateless, easy to scale. |
| **AWS ECS / Fargate** | Managed container orchestration. |
| **Railway / Render** | Simple PaaS deploy from the monorepo. |
| **PM2 on a VM** | Process manager for Node.js on traditional VMs. |

## Docker Example

### Remote MFE (Nginx serving static files)

```dockerfile
# apps/dashboard/Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY . .
RUN npm install -g pnpm@9 && pnpm install && pnpm --filter @mfe/dashboard build

FROM nginx:alpine
COPY --from=builder /app/apps/dashboard/dist /usr/share/nginx/html
COPY apps/dashboard/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

### Backend API

```dockerfile
# apps/api/Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY . .
RUN npm install -g pnpm@9 && pnpm install && pnpm --filter @mfe/api build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/package.json .
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 4000
CMD ["node", "dist/index.js"]
```

## Versioning Strategies

| Strategy | How | Trade-offs |
|---|---|---|
| **Live-at-head** | Shell always loads `latest/remoteEntry.js` | Fast iteration; risk of breaking changes |
| **Pinned versions** | Shell loads `v1.2.0/remoteEntry.js` | Stable; requires shell redeploy to update |
| **Canary** | Route 5% of traffic to new remote version | Safe rollout; more infra complexity |

### Recommendation

Start with **live-at-head** for development and staging. For production, use **content-hashed filenames** (Webpack's default) with a CDN, so old versions remain cached and new deploys are picked up on the next shell load.

## Health Checks

### API

```bash
curl http://localhost:4000/health
# { "status": "ok", "timestamp": "..." }
```

### Remote MFEs

Verify that `remoteEntry.js` is reachable:

```bash
curl -sf http://localhost:3001/remoteEntry.js > /dev/null && echo "OK" || echo "FAIL"
curl -sf http://localhost:3002/remoteEntry.js > /dev/null && echo "OK" || echo "FAIL"
```

Include these checks in your CI pipeline before promoting a deploy.

## Rollback

Since each MFE is independently deployed:

1. **Frontend rollback:** Re-deploy the previous `dist/` folder to the CDN path. The shell picks up the old `remoteEntry.js` on the next page load.
2. **API rollback:** Redeploy the previous Docker image or revert the Node.js build.
3. **Shared package rollback:** If a design system change broke something, revert the package, rebuild affected apps, and redeploy them.

No coordinated rollback across all MFEs is needed unless the shared contract (`@mfe/shared-contracts`) introduced a breaking change. This is why **contract testing** (TypeScript strict mode across the monorepo) is critical.

## PR Previews (GitHub Pages)

Every pull request gets a free preview deployed to GitHub Pages — no extra
hosting account required.

- **Main deploy:** `.github/workflows/deploy-pages.yml` publishes the shell at
  the `gh-pages` root and remotes at `/dashboard` and `/settings`.
- **Workflow:** `.github/workflows/preview.yml` deploys each PR to `pr-<N>/`;
  unchanged remotes resolve to the root deployment from `main`.
- **Cleanup:** `.github/workflows/preview-cleanup.yml` deletes `pr-<N>/` on
  PR close.

Change detection uses `dorny/paths-filter`: only remotes under `apps/<name>/**`
(or any `packages/**` change, which affects all remotes) are rebuilt. The shell
is always rebuilt because remote URLs are baked in at build time via
`DASHBOARD_URL` / `SETTINGS_URL` env vars.

URLs:

```
https://hisunilkumarr.github.io/micro-frontend-app/         (main)
https://hisunilkumarr.github.io/micro-frontend-app/pr-<N>/  (PR preview)
```

Subpath hosting is handled by `PUBLIC_PATH` (webpack) and `BASENAME`
(React Router) build-time env vars — both default to local-dev values when
unset. Client-side routes deep-linked on GitHub Pages are restored by the
root `404.html` redirect plus the `_spa_path` handler in the shell.

Note: previews have no live backend. Point them at a real API by setting the
`PREVIEW_API_URL` repository variable.
