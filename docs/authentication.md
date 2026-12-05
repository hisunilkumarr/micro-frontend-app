# Authentication

## Overview

Authentication uses **stateless JWT (JSON Web Tokens)**. The shell app manages the entire auth lifecycle -- login, token storage, expiry detection, and logout -- and broadcasts auth state to remote MFEs via Custom Events.

```
┌───────────┐  POST /api/auth/login   ┌──────────┐
│  Browser   │ ──────────────────────▶ │  API     │
│  (Shell)   │ ◀────────────────────── │  Server  │
│            │  { token, user }        │          │
└─────┬──────┘                         └──────────┘
      │
      │  emit('auth:changed', { user, token })
      │
      ▼
┌───────────────────────────────────────────────┐
│          Remote MFEs (listeners)              │
│  on('auth:changed', (e) => setAuth(e.detail)) │
└───────────────────────────────────────────────┘
```

**Key principles:**

- The API never stores sessions. Every request is authenticated by verifying the JWT signature and expiry.
- The shell is the single source of truth for auth. Remotes never call login/logout directly -- they read auth state from events.
- Tokens are stored in `localStorage` under the key `mfe_auth_token`.

## JWT Token Structure

The API issues tokens with this payload:

```json
{
  "sub": "user-uuid",
  "email": "admin@example.com",
  "roles": ["admin", "user"],
  "iat": 1701500000,
  "exp": 1701586400
}
```

| Claim | Description |
|---|---|
| `sub` | User ID (UUID) |
| `email` | User email |
| `roles` | Array of role strings for authorization |
| `iat` | Issued-at timestamp (seconds since epoch) |
| `exp` | Expiry timestamp (default: 24 hours after issue) |

The token is signed with an HMAC secret (`JWT_SECRET` in `.env`). The API verifies the signature and expiry on every protected request.

## Shell: AuthProvider

The shell's `AuthProvider` (`apps/shell/src/auth/AuthProvider.tsx`) wraps the entire app and manages:

### Token Persistence

On mount, the provider checks `localStorage` for an existing token:

```ts
const [token, setToken] = useState<string | null>(() => {
  const stored = localStorage.getItem('mfe_auth_token');
  if (stored && !isTokenExpired(stored)) return stored;
  localStorage.removeItem('mfe_auth_token');
  return null;
});
```

If the token exists and is not expired, the user is automatically signed in. If expired, it is cleared.

### Login Flow

```ts
const login = async (email: string, password: string) => {
  const res = await fetch('http://localhost:4000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const { data } = await res.json();   // { user, token, expiresIn }
  localStorage.setItem('mfe_auth_token', data.token);
  setToken(data.token);
  setUser(data.user);
};
```

### Logout Flow

```ts
const logout = () => {
  localStorage.removeItem('mfe_auth_token');
  setToken(null);
  setUser(null);
  emit('auth:logout', undefined);
};
```

### Broadcasting to Remotes

Whenever `user` or `token` changes, the provider emits `auth:changed`:

```ts
useEffect(() => {
  emit('auth:changed', {
    user,
    token,
    isAuthenticated: !!token && !!user,
  });
}, [user, token]);
```

### Token Expiry Check

The `getToken()` function checks expiry before returning the token:

```ts
const getToken = () => {
  if (token && isTokenExpired(token)) {
    logout();
    return null;
  }
  return token;
};
```

The JWT payload is decoded client-side (base64, no verification needed) to check the `exp` claim against the current time.

## Shell: AuthContext

Components inside the shell can use the `useAuth()` hook:

```ts
import { useAuth } from '../auth/AuthContext';

function ProfileMenu() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) return <LoginLink />;
  return <span>{user.email} <button onClick={logout}>Logout</button></span>;
}
```

The `AuthContext` interface:

```ts
type AuthContext = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  getToken: () => string | null;
};
```

## Remote MFEs: Consuming Auth

Remote MFEs do **not** have access to the shell's React context. They receive auth state via Custom Events:

```tsx
import { useEffect, useState } from 'react';
import { on } from '@mfe/shared-events';
import type { AuthState } from '@mfe/shared-contracts';

function useRemoteAuth(): AuthState | null {
  const [auth, setAuth] = useState<AuthState | null>(null);

  useEffect(() => {
    return on('auth:changed', (event) => {
      setAuth(event.detail);
    });
  }, []);

  return auth;
}

// Usage in a remote component
function SettingsPage() {
  const auth = useRemoteAuth();

  // Use auth.token for API calls
  fetch('/api/settings', {
    headers: { Authorization: `Bearer ${auth?.token}` },
  });
}
```

## API: JWT Middleware

The backend validates JWT tokens in `apps/api/src/middleware/auth.ts`:

```ts
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing authorization header' });
  }

  const token = authHeader.slice(7);
  const payload = jwt.verify(token, config.jwt.secret);

  req.userId = payload.sub;
  req.userEmail = payload.email;
  req.userRoles = payload.roles;
  next();
}
```

### Role-Based Access Control

The `requireRole()` middleware can protect routes by role:

```ts
import { authMiddleware, requireRole } from '../middleware/auth';

router.get('/admin/users', authMiddleware, requireRole('admin'), getUsers);
```

Returns `403 Forbidden` if the user lacks the required role.

## Security Considerations

| Concern | Implementation |
|---|---|
| **Token storage** | `localStorage`. Acceptable for SPAs; use `httpOnly` cookies if XSS is a high risk. |
| **Token expiry** | 24 hours by default (`JWT_EXPIRES_IN` env var). Client checks expiry before use. |
| **Secret rotation** | Change `JWT_SECRET` in production. All existing tokens become invalid. |
| **CORS** | API only accepts requests from origins listed in `ALLOWED_ORIGINS`. |
| **Password hashing** | bcrypt with 12 salt rounds. |
| **No refresh tokens** | Current implementation is simple -- on expiry the user must re-login. Add refresh tokens for longer sessions if needed. |

## Token Lifecycle Diagram

```
1. User enters email + password on /login
2. Shell calls POST /api/auth/login
3. API verifies credentials against MySQL (bcrypt compare)
4. API signs JWT with { sub, email, roles } and returns it
5. Shell stores token in localStorage
6. Shell sets user + token in React state
7. Shell emits 'auth:changed' Custom Event
8. Remote MFEs receive auth state via event listener
9. Each MFE includes Bearer token in API requests
10. API middleware verifies JWT signature + expiry on each request
11. On logout: Shell clears localStorage, emits 'auth:logout'
```

## Extending Auth

### Adding refresh tokens

1. API issues a short-lived access token (15 min) + a long-lived refresh token (7 days).
2. Store the refresh token in an `httpOnly` cookie.
3. Shell intercepts 401 responses, calls `POST /api/auth/refresh`, and retries the original request.

### Adding OAuth / SSO

1. Add an OAuth callback route in the API.
2. Shell redirects to the OAuth provider, receives a code, exchanges it for a JWT.
3. The rest of the flow (token storage, event broadcasting) stays the same.
