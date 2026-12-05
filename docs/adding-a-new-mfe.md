# Adding a New Micro Frontend

This guide walks through every step to add a new remote MFE to the project. We'll use a fictional **"Reports"** MFE as the example.

## 1. Scaffold the App

Create the directory structure:

```bash
mkdir -p apps/reports/{src/pages,public}
```

## 2. Create `package.json`

```json
// apps/reports/package.json
{
  "name": "@mfe/reports",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "dev": "webpack serve --mode development",
    "build": "webpack --mode production",
    "lint": "eslint src --ext .ts,.tsx"
  },
  "dependencies": {
    "@mfe/design-system": "workspace:*",
    "@mfe/shared-contracts": "workspace:*",
    "@mfe/shared-events": "workspace:*",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.28.0"
  },
  "devDependencies": {
    "@mfe/tsconfig": "workspace:*",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "css-loader": "^7.1.0",
    "html-webpack-plugin": "^5.6.0",
    "style-loader": "^4.0.0",
    "ts-loader": "^9.5.0",
    "typescript": "^5.5.0",
    "webpack": "^5.97.0",
    "webpack-cli": "^5.1.0",
    "webpack-dev-server": "^5.2.0"
  }
}
```

## 3. Create `tsconfig.json`

```json
// apps/reports/tsconfig.json
{
  "extends": "@mfe/tsconfig/react.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "../../",
    "declaration": false,
    "declarationMap": false
  },
  "include": ["src", "../../packages/*/src"]
}
```

## 4. Create the Webpack Config

Pick an unused port (e.g., `3003`).

```js
// apps/reports/webpack.config.js
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;

module.exports = (_, argv) => ({
  entry: './src/index.ts',
  mode: argv.mode || 'development',
  devServer: {
    port: 3003,
    historyApiFallback: true,
    hot: true,
    headers: { 'Access-Control-Allow-Origin': '*' },
  },
  output: {
    publicPath: 'auto',
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx'],
  },
  module: {
    rules: [
      { test: /\.tsx?$/, use: 'ts-loader', exclude: /node_modules/ },
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: 'reports',                       // unique name
      filename: 'remoteEntry.js',
      exposes: {
        './ReportsApp': './src/bootstrap',   // the exposed module
      },
      shared: {
        react:               { singleton: true, requiredVersion: '^18.3.0' },
        'react-dom':         { singleton: true, requiredVersion: '^18.3.0' },
        'react-router-dom':  { singleton: true, requiredVersion: '^6.28.0' },
        '@mfe/design-system':    { singleton: true, requiredVersion: '0.0.1' },
        '@mfe/shared-events':    { singleton: true, requiredVersion: '0.0.1' },
        '@mfe/shared-contracts': { singleton: true, requiredVersion: '0.0.1' },
      },
    }),
    new HtmlWebpackPlugin({ template: './public/index.html' }),
  ],
});
```

**Important:** The `name` must be globally unique and must match the key used in the shell's `remotes` config (step 8).

## 5. Create the Entry Files

### `public/index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reports MFE</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
```

### `src/index.ts` (async boundary)

```ts
import('./bootstrap');
```

### `src/bootstrap.tsx`

```tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { ReportsPage } from './pages/ReportsPage';

// Default export used by Module Federation when loaded as a remote
export default ReportsPage;

// Standalone mount for independent development
const container = document.getElementById('root');
if (container && !container.hasAttribute('data-mfe-host')) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <ReportsPage />
    </React.StrictMode>,
  );
}
```

## 6. Create the Page Component

```tsx
// src/pages/ReportsPage.tsx
import React, { useEffect, useState } from 'react';
import { Card, Button } from '@mfe/design-system';
import { emit, on } from '@mfe/shared-events';
import type { AuthState } from '@mfe/shared-contracts';

const API_URL = 'http://localhost:4000';

export const ReportsPage: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState | null>(null);

  useEffect(() => {
    return on('auth:changed', (event) => setAuthState(event.detail));
  }, []);

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>
        Reports
      </h2>
      <Card title="Monthly Summary">
        <p>Report content goes here.</p>
      </Card>
    </div>
  );
};
```

## 7. Add a Type Declaration in the Shell

```ts
// apps/shell/src/remotes.d.ts  (append to existing file)

declare module 'reports/ReportsApp' {
  const ReportsApp: React.ComponentType;
  export default ReportsApp;
}
```

## 8. Register the Remote in the Shell's Webpack Config

```js
// apps/shell/webpack.config.js

const REPORTS_URL = process.env.REPORTS_URL || 'http://localhost:3003';

// Inside ModuleFederationPlugin.remotes:
remotes: {
  dashboard: `dashboard@${DASHBOARD_URL}/remoteEntry.js`,
  settings: `settings@${SETTINGS_URL}/remoteEntry.js`,
  reports:   `reports@${REPORTS_URL}/remoteEntry.js`,       // <-- add this
},
```

## 9. Add the Route in the Shell

```tsx
// apps/shell/src/router/AppRouter.tsx

import React, { lazy } from 'react';

const ReportsApp = lazy(() => import('reports/ReportsApp'));

// Inside <Routes>:
<Route
  path="/reports/*"
  element={<RemoteLoader name="Reports" component={ReportsApp} />}
/>
```

## 10. Add Navigation Link

Add a link in `apps/shell/src/components/Layout.tsx`:

```tsx
const navItems = [
  { path: '/', label: 'Home' },
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/settings', label: 'Settings' },
  { path: '/reports', label: 'Reports' },      // <-- add this
];
```

## 11. Install Dependencies

```bash
pnpm install
```

## 12. Verify

```bash
# Build the new MFE
pnpm --filter @mfe/reports build

# Or start everything
pnpm turbo dev
```

Visit `http://localhost:3000/reports` -- the shell should load the new remote.

Visit `http://localhost:3003` -- the remote should work standalone.

## Checklist

- [ ] `package.json` with correct `name` and workspace dependencies
- [ ] `tsconfig.json` extending `@mfe/tsconfig/react.json`
- [ ] `webpack.config.js` with unique `name`, unused `port`, and `exposes`
- [ ] Async boundary (`index.ts` → `bootstrap.tsx`)
- [ ] `bootstrap.tsx` exports default component AND mounts standalone
- [ ] Type declaration added to `apps/shell/src/remotes.d.ts`
- [ ] Shell's `webpack.config.js` updated with new `remotes` entry
- [ ] Shell's `AppRouter.tsx` updated with new `<Route>`
- [ ] Shell's `Layout.tsx` updated with nav link
- [ ] `pnpm install` run to link the new workspace package
- [ ] Build verified with `pnpm --filter @mfe/reports build`

## Common Pitfalls

| Issue | Cause | Fix |
|---|---|---|
| `ScriptExternalLoadError` | Remote URL unreachable | Ensure the remote dev server is running on the correct port |
| Duplicate React instances | Missing `singleton: true` | Verify shared config matches other MFEs exactly |
| `Container initialization failed` | `name` mismatch | Ensure webpack `name` matches the key in the shell's `remotes` |
| Blank page on remote route | Missing `/*` in route | Shell route must be `/reports/*` (with wildcard) |
| TypeScript errors on import | Missing type declaration | Add a `declare module` in `remotes.d.ts` |
