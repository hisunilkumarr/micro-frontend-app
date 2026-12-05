# Internationalization (i18n)

## Overview

The app supports multiple languages via the `@mfe/shared-i18n` package. It provides a lightweight, type-safe translation system without external dependencies -- just TypeScript dictionaries and a `t()` function. Language changes are broadcast via Custom Events so all MFEs update simultaneously.

**Supported locales:** English (en), Spanish (es), French (fr), German (de)

```
┌──────────────┐    emit('locale:changed')   ┌─────────────┐
│   Settings   │ ───────────────────────────▶│    Shell     │
│   (Remote)   │                             │  + all MFEs  │
└──────────────┘                             └──────────────┘
                                                    │
                                           useI18n() re-renders
                                           with new translations
```

## Package Structure

```
packages/shared-i18n/
├── src/
│   ├── index.ts            # Public API
│   ├── i18n.ts             # Core: setLocale, getLocale, t()
│   ├── useI18n.ts          # React hook
│   └── locales/
│       ├── en.ts           # English (source of truth for keys)
│       ├── es.ts           # Spanish
│       ├── fr.ts           # French
│       └── de.ts           # German
└── package.json
```

## API

### `t(key, params?)` -- Translate a key

```ts
import { t } from '@mfe/shared-i18n';

t('common.save')                           // "Save" (en) / "Guardar" (es)
t('error.failedToLoad', { name: 'Dashboard' }) // "Failed to load Dashboard"
```

- Returns the translation for the current locale
- Falls back to English if the key is missing in the active locale
- Returns the key itself if missing from all locales
- Supports `{param}` interpolation

### `useI18n()` -- React hook

```tsx
import { useI18n } from '@mfe/shared-i18n';

function MyComponent() {
  const { t, locale } = useI18n();

  return <h1>{t('dashboard.title')}</h1>;
  // "Dashboard" (en) / "Panel" (es) / "Tableau de bord" (fr) / "Dashboard" (de)
}
```

The hook:
- Returns `t` and the current `locale`
- Listens for `locale:changed` events automatically
- Re-renders when the locale changes

### `setLocale(locale)` / `getLocale()`

```ts
import { setLocale, getLocale } from '@mfe/shared-i18n';

setLocale('fr');
getLocale(); // 'fr'
```

These are the imperative API. Normally you won't call `setLocale()` directly -- the shell listens for `locale:changed` events and calls it.

### `SUPPORTED_LOCALES`

```ts
import { SUPPORTED_LOCALES } from '@mfe/shared-i18n';

// [
//   { code: 'en', label: 'English' },
//   { code: 'es', label: 'Español' },
//   { code: 'fr', label: 'Français' },
//   { code: 'de', label: 'Deutsch' },
// ]
```

Use this to render language pickers.

## How Language Changes Flow

1. User selects "Français" in the Settings MFE
2. Settings emits `locale:changed` with `{ locale: 'fr' }`
3. Shell's `App.tsx` calls `setLocale('fr')`
4. `useI18n()` hook in every component receives the event and re-renders
5. All text updates to French

## Translation Keys

All keys are defined in `packages/shared-i18n/src/locales/en.ts` and exported as the `TranslationKey` type. TypeScript enforces that:
- Every locale file has all the same keys as `en.ts`
- `t()` only accepts valid keys

Key naming convention: `namespace.descriptor`

| Namespace | Examples |
|---|---|
| `common.*` | `common.save`, `common.cancel`, `common.login` |
| `nav.*` | `nav.home`, `nav.dashboard`, `nav.settings` |
| `home.*` | `home.title`, `home.dashboard.cta` |
| `login.*` | `login.email`, `login.password` |
| `dashboard.*` | `dashboard.title`, `dashboard.totalUsers` |
| `settings.*` | `settings.theme`, `settings.language` |
| `error.*` | `error.failedToLoad`, `error.unexpected` |

## Adding a New Language

1. Create the locale file:

   ```ts
   // packages/shared-i18n/src/locales/ja.ts
   import type { TranslationKey } from './en';

   export const ja: Record<TranslationKey, string> = {
     'common.appName': 'MFE App',
     'common.loading': '読み込み中...',
     // ... all other keys
   };
   ```

   TypeScript will error if any key is missing, ensuring complete translations.

2. Register it in `packages/shared-i18n/src/i18n.ts`:

   ```ts
   import { ja } from './locales/ja';

   export type Locale = 'en' | 'es' | 'fr' | 'de' | 'ja';

   const translations: Record<Locale, Record<TranslationKey, string>> = {
     en, es, fr, de, ja,
   };

   export const SUPPORTED_LOCALES = [
     // ... existing
     { code: 'ja', label: '日本語' },
   ];
   ```

3. The Settings page will automatically show the new option because it iterates `SUPPORTED_LOCALES`.

## Adding New Translation Keys

1. Add the key to `en.ts`:

   ```ts
   export const en = {
     // ... existing
     'checkout.total': 'Total',
     'checkout.placeOrder': 'Place Order',
   } as const;
   ```

2. Add to all other locale files (`es.ts`, `fr.ts`, `de.ts`). TypeScript will flag any missing keys.

3. Use in your component:

   ```tsx
   const { t } = useI18n();
   <span>{t('checkout.total')}</span>
   ```

## Module Federation Sharing

`@mfe/shared-i18n` is declared as a singleton in every app's webpack config:

```js
shared: {
  '@mfe/shared-i18n': { singleton: true, requiredVersion: '0.0.1' },
}
```

This ensures all MFEs share one instance, so `setLocale()` in one MFE affects all others.

## Persistence

The user's language preference is stored in the backend (`user_settings.language`). When the Settings page loads, it fetches the saved language and emits `locale:changed` to restore it.
