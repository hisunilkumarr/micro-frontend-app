# Micro Frontend App

## Architecture
- **Monorepo**: Turborepo + pnpm workspaces
- **Frontend**: React 18 + TypeScript + Webpack 5 Module Federation
- **Backend**: Node.js + Express + MySQL + JWT (stateless)
- **Design System**: Shared component library with Storybook

## Project Structure
- `apps/shell` — Host container (port 3000)
- `apps/dashboard` — Remote MFE (port 3001)
- `apps/settings` — Remote MFE (port 3002)
- `apps/api` — Backend API (port 4000)
- `packages/design-system` — Shared UI components
- `packages/shared-contracts` — TypeScript interfaces
- `packages/shared-events` — Custom Events bus
- `packages/shared-i18n` — Internationalization (en, es, fr, de)
- `packages/env-config` — Per-environment URL configs (local/staging/alpha/production)
- `packages/eslint-config` — Shared ESLint config
- `packages/tsconfig` — Shared TypeScript configs

## Environments
- `APP_ENV=local` — Developer workstation (default)
- `APP_ENV=staging` — QA and integration testing
- `APP_ENV=alpha` — Pre-production validation
- `APP_ENV=production` — Live users

## Commands
- `pnpm install` — Install all dependencies
- `pnpm dev` — Start all apps (local env)
- `pnpm dev:staging` — Start all apps (staging env)
- `pnpm build:local` — Build for local
- `pnpm build:staging` — Build for staging
- `pnpm build:alpha` — Build for alpha
- `pnpm build:production` — Build for production
- `pnpm --filter @mfe/api db:seed` — Seed the database
- `pnpm --filter @mfe/design-system storybook` — Run Storybook

## Communication
- Shell ↔ Remotes: Custom Events via `@mfe/shared-events`
- Auth: JWT stateless, managed by shell, broadcast via events
- API calls: Each MFE uses Bearer token from auth state

## Demo Credentials
- Email: admin@example.com
- Password: password123 (after running db:seed)
