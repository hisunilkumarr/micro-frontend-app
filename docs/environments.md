# Environment Configuration

This project supports four environments: **local**, **staging**, **alpha**, and **production**. Each environment has its own API config, frontend URLs, and CI/CD pipeline.

---

## Environments Overview

| Environment | Branch/Trigger | API `.env` File | Frontend `APP_ENV` | Purpose |
|---|---|---|---|---|
| **Local** | `develop` | `.env.local` | `local` | Developer workstation |
| **Staging** | `staging` branch push | `.env.staging` | `staging` | QA and integration testing |
| **Alpha** | `alpha` branch push | `.env.alpha` | `alpha` | Pre-production validation |
| **Production** | `v*` tag push | `.env.production` | `production` | Live users |

---

## How It Works

### The `APP_ENV` Variable

A single environment variable `APP_ENV` controls all environment-specific behavior:

```
APP_ENV=staging pnpm build
```

This variable flows through:

1. **Turbo** — declared in `turbo.json` → `globalEnv` so Turborepo passes it to all tasks
2. **Webpack** — each app's `webpack.config.js` reads `APP_ENV`, loads the matching config from `@mfe/env-config`, and injects `process.env.API_URL` via `DefinePlugin`
3. **API** — `apps/api/src/config/env.ts` loads the matching `.env.<APP_ENV>` file using `dotenv`

### Frontend URL Resolution

All frontend apps import URLs from `@mfe/env-config`:

```
packages/env-config/src/index.ts
```

This module exports a `getEnvConfig(env)` function that returns the URLs for the given environment:

```ts
import { getEnvConfig } from '@mfe/env-config';

const config = getEnvConfig('staging');
// config.apiUrl      → 'https://staging-api.example.com'
// config.shellUrl    → 'https://staging.example.com'
// config.dashboardUrl → 'https://staging-dashboard.example.com'
// config.settingsUrl → 'https://staging-settings.example.com'
```

Webpack configs use this at build time to resolve Module Federation remote URLs and inject `API_URL`.

### API `.env` File Resolution

The API loads env files in this order (later files override earlier ones):

1. `apps/api/.env` — base defaults (gitignored)
2. `apps/api/.env.<APP_ENV>` — environment-specific overrides

```ts
// apps/api/src/config/env.ts
const appEnv = process.env.APP_ENV || 'local';
dotenv.config({ path: '.env' });
dotenv.config({ path: `.env.${appEnv}`, override: true });
```

---

## Running Locally

```bash
# Default (local environment)
pnpm dev

# Explicit
pnpm dev:local

# Against staging API (useful for debugging)
pnpm dev:staging
```

| App | URL |
|---|---|
| Shell | http://localhost:3000 |
| Dashboard | http://localhost:3001 |
| Settings | http://localhost:3002 |
| API | http://localhost:4000 |

---

## Building for Each Environment

```bash
# Local
pnpm build:local

# Staging
pnpm build:staging

# Alpha
pnpm build:alpha

# Production
pnpm build:production
```

Each command sets `APP_ENV` before invoking `turbo build`, so Webpack picks up the correct remote URLs and API endpoint.

---

## API Environment Files

### `.env.local` (local development)

```env
PORT=4000
NODE_ENV=development
APP_ENV=local
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=mfe_app
JWT_SECRET=local-dev-secret-not-for-production
JWT_EXPIRES_IN=24h
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:3002
```

### `.env.staging`

```env
PORT=4000
NODE_ENV=production
APP_ENV=staging
DB_HOST=staging-db.example.com
DB_USER=mfe_staging
DB_PASSWORD=CHANGE_ME_STAGING_DB_PASSWORD
DB_NAME=mfe_app_staging
JWT_SECRET=CHANGE_ME_STAGING_JWT_SECRET
JWT_EXPIRES_IN=12h
ALLOWED_ORIGINS=https://staging.example.com
```

### `.env.alpha`

```env
PORT=4000
NODE_ENV=production
APP_ENV=alpha
DB_HOST=alpha-db.example.com
DB_USER=mfe_alpha
DB_PASSWORD=CHANGE_ME_ALPHA_DB_PASSWORD
DB_NAME=mfe_app_alpha
JWT_SECRET=CHANGE_ME_ALPHA_JWT_SECRET
JWT_EXPIRES_IN=8h
ALLOWED_ORIGINS=https://alpha.example.com
```

### `.env.production`

```env
PORT=4000
NODE_ENV=production
APP_ENV=production
DB_HOST=prod-db.example.com
DB_USER=mfe_prod
DB_PASSWORD=CHANGE_ME_PROD_DB_PASSWORD
DB_NAME=mfe_app_prod
JWT_SECRET=CHANGE_ME_PROD_JWT_SECRET
JWT_EXPIRES_IN=4h
ALLOWED_ORIGINS=https://app.example.com
```

> **Security**: Replace all `CHANGE_ME_*` values with real secrets. In CI/CD, inject them via GitHub Secrets — never commit real credentials.

---

## CI/CD Pipelines

### Pipeline Overview

```
                    ┌──────────────────┐
  PR / push develop │       CI         │  Lint + Build (local config)
                    └──────────────────┘
                             │
                    ┌──────────────────┐
  push staging      │  Deploy Staging  │  Selective builds per changed app
                    └──────────────────┘
                             │
                    ┌──────────────────┐
  push alpha        │  Deploy Alpha    │  Full build, all apps
                    └──────────────────┘
                             │
                    ┌──────────────────┐
  push tag v*       │  Deploy Prod     │  Full build + manual approval
                    └──────────────────┘
```

### Workflow Files

| File | Trigger | Environment | Strategy |
|---|---|---|---|
| `.github/workflows/ci.yml` | PR + push to develop | local | Full lint + build |
| `.github/workflows/deploy-staging.yml` | push to `staging` | staging | **Selective** — only builds changed apps |
| `.github/workflows/deploy-alpha.yml` | push to `alpha` | alpha | Full build, all apps |
| `.github/workflows/deploy-production.yml` | push tag `v*` | production | Full build + `environment: production` approval gate |

### Staging: Selective Builds

The staging pipeline uses `dorny/paths-filter` to detect which apps changed, then only builds and deploys the affected ones:

```yaml
# Only triggers if apps/dashboard/** or packages/** changed
build-dashboard:
  if: needs.detect-changes.outputs.dashboard == 'true'
```

This means pushing a dashboard-only change to `staging` skips rebuilding the shell, settings, and API.

### Production: Tag-Based Releases

Production deploys are triggered by semver tags:

```bash
git tag v1.2.0
git push origin v1.2.0
```

The workflow uses GitHub's `environment: production` protection rule, which can require manual approval before deploy.

---

## Customizing URLs

Edit `packages/env-config/src/index.ts` to change environment-specific URLs:

```ts
const configs: Record<AppEnv, EnvConfig> = {
  staging: {
    appEnv: 'staging',
    apiUrl: 'https://staging-api.example.com',      // ← change these
    shellUrl: 'https://staging.example.com',
    dashboardUrl: 'https://staging-dashboard.example.com',
    settingsUrl: 'https://staging-settings.example.com',
  },
  // ...
};
```

You can also override any URL via environment variables at build time:

```bash
DASHBOARD_URL=https://custom-cdn.example.com/dashboard APP_ENV=staging pnpm build
```

---

## Adding a New Environment

1. Add the key to `AppEnv` type in `packages/env-config/src/index.ts`:
   ```ts
   export type AppEnv = 'local' | 'staging' | 'alpha' | 'production' | 'sandbox';
   ```

2. Add the URL config block in the same file

3. Create `apps/api/.env.sandbox` with database and JWT settings

4. Add the env mapping in `apps/api/src/config/env.ts`:
   ```ts
   const envMap = { ..., sandbox: '.env.sandbox' };
   ```

5. Add a root script in `package.json`:
   ```json
   "build:sandbox": "APP_ENV=sandbox turbo build"
   ```

6. Create `.github/workflows/deploy-sandbox.yml` (copy from an existing workflow)

---

## Git Branch Strategy

```
main (production-ready code)
 ├── alpha (pre-production)
 │    └── staging (QA)
 │         └── develop (active development)
 │              └── feature/* (feature branches)
```

### Recommended Flow

1. Create `feature/*` branch from `develop`
2. PR → `develop` (runs CI)
3. Merge `develop` → `staging` (auto-deploys to staging)
4. QA passes → merge `staging` → `alpha` (auto-deploys to alpha)
5. Validation passes → merge `alpha` → `main`, tag `v1.x.x` (deploys to production)
