# Theming (Dark / Light Mode)

## Overview

The app supports **light** and **dark** themes. The theme system uses CSS custom properties (CSS variables) injected by a React `ThemeProvider`, so all components -- including remote MFEs -- react to theme changes instantly without re-importing tokens or passing props.

```
┌──────────────┐    emit('theme:changed')    ┌─────────────┐
│   Settings   │ ───────────────────────────▶│    Shell     │
│   (Remote)   │                             │  ThemeProvider│
└──────────────┘                             └──────┬───────┘
                                                    │
                                           sets CSS vars on :root
                                                    │
                                      ┌─────────────┴──────────────┐
                                      │    All components update   │
                                      │  (Button, Card, Input, ...) │
                                      └────────────────────────────┘
```

## How It Works

### 1. ThemeProvider (design system)

The `ThemeProvider` lives in `@mfe/design-system` and wraps the entire app in the shell's `bootstrap.tsx`:

```tsx
import { ThemeProvider } from '@mfe/design-system';

<ThemeProvider defaultTheme="light">
  <App />
</ThemeProvider>
```

When the theme changes, the provider:
1. Converts the `Theme` object into CSS custom properties
2. Sets them on `document.documentElement` (`:root`)
3. Sets `data-theme="light|dark"` on `<html>` for CSS selectors

### 2. CSS Variables

All design system components use CSS variables instead of hardcoded colors:

| Variable | Light | Dark |
|---|---|---|
| `--mfe-color-background` | `#ffffff` | `#111827` |
| `--mfe-color-surface` | `#f9fafb` | `#1f2937` |
| `--mfe-color-text-primary` | `#111827` | `#ffffff` |
| `--mfe-color-text-secondary` | `#4b5563` | `#d1d5db` |
| `--mfe-color-text-disabled` | `#9ca3af` | `#4b5563` |
| `--mfe-color-border` | `#e5e7eb` | `#374151` |
| `--mfe-color-primary` | `#2563eb` | `#3b82f6` |
| `--mfe-color-primary-hover` | `#1d4ed8` | `#60a5fa` |
| `--mfe-color-success` | `#10b981` | `#10b981` |
| `--mfe-color-warning` | `#f59e0b` | `#f59e0b` |
| `--mfe-color-error` | `#ef4444` | `#ef4444` |
| `--mfe-color-info` | `#3b82f6` | `#3b82f6` |

### 3. Components use variables

```tsx
// Example: Card component
const cardStyle = {
  backgroundColor: 'var(--mfe-color-surface)',
  border: '1px solid var(--mfe-color-border)',
  color: 'var(--mfe-color-text-primary)',
};
```

This means components automatically adapt when the theme changes -- no re-renders needed for the CSS to take effect.

### 4. Theme events

When the user changes the theme in the Settings MFE, it emits:

```ts
emit('theme:changed', { theme: 'dark' });
```

The shell's `App.tsx` listens and calls `setTheme()`:

```ts
useEffect(() => {
  return on('theme:changed', (event) => {
    setTheme(event.detail.theme);
  });
}, [setTheme]);
```

## Using the Theme in Your Code

### In the shell (React context)

```tsx
import { useTheme } from '@mfe/design-system';

function MyComponent() {
  const { theme, themeName, setTheme } = useTheme();
  // theme.colors.background, theme.colors.text.primary, etc.
  // themeName is 'light' or 'dark'
  // setTheme('dark') to switch
}
```

### In remote MFEs (CSS variables)

Remote MFEs don't have access to the shell's React context, but CSS variables are global -- so just reference them:

```tsx
<div style={{ backgroundColor: 'var(--mfe-color-background)', color: 'var(--mfe-color-text-primary)' }}>
  Content that adapts to the theme
</div>
```

Or listen for the event:

```ts
import { on } from '@mfe/shared-events';

on('theme:changed', (event) => {
  console.log('Theme is now:', event.detail.theme);
});
```

### In plain CSS

```css
.my-component {
  background: var(--mfe-color-surface);
  color: var(--mfe-color-text-primary);
  border: 1px solid var(--mfe-color-border);
}

/* Target specific theme */
[data-theme="dark"] .my-component {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}
```

## Persistence

When the user changes the theme in Settings and clicks Save, it is persisted to the backend via `PUT /api/settings`. On the next visit, the Settings MFE fetches the saved preference and emits `theme:changed` to restore it.

For immediate persistence without a backend call, you could also store in `localStorage`:

```ts
localStorage.setItem('mfe_theme', 'dark');
```

## Adding a New Theme

1. Create the theme definition in `packages/design-system/src/themes/`:

   ```ts
   // high-contrast.ts
   import type { Theme } from './light';
   export const highContrastTheme: Theme = { name: 'high-contrast', colors: { ... } };
   ```

2. Register it in `ThemeProvider`:

   ```ts
   const themes = { light: lightTheme, dark: darkTheme, 'high-contrast': highContrastTheme };
   ```

3. Update the `ThemeName` type and Settings dropdown.
