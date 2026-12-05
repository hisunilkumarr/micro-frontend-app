# Architecture

## Overview

This project uses a **micro frontend** architecture where independently built and deployed frontend applications are composed at runtime inside a single shell (host) application.

```
┌──────────────────────────────────────────────────────────────┐
│                        Browser                               │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │                   Shell (Host)                         │  │
│  │  - Owns <BrowserRouter> and top-level <Routes>        │  │
│  │  - Manages JWT authentication (AuthProvider)           │  │
│  │  - Renders shared layout (header, nav, footer)         │  │
│  │  - Wraps each remote in ErrorBoundary + Suspense       │  │
│  │                                                        │  │
│  │  ┌──────────────────┐    ┌──────────────────────────┐  │  │
│  │  │  Dashboard MFE   │    │     Settings MFE         │  │  │
│  │  │  /dashboard/*    │    │     /settings/*           │  │  │
│  │  │  remoteEntry.js  │    │     remoteEntry.js        │  │  │
│  │  └──────────────────┘    └──────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │                 Shared (singleton)                     │  │
│  │  react, react-dom, react-router-dom                    │  │
│  │  @mfe/design-system, @mfe/shared-events                │  │
│  │  @mfe/shared-contracts                                 │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

## Technology Choices

| Concern | Choice | Rationale |
|---|---|---|
| Bundler | Webpack 5 | Native Module Federation support |
| Integration | Module Federation | Runtime composition, shared deps, battle-tested |
| Monorepo | Turborepo + pnpm workspaces | Fast builds, dependency hoisting, task caching |
| UI Framework | React 18 | Singleton shared across all MFEs |
| Routing | React Router 6 | Shell owns top-level, remotes use relative routes |
| Communication | Custom Events | Decoupled, framework-agnostic, no shared state store |
| Auth | JWT (stateless) | Shell-managed, broadcast via events |
| Backend | Express + MySQL | RESTful API, JWT middleware |

## Module Federation

### How It Works

Webpack 5's `ModuleFederationPlugin` enables apps to share code at **runtime**:

1. Each remote MFE builds a `remoteEntry.js` manifest that lists its exposed modules and shared dependencies.
2. The shell declares which remotes it consumes and where to find their `remoteEntry.js`.
3. At runtime, the shell fetches each remote's manifest, negotiates shared dependency versions, and lazy-loads the exposed components.

### Shell (Host) Configuration

```js
// apps/shell/webpack.config.js
new ModuleFederationPlugin({
  name: 'shell',
  remotes: {
    dashboard: `dashboard@${DASHBOARD_URL}/remoteEntry.js`,
    settings: `settings@${SETTINGS_URL}/remoteEntry.js`,
  },
  shared: {
    react:             { singleton: true, requiredVersion: '^18.3.0', eager: true },
    'react-dom':       { singleton: true, requiredVersion: '^18.3.0', eager: true },
    'react-router-dom':{ singleton: true, requiredVersion: '^6.28.0', eager: true },
    '@mfe/design-system':    { singleton: true, requiredVersion: '0.0.1' },
    '@mfe/shared-events':    { singleton: true, requiredVersion: '0.0.1' },
    '@mfe/shared-contracts': { singleton: true, requiredVersion: '0.0.1' },
  },
})
```

**Key options:**
- `singleton: true` -- only one copy of the module is loaded, preventing duplicate React instances.
- `eager: true` -- the shell loads its shared modules up front so they're available before any remote is fetched.
- `requiredVersion` -- Webpack warns at runtime if a remote requires an incompatible version.

### Remote Configuration

```js
// apps/dashboard/webpack.config.js
new ModuleFederationPlugin({
  name: 'dashboard',
  filename: 'remoteEntry.js',
  exposes: {
    './DashboardApp': './src/bootstrap',
  },
  shared: {
    react:             { singleton: true, requiredVersion: '^18.3.0' },
    'react-dom':       { singleton: true, requiredVersion: '^18.3.0' },
    'react-router-dom':{ singleton: true, requiredVersion: '^6.28.0' },
    '@mfe/design-system':    { singleton: true, requiredVersion: '0.0.1' },
    '@mfe/shared-events':    { singleton: true, requiredVersion: '0.0.1' },
    '@mfe/shared-contracts': { singleton: true, requiredVersion: '0.0.1' },
  },
})
```

**Key options:**
- `name` -- must be unique across all federated apps and match the key used in the host's `remotes` map.
- `filename` -- the manifest file the host fetches (`remoteEntry.js`).
- `exposes` -- maps public module names to internal file paths. The shell imports `dashboard/DashboardApp`.

### Async Boundary (bootstrap pattern)

Every app uses a two-file entry point to give Webpack time to negotiate shared modules before executing application code:

```
src/index.ts       →  import('./bootstrap')    (async boundary)
src/bootstrap.tsx  →  actual React mount logic
```

Without this, shared singletons may not be resolved before the first `import React` runs, causing duplicate instances.

## Shared Dependencies

All shared packages live in `packages/` and are linked via pnpm workspaces:

| Package | Purpose |
|---|---|
| `@mfe/shared-contracts` | TypeScript interfaces: `User`, `AuthState`, `EventMap`, `ApiResponse`, etc. |
| `@mfe/shared-events` | Typed event bus: `emit()`, `on()`, `off()`, `once()` |
| `@mfe/design-system` | UI components (Button, Input, Card), design tokens, themes |
| `@mfe/tsconfig` | Base TypeScript configs extended by all apps |
| `@mfe/eslint-config` | Shared linting rules |

These are declared as `singleton: true` in Module Federation so only one copy is loaded at runtime regardless of how many MFEs consume them.

## Monorepo Structure

### Turborepo

`turbo.json` defines the task graph:

```json
{
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "dev":   { "cache": false, "persistent": true },
    "lint":  {}
  }
}
```

- `"dependsOn": ["^build"]` -- an app's `build` waits for its workspace dependency builds to finish first (e.g., `@mfe/design-system` builds before `@mfe/shell`).
- `"persistent": true` -- dev servers stay running.
- Turborepo caches build outputs; unchanged packages are skipped on subsequent builds.

### pnpm Workspaces

```yaml
# pnpm-workspace.yaml
packages:
  - "apps/*"
  - "packages/*"
```

Workspace dependencies use `"workspace:*"` protocol:

```json
{
  "dependencies": {
    "@mfe/design-system": "workspace:*",
    "@mfe/shared-events": "workspace:*"
  }
}
```

## Routing

The shell owns the `<BrowserRouter>` and all top-level route segments:

```tsx
// apps/shell/src/router/AppRouter.tsx
<Routes>
  <Route element={<Layout />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/dashboard/*" element={<RemoteLoader name="Dashboard" component={DashboardApp} />} />
    <Route path="/settings/*"  element={<RemoteLoader name="Settings"  component={SettingsApp} />} />
  </Route>
</Routes>
```

Each remote MFE receives everything after its prefix. For example, navigating to `/dashboard/details` renders the dashboard remote with a relative path of `/details`.

Remotes can request navigation in the shell by emitting a custom event:

```ts
emit('navigation:request', { path: '/settings' });
```

The shell listens for this event and calls `navigate()` from React Router.

## Error Handling

Every remote mount point is wrapped in an `ErrorBoundary` and `Suspense`:

```tsx
<ErrorBoundary name="Dashboard">
  <Suspense fallback={<LoadingFallback />}>
    <DashboardApp />
  </Suspense>
</ErrorBoundary>
```

If a remote fails to load (network error, deploy issue), the error boundary renders a retry UI instead of crashing the entire shell.

## Build Pipeline

```
pnpm turbo build
  │
  ├── @mfe/api        → tsc → dist/        (Node.js CommonJS)
  ├── @mfe/dashboard  → webpack → dist/    (remoteEntry.js + chunks)
  ├── @mfe/settings   → webpack → dist/    (remoteEntry.js + chunks)
  └── @mfe/shell      → webpack → dist/    (host bundle + HTML)
```

Each app produces an independent `dist/` folder that can be deployed to its own CDN path or server.
