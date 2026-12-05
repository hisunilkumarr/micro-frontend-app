# Communication Between Micro Frontends

## Overview

MFEs in this project communicate using three complementary mechanisms, all via the `@mfe/shared-events` package:

1. **Custom Events** — fire-and-forget broadcast (theme changed, navigation request, notifications)
2. **Shared State Store** — reactive key-value store with late-subscriber support (auth state, user preferences)
3. **Request/Response Bus** — ask a question and get an answer back (is user authenticated? what's the current route?)

All three are **framework-agnostic**, **type-safe** (via `@mfe/shared-contracts`), and share a **singleton on `window`** so every MFE sees the same data.

```
┌──────────────────────────────────────────────────────────────────┐
│                        window (browser)                          │
│                                                                  │
│   Custom Events          Shared State         Request/Response   │
│   ──────────────         ────────────         ────────────────   │
│   emit() / on()          get / set / sub      sendRequest()      │
│   fire-and-forget        reactive store       Promise-based      │
│   any → any              any → any            remote → shell     │
│                                                                  │
│  ┌────────┐  ┌───────────┐  ┌──────────┐  ┌────────┐           │
│  │ Shell  │  │ Dashboard │  │ Settings │  │  API   │           │
│  └────────┘  └───────────┘  └──────────┘  └────────┘           │
└──────────────────────────────────────────────────────────────────┘
```

---

## 1. Custom Events (fire-and-forget)

### API

```ts
import { emit, on, off, once } from '@mfe/shared-events';
```

| Function | Description |
|---|---|
| `emit(name, detail)` | Dispatch an event to all listeners |
| `on(name, handler)` | Subscribe. Returns `unsubscribe()` |
| `off(name, handler)` | Remove a specific handler |
| `once(name, handler)` | Subscribe for one occurrence only |

### Example

```ts
// Settings emits a theme change
emit('theme:changed', { theme: 'dark' });

// Shell listens and updates the ThemeProvider
useEffect(() => {
  return on('theme:changed', (event) => {
    setTheme(event.detail.theme);
  });
}, [setTheme]);
```

### React Hook: `useEvent`

```ts
import { useEvent } from '@mfe/shared-events';

// Auto-subscribes on mount, auto-cleans on unmount
useEvent('auth:logout', () => {
  clearLocalCache();
});
```

---

## 2. Shared State Store (reactive, late-subscriber safe)

The shared state store solves the **late subscriber problem**: if the shell emits `auth:changed` before a remote MFE mounts, the remote misses it. With shared state, the remote immediately gets the current value on subscribe.

### API

```ts
import {
  getSharedState,
  setSharedState,
  subscribeSharedState,
  deleteSharedState,
  getSharedStateSnapshot,
} from '@mfe/shared-events';
```

| Function | Description |
|---|---|
| `getSharedState<T>(key)` | Read current value (or `undefined`) |
| `setSharedState(key, value, source?)` | Write a value and notify all subscribers |
| `subscribeSharedState(key, listener)` | Subscribe to changes. **Immediately called with current value.** Returns `unsubscribe()` |
| `deleteSharedState(key, source?)` | Remove a key and notify subscribers with `undefined` |
| `getSharedStateSnapshot()` | Get all state as a plain object (for debugging) |

### How the Shell publishes auth state

```tsx
// apps/shell/src/App.tsx
useEffect(() => {
  setSharedState('auth', { user, token, isAuthenticated }, 'shell');
}, [user, token, isAuthenticated]);
```

### How a remote reads it (React hook)

```tsx
import { useSharedState } from '@mfe/shared-events';
import type { AuthState } from '@mfe/shared-contracts';

const [authState] = useSharedState<AuthState>('auth');
// authState is immediately populated, even if the remote mounts late
```

### React Hook: `useSharedState<T>(key, initialValue?)`

Returns `[value, setter]` — works like `useState` but shared across all MFEs:

```tsx
const [user, setUser] = useSharedState<User>('currentUser');

// Setting from any MFE updates all other MFEs
setUser({ id: '1', email: 'admin@example.com' }, 'settings');
```

---

## 3. Request/Response Bus (ask and get an answer)

For cases where fire-and-forget isn't enough — a remote MFE needs to **ask** the shell (or another MFE) a question and **wait** for a response.

### API

```ts
import { sendRequest, handleRequest } from '@mfe/shared-events';
```

| Function | Description |
|---|---|
| `sendRequest<TRes, TReq>(channel, payload?, timeout?)` | Send a request and await a response (Promise). Default timeout 5000ms. |
| `handleRequest(channel, handler)` | Register a handler for a channel. Returns `unregister()`. |

### Shell registers handlers

```tsx
// apps/shell/src/App.tsx
useEffect(() => {
  const unregAuth = handleRequest('auth:check', () => ({
    isAuthenticated,
    user,
    token: getToken(),
  }));

  const unregNav = handleRequest('navigation:current', () => ({
    path: window.location.pathname,
    search: window.location.search,
  }));

  return () => { unregAuth(); unregNav(); };
}, [isAuthenticated, user, getToken]);
```

### Remote sends a request

```tsx
import { sendRequest } from '@mfe/shared-events';

// Ask the shell if user is authenticated
const auth = await sendRequest<{ isAuthenticated: boolean }>('auth:check');
if (!auth.isAuthenticated) {
  navigateTo('/login');
}

// Ask for current route
const nav = await sendRequest<{ path: string }>('navigation:current');
console.log('Current path:', nav.path);
```

### Error handling

```ts
try {
  const result = await sendRequest('some:channel', payload, 3000); // 3s timeout
} catch (err) {
  // err.message is either the handler's error or "Request to 'some:channel' timed out after 3000ms"
}
```

---

## 4. UI Components

### NotificationCenter

Rendered by the shell. Listens for `notification:show`, `notification:dismiss`, and `notification:clear` events and displays toast notifications.

```tsx
// apps/shell/src/bootstrap.tsx
import { NotificationCenter } from '@mfe/design-system';

<NotificationCenter maxVisible={5} />
```

Any MFE can trigger a notification:

```ts
emit('notification:show', { message: 'Saved!', type: 'success', duration: 3000 });
```

### React Hook: `useNotification`

Convenience hook with typed methods:

```tsx
import { useNotification } from '@mfe/shared-events';

const notify = useNotification('dashboard');
notify.success('Data loaded');
notify.error('Failed to save');
notify.info('New version available');
notify.warning('Session expiring soon');
notify.clear();
notify.dismiss(notificationId);
```

### GlobalLoadingBar

A thin animated bar at the top of the viewport. Visible when any MFE has an active loading key.

```tsx
// apps/shell/src/bootstrap.tsx
import { GlobalLoadingBar } from '@mfe/design-system';

<GlobalLoadingBar color="var(--mfe-color-primary)" />
```

### React Hook: `useGlobalLoading`

```tsx
import { useGlobalLoading } from '@mfe/shared-events';

const loading = useGlobalLoading('dashboard-stats');

loading.start('Loading statistics...');
// ...after fetch completes
loading.stop();

// Auto-stops on component unmount (no leaked loading states)
```

Multiple MFEs can register loading keys simultaneously — the bar stays visible until all keys are stopped.

---

## 5. Cross-MFE Navigation

### React Hook: `useNavigationRequest`

Remotes can't access the shell's React Router. Use this hook instead:

```tsx
import { useNavigationRequest } from '@mfe/shared-events';

const navigateTo = useNavigationRequest();

navigateTo('/settings');           // push
navigateTo('/login', true);        // replace
```

The shell listens and performs the actual `navigate()` call.

---

## Event Catalog

All events are defined in `packages/shared-contracts/src/events.ts`:

| Event | Payload | Emitter | Consumer | Purpose |
|---|---|---|---|---|
| `auth:changed` | `AuthState` | Shell | All remotes | Broadcast login/logout |
| `auth:logout` | `undefined` | Shell | All remotes | Signal logout |
| `notification:show` | `{ message, type, duration?, source? }` | Any MFE | Shell (NotificationCenter) | Show a toast |
| `notification:dismiss` | `{ id }` | Any MFE | Shell (NotificationCenter) | Dismiss a specific toast |
| `notification:clear` | `undefined` | Any MFE | Shell (NotificationCenter) | Clear all toasts |
| `navigation:request` | `{ path, replace? }` | Any remote | Shell | Navigate via shell's router |
| `theme:changed` | `{ theme }` | Settings | Shell (ThemeProvider) | Switch light/dark |
| `locale:changed` | `{ locale }` | Settings | Shell + all remotes | Switch language |
| `loading:start` | `{ key, message? }` | Any MFE | Shell (GlobalLoadingBar) | Show loading bar |
| `loading:stop` | `{ key }` | Any MFE | Shell (GlobalLoadingBar) | Hide loading bar (for that key) |
| `state:changed` | `{ key, value, source }` | Shared State Store | Any listener | State change notification |
| `request:send` | `{ requestId, channel, payload?, source }` | Request Bus | Handler | Internal: request dispatch |
| `request:reply` | `{ requestId, payload?, error? }` | Request Bus | Requester | Internal: response dispatch |

### Event Name Constants

```ts
import { EVENT_NAMES } from '@mfe/shared-events';

EVENT_NAMES.AUTH_CHANGED           // 'auth:changed'
EVENT_NAMES.AUTH_LOGOUT            // 'auth:logout'
EVENT_NAMES.NOTIFICATION_SHOW      // 'notification:show'
EVENT_NAMES.NOTIFICATION_DISMISS   // 'notification:dismiss'
EVENT_NAMES.NOTIFICATION_CLEAR     // 'notification:clear'
EVENT_NAMES.NAVIGATION_REQUEST     // 'navigation:request'
EVENT_NAMES.THEME_CHANGED          // 'theme:changed'
EVENT_NAMES.LOCALE_CHANGED         // 'locale:changed'
EVENT_NAMES.LOADING_START          // 'loading:start'
EVENT_NAMES.LOADING_STOP           // 'loading:stop'
EVENT_NAMES.REQUEST_SEND           // 'request:send'
EVENT_NAMES.REQUEST_REPLY          // 'request:reply'
EVENT_NAMES.STATE_CHANGED          // 'state:changed'
EVENT_NAMES.STATE_REQUEST          // 'state:request'
```

---

## Choosing the Right Pattern

| Scenario | Pattern | Why |
|---|---|---|
| Broadcast a state change to all MFEs | Custom Event (`emit`) | Fire-and-forget, 1-to-many |
| Share state that late-mounting remotes need | Shared State Store | Immediate value on subscribe |
| Ask another MFE a question and await an answer | Request/Response Bus | Promise-based, timeout-safe |
| Show a user-facing toast from any MFE | `useNotification` hook | Convenience + NotificationCenter UI |
| Navigate from a remote to another route | `useNavigationRequest` hook | Remote can't access shell's router |
| Show global loading state during async work | `useGlobalLoading` hook | Auto-cleanup, multi-key support |

---

## Adding a New Event

1. **Define the payload type** in `packages/shared-contracts/src/events.ts`:

   ```ts
   export interface EventMap {
     // ... existing events
     'cart:updated': { itemCount: number; total: number };
   }
   ```

2. **Add a constant** in `packages/shared-events/src/events.ts`:

   ```ts
   export const EVENT_NAMES = {
     // ... existing constants
     CART_UPDATED: 'cart:updated',
   } as const;
   ```

3. **Emit** from the producing MFE:

   ```ts
   emit('cart:updated', { itemCount: 3, total: 59.99 });
   ```

4. **Listen** in the consuming MFE:

   ```ts
   useEvent('cart:updated', (detail) => {
     console.log(detail.itemCount); // 3
   });
   ```

## Adding a New Request Channel

1. **Register a handler** in the MFE that owns the data (usually the shell):

   ```ts
   const unreg = handleRequest('cart:get', () => ({
     items: cartItems,
     total: cartTotal,
   }));
   ```

2. **Send a request** from any other MFE:

   ```ts
   const cart = await sendRequest<{ items: Item[]; total: number }>('cart:get');
   ```

---

## Debugging with Redux DevTools

The project integrates with the **Redux DevTools browser extension** for full state and event tracing. This is the industry-standard tool for debugging state flows in the browser.

### Setup

1. Install the [Redux DevTools Extension](https://github.com/reduxjs/redux-devtools) for Chrome or Firefox
2. The shell auto-connects in development mode — no config needed

The connection is in `apps/shell/src/bootstrap.tsx`:

```ts
import { connectDevTools } from '@mfe/shared-events';

if (process.env.APP_ENV === 'local' || process.env.NODE_ENV !== 'production') {
  connectDevTools();
}
```

### What You See in Redux DevTools

Open DevTools → select the **"MFE Shared State"** instance in the dropdown.

| Action Type | Meaning |
|---|---|
| `EVENT/auth:changed` | Auth state broadcast |
| `EVENT/theme:changed` | Theme toggle |
| `EVENT/locale:changed` | Language switch |
| `EVENT/navigation:request` | Cross-MFE navigation |
| `EVENT/notification:show` | Toast notification |
| `EVENT/loading:start` | Loading bar started |
| `STATE/auth` | Shared state key `auth` updated |
| `STATE/currentUser` | Any shared state key change |
| `REQ/auth:check` | Request sent to `auth:check` channel |
| `RES/auth:check` | Response received (includes duration in ms) |
| `RES_ERR/auth:check` | Request failed |

### Features

- **Timeline**: See every event and state change in order
- **State diff**: Click any action to see what changed in shared state
- **Time-travel**: Jump to any point in the timeline — shared state is restored and all subscribers re-render
- **Export/Import**: Save a state snapshot and replay it later
- **Filter**: Search actions by name to focus on specific flows

### Tracing a State Flow (Example)

1. User clicks "Save" in Settings
2. DevTools shows: `EVENT/notification:show` → payload `{ message: "Saved!", type: "success" }`
3. Click the action to see the full shared state at that moment
4. See the state diff to confirm what changed

### Tracing a Request/Response Flow

1. Dashboard sends `sendRequest('auth:check')`
2. DevTools shows: `REQ/auth:check` with the request payload
3. Shell handler responds
4. DevTools shows: `RES/auth:check` with `{ duration: 2 }` (2ms round-trip)

### Manual Console Debugging

If Redux DevTools is not installed, you can still inspect state manually:

```js
// Shared state snapshot
window.__MFE_SHARED_STATE__._state

// Registered request handlers
window.__MFE_REQUEST_BUS__._handlers

// Monitor all events in real time
['auth:changed', 'auth:logout', 'notification:show', 'notification:dismiss',
 'notification:clear', 'navigation:request', 'theme:changed', 'locale:changed',
 'loading:start', 'loading:stop', 'state:changed', 'request:send', 'request:reply']
  .forEach(name => {
    window.addEventListener(name, (e) => console.log(`[MFE Event] ${name}`, e.detail));
  });
```

### Connecting DevTools Manually (e.g. from a remote MFE standalone)

```ts
import { connectDevTools } from '@mfe/shared-events';

const disconnect = connectDevTools('Dashboard MFE');  // custom instance name

// Later, to disconnect:
disconnect();
```
