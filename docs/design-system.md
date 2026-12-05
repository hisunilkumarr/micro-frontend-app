# Design System

The design system lives in `packages/design-system/` and is shared across all micro frontends as a singleton via Module Federation. It provides **design tokens**, **themes**, and **UI components** with Storybook for documentation and visual testing.

## Package Structure

```
packages/design-system/
├── .storybook/
│   ├── main.ts              # Storybook webpack config
│   └── preview.ts           # Global decorators and parameters
├── src/
│   ├── index.ts             # Public API (re-exports everything)
│   ├── tokens/
│   │   ├── colors.ts        # Color palette
│   │   ├── spacing.ts       # Spacing scale + border radius
│   │   └── typography.ts    # Font family, size, weight, line-height
│   ├── components/
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.stories.tsx
│   │   │   └── index.ts
│   │   ├── Input/
│   │   │   ├── Input.tsx
│   │   │   └── index.ts
│   │   └── Card/
│   │       ├── Card.tsx
│   │       └── index.ts
│   └── themes/
│       ├── light.ts
│       └── dark.ts
└── package.json
```

## Design Tokens

Tokens are the primitive values that drive every visual decision. They are plain TypeScript objects with `as const` for type safety.

### Colors

```ts
import { colors } from '@mfe/design-system';

colors.primary[600]   // '#2563eb' (main brand blue)
colors.neutral[900]   // '#111827' (text)
colors.neutral[200]   // '#e5e7eb' (borders)
colors.success        // '#10b981'
colors.error          // '#ef4444'
```

The `colors` object contains:
- `primary` -- 10-step blue scale (50--900)
- `neutral` -- 10-step gray scale (50--900)
- `success`, `warning`, `error`, `info` -- semantic colors
- `white`, `black`

### Spacing

```ts
import { spacing, borderRadius } from '@mfe/design-system';

spacing[4]            // '1rem'
spacing[6]            // '1.5rem'
borderRadius.md       // '0.375rem'
borderRadius.full     // '9999px'
```

### Typography

```ts
import { fontFamily, fontSize, fontWeight, lineHeight } from '@mfe/design-system';

fontFamily.sans       // "'Inter', -apple-system, ..."
fontSize.base         // '1rem'
fontWeight.semibold   // '600'
lineHeight.normal     // '1.5'
```

## Themes

Two themes are provided. Both conform to the `Theme` interface so they are interchangeable.

```ts
import { lightTheme, darkTheme, type Theme } from '@mfe/design-system';

lightTheme.colors.background    // '#ffffff'
darkTheme.colors.background     // '#111827'
```

The `Theme` interface:

```ts
interface Theme {
  name: string;
  colors: {
    background: string;
    surface: string;
    text: { primary: string; secondary: string; disabled: string };
    border: string;
    primary: string;
    primaryHover: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
}
```

### Adding a new theme

1. Create `packages/design-system/src/themes/your-theme.ts`
2. Export an object satisfying `Theme`
3. Re-export it from `src/index.ts`

## Components

### Button

```tsx
import { Button } from '@mfe/design-system';

<Button variant="primary" size="md" onClick={handleClick}>
  Save
</Button>

<Button variant="outline" size="sm" disabled>
  Cancel
</Button>

<Button variant="ghost" fullWidth>
  Full Width Ghost
</Button>
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost'` | `'primary'` | Visual style |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Padding and font size |
| `fullWidth` | `boolean` | `false` | Stretch to 100% width |
| `disabled` | `boolean` | `false` | Disable interaction |

Plus all native `<button>` HTML attributes.

### Input

```tsx
import { Input } from '@mfe/design-system';

<Input
  label="Email"
  type="email"
  placeholder="you@example.com"
  error="Invalid email address"
  fullWidth
/>
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | -- | Label text above the input |
| `error` | `string` | -- | Error message shown below in red |
| `fullWidth` | `boolean` | `false` | Stretch to 100% width |

Plus all native `<input>` HTML attributes.

### Card

```tsx
import { Card } from '@mfe/design-system';

<Card title="Revenue">
  <p>$48,250</p>
</Card>
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | -- | Optional heading inside the card |
| `children` | `ReactNode` | -- | Card body content |
| `style` | `CSSProperties` | -- | Override card container styles |

## Adding a New Component

1. Create a directory under `src/components/`:

   ```
   src/components/Badge/
   ├── Badge.tsx
   ├── Badge.stories.tsx
   └── index.ts
   ```

2. Implement the component using design tokens:

   ```tsx
   import { colors, spacing, fontSize } from '../../tokens/colors';
   // ... build your component
   ```

3. Write stories for Storybook:

   ```tsx
   import type { Meta, StoryObj } from '@storybook/react';
   import { Badge } from './Badge';

   const meta: Meta<typeof Badge> = {
     title: 'Components/Badge',
     component: Badge,
   };
   export default meta;

   export const Default: StoryObj<typeof Badge> = {
     args: { children: 'New', variant: 'info' },
   };
   ```

4. Re-export from `src/index.ts`:

   ```ts
   export { Badge } from './components/Badge';
   export type { BadgeProps } from './components/Badge';
   ```

## Storybook

Launch Storybook to develop and document components in isolation:

```bash
pnpm --filter @mfe/design-system storybook
```

Opens at [http://localhost:6006](http://localhost:6006).

Build a static Storybook site:

```bash
pnpm --filter @mfe/design-system build-storybook
```

## Module Federation Sharing

The design system is declared as a **singleton** in every app's Module Federation config:

```js
shared: {
  '@mfe/design-system': { singleton: true, requiredVersion: '0.0.1' },
}
```

This ensures only one copy is loaded at runtime. All MFEs share the same component instances, token values, and CSS -- guaranteeing visual consistency.

## Best Practices

1. **No business logic** -- components should be pure UI. No API calls, no auth checks.
2. **Use tokens, not magic values** -- always reference `colors`, `spacing`, `fontSize` etc. instead of hardcoding hex values or pixel sizes.
3. **Write stories** -- every component should have at least a default story and stories for key variants.
4. **Keep the public API narrow** -- only export from `src/index.ts` what consumers need. Internal helpers stay internal.
5. **Version bumps** -- when making breaking changes to component props, bump the version in `package.json` and update `requiredVersion` in all webpack configs.
