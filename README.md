# Micro Frontend App

A production-ready micro frontend architecture using **React 18**, **Webpack 5 Module Federation**, **Turborepo**, and a **Node.js** backend with **MySQL** and **JWT** stateless authentication.

## Table of Contents

- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Architecture Overview](#architecture-overview)
- [Documentation](#documentation)
- [Available Scripts](#available-scripts)
- [Ports](#ports)
- [Demo Credentials](#demo-credentials)

## Quick Start

### Prerequisites

- **Node.js** >= 18
- **pnpm** >= 9.x (`npm install -g pnpm@9`)
- **MySQL** 8.x running locally (or via Docker)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure the backend

```bash
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=mfe_app
JWT_SECRET=change-this-to-a-strong-secret
```

Create the database:

```sql
CREATE DATABASE IF NOT EXISTS mfe_app;
```

### 3. Seed the database

```bash
pnpm --filter @mfe/api db:seed
```

### 4. Start all apps

```bash
pnpm turbo dev
```

This starts the shell, both remote MFEs, and the API server in parallel.

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
micro-frontend-app/
├── apps/
│   ├── shell/              # Host container app (port 3000)
│   ├── dashboard/          # Remote MFE - analytics & activity (port 3001)
│   ├── settings/           # Remote MFE - user preferences (port 3002)
│   └── api/                # Backend API - Express + MySQL + JWT (port 4000)
│
├── packages/
│   ├── design-system/      # Shared UI: Button, Input, Card, tokens, themes, ThemeProvider
│   ├── shared-contracts/   # TypeScript interfaces for auth, events, API types
│   ├── shared-events/      # Typed Custom Events bus (emit, on, off, once)
│   ├── shared-i18n/        # Internationalization: translations, useI18n hook
│   ├── eslint-config/      # Shared ESLint configuration
│   └── tsconfig/           # Shared TypeScript configs (base, react, node)
│
├── docs/                   # Detailed documentation
├── turbo.json              # Turborepo task configuration
├── pnpm-workspace.yaml     # pnpm workspace definition
└── package.json            # Root scripts
```

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     Shell (Host)                        │
│  ┌─────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │  Auth    │  │  React Router│  │  Layout + Nav     │  │
│  │ Provider │  │  (top-level) │  │                   │  │
│  └────┬─────┘  └──────┬───────┘  └───────────────────┘  │
│       │               │                                  │
│       │  ┌────────────┴────────────┐                    │
│       │  │    Module Federation    │                    │
│       │  │    (Webpack 5)          │                    │
│       │  └──┬─────────────────┬───┘                    │
│       │     │                 │                         │
│  ┌────┴─────┴──┐    ┌────────┴───────┐                 │
│  │  Dashboard  │    │   Settings     │                 │
│  │  (Remote)   │    │   (Remote)     │                 │
│  └──────┬──────┘    └───────┬────────┘                 │
│         │                   │                          │
│         └─────────┬─────────┘                          │
│                   │                                    │
│         ┌─────────┴──────────┐                         │
│         │   Custom Events    │                         │
│         │  (shared-events)   │                         │
│         └────────────────────┘                         │
└─────────────────────────────────────────────────────────┘
                        │
                   HTTP + JWT
                        │
              ┌─────────┴──────────┐
              │   Backend API      │
              │  Express + MySQL   │
              └────────────────────┘
```

- The **shell** owns routing, authentication, and layout
- **Remote MFEs** are loaded at runtime via Module Federation
- **Custom Events** provide decoupled communication between MFEs
- **JWT tokens** are stateless -- the API validates them on every request
- **Shared packages** ensure type safety and UI consistency

## Documentation

| Document | Description |
|---|---|
| [Architecture](docs/architecture.md) | Module Federation setup, shared dependencies, build pipeline |
| [Design System](docs/design-system.md) | Tokens, themes, components, Storybook |
| [Theming](docs/theming.md) | Dark/light mode, CSS variables, ThemeProvider |
| [Internationalization](docs/internationalization.md) | i18n, translations, useI18n hook, adding languages |
| [Communication](docs/communication.md) | Custom Events bus, event catalog, usage patterns |
| [Authentication](docs/authentication.md) | JWT flow, AuthProvider, token lifecycle |
| [Backend API](docs/backend-api.md) | Routes, middleware, database schema |
| [Adding a New MFE](docs/adding-a-new-mfe.md) | Step-by-step guide to create a new remote app |
| [Deployment](docs/deployment.md) | CI/CD strategy, independent deploys, environment config |

## Available Scripts

| Command | Description |
|---|---|
| `pnpm install` | Install all workspace dependencies |
| `pnpm turbo dev` | Start all apps in development mode |
| `pnpm turbo build` | Production build for all apps |
| `pnpm turbo lint` | Lint all apps and packages |
| `pnpm --filter @mfe/shell dev` | Start only the shell |
| `pnpm --filter @mfe/dashboard dev` | Start only the dashboard MFE |
| `pnpm --filter @mfe/settings dev` | Start only the settings MFE |
| `pnpm --filter @mfe/api dev` | Start only the backend API |
| `pnpm --filter @mfe/api db:seed` | Seed the MySQL database |
| `pnpm --filter @mfe/design-system storybook` | Launch Storybook on port 6006 |

## Ports

| App | Port | URL |
|---|---|---|
| Shell (Host) | 3000 | http://localhost:3000 |
| Dashboard (Remote) | 3001 | http://localhost:3001 |
| Settings (Remote) | 3002 | http://localhost:3002 |
| Backend API | 4000 | http://localhost:4000 |
| Storybook | 6006 | http://localhost:6006 |

## Demo Credentials

After running `db:seed`:

- **Email:** admin@example.com
- **Password:** password123
