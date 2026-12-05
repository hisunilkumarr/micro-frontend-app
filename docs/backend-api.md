# Backend API

## Overview

The backend is a **Node.js + Express** REST API located in `apps/api/`. It uses **MySQL** for persistence and **JWT** for stateless authentication.

```
apps/api/
├── src/
│   ├── index.ts                 # Server entry point
│   ├── config/
│   │   ├── env.ts               # Environment variable loader
│   │   └── database.ts          # MySQL connection pool + table init
│   ├── middleware/
│   │   ├── auth.ts              # JWT verification + role-based access
│   │   ├── cors.ts              # CORS configuration
│   │   └── errorHandler.ts      # Centralized error handling
│   ├── routes/
│   │   ├── index.ts             # Route aggregator
│   │   ├── auth.routes.ts       # /api/auth/*
│   │   ├── dashboard.routes.ts  # /api/dashboard/*
│   │   └── settings.routes.ts   # /api/settings/*
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── dashboard.controller.ts
│   │   └── settings.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── dashboard.service.ts
│   │   └── settings.service.ts
│   └── scripts/
│       └── seed.ts              # Database seeding script
├── .env.example
├── package.json
└── tsconfig.json
```

## Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
PORT=4000
NODE_ENV=development

# MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=mfe_app

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:3002
```

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4000` | Server listen port |
| `NODE_ENV` | `development` | Environment mode |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | `password` | MySQL password |
| `DB_NAME` | `mfe_app` | MySQL database name |
| `JWT_SECRET` | `dev-secret-change-me` | HMAC signing secret for JWT |
| `JWT_EXPIRES_IN` | `24h` | Token lifetime (e.g. `1h`, `7d`) |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | Comma-separated CORS origins |

## Database

### Connection

The API uses `mysql2/promise` with a connection pool (max 10 connections). The pool is created lazily on first use.

### Schema

Tables are auto-created on startup via `initDatabase()`:

#### `users`

| Column | Type | Constraints |
|---|---|---|
| `id` | `VARCHAR(36)` | PRIMARY KEY (UUID) |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL |
| `name` | `VARCHAR(255)` | NOT NULL |
| `password_hash` | `VARCHAR(255)` | NOT NULL (bcrypt, 12 rounds) |
| `roles` | `JSON` | NOT NULL, DEFAULT `'["user"]'` |
| `created_at` | `TIMESTAMP` | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | `TIMESTAMP` | AUTO-UPDATE on change |

#### `user_settings`

| Column | Type | Constraints |
|---|---|---|
| `user_id` | `VARCHAR(36)` | PRIMARY KEY, FOREIGN KEY → users(id) ON DELETE CASCADE |
| `theme` | `VARCHAR(10)` | NOT NULL, DEFAULT `'light'` |
| `notifications` | `BOOLEAN` | NOT NULL, DEFAULT `true` |
| `language` | `VARCHAR(10)` | NOT NULL, DEFAULT `'en'` |
| `updated_at` | `TIMESTAMP` | AUTO-UPDATE on change |

### Seeding

```bash
pnpm --filter @mfe/api db:seed
```

Creates a demo user:

- **Email:** admin@example.com
- **Password:** password123
- **Roles:** `["admin", "user"]`

## API Routes

### Health Check

```
GET /health
```

**Response:** `200 OK`

```json
{ "status": "ok", "timestamp": "2024-12-01T00:00:00.000Z" }
```

### Authentication

#### Login

```
POST /api/auth/login
```

**Body:**

```json
{ "email": "admin@example.com", "password": "password123" }
```

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "admin@example.com", "name": "Admin User", "roles": ["admin", "user"] },
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 86400
  }
}
```

**Errors:**

| Status | Message |
|---|---|
| `400` | Email and password are required |
| `401` | Invalid email or password |

#### Register

```
POST /api/auth/register
```

**Body:**

```json
{ "email": "new@example.com", "password": "secret123", "name": "New User" }
```

**Response:** `201 Created`

```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "new@example.com", "name": "New User", "roles": ["user"] },
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 86400
  }
}
```

**Errors:**

| Status | Message |
|---|---|
| `400` | Email, password, and name are required |
| `400` | Password must be at least 6 characters |
| `409` | Email already registered |

### Dashboard

#### Get Stats

```
GET /api/dashboard/stats
```

No authentication required (public endpoint).

**Response:** `200 OK`

```json
{
  "success": true,
  "data": {
    "totalUsers": 5,
    "activeUsers": 3,
    "revenue": 48250,
    "recentActivity": [
      { "id": "1", "description": "New user registered", "timestamp": "2024-12-01T00:00:00.000Z", "type": "info" },
      { "id": "2", "description": "System update completed", "timestamp": "2024-11-30T23:00:00.000Z", "type": "info" }
    ]
  }
}
```

### Settings

All settings routes require authentication (`Authorization: Bearer <token>`).

#### Get Settings

```
GET /api/settings
Authorization: Bearer <token>
```

**Response:** `200 OK`

```json
{
  "success": true,
  "data": { "theme": "light", "notifications": true, "language": "en" }
}
```

#### Update Settings

```
PUT /api/settings
Authorization: Bearer <token>
Content-Type: application/json
```

**Body** (all fields optional):

```json
{ "theme": "dark", "notifications": false, "language": "es" }
```

**Response:** `200 OK`

```json
{
  "success": true,
  "data": { "theme": "dark", "notifications": false, "language": "es" }
}
```

## Middleware

### CORS

Configured in `src/middleware/cors.ts`. Only origins listed in `ALLOWED_ORIGINS` are permitted. Requests with no `Origin` header (e.g., curl, mobile apps) are allowed.

### Auth Middleware

Applied per-route (not globally). Extracts and verifies the JWT from the `Authorization` header.

On success, attaches to the request object:

- `req.userId` -- UUID from the `sub` claim
- `req.userEmail` -- from the `email` claim
- `req.userRoles` -- array from the `roles` claim

### Role Middleware

```ts
import { requireRole } from '../middleware/auth';

router.get('/admin-only', authMiddleware, requireRole('admin'), handler);
```

Returns `403` if the authenticated user lacks the specified role.

### Error Handler

Centralized error handler in `src/middleware/errorHandler.ts`. Catches errors thrown by controllers/services:

- `AppError` instances return their `statusCode` and `message`.
- Unknown errors return `500 Internal Server Error`.

To throw a known error from a service:

```ts
import { AppError } from '../middleware/errorHandler';

throw new AppError(404, 'Resource not found');
```

## Response Format

All API responses follow a consistent envelope:

**Success:**

```json
{ "success": true, "data": { ... } }
```

**Error:**

```json
{ "success": false, "message": "Human-readable error", "statusCode": 400 }
```

## Adding a New API Route

1. **Create the service** in `src/services/`:

   ```ts
   // src/services/products.service.ts
   export async function getProducts() {
     const pool = getPool();
     const [rows] = await pool.execute('SELECT * FROM products');
     return rows;
   }
   ```

2. **Create the controller** in `src/controllers/`:

   ```ts
   // src/controllers/products.controller.ts
   export async function list(req: Request, res: Response, next: NextFunction) {
     try {
       const products = await getProducts();
       res.json({ success: true, data: products });
     } catch (err) {
       next(err);
     }
   }
   ```

3. **Create the route** in `src/routes/`:

   ```ts
   // src/routes/products.routes.ts
   import { Router, type IRouter } from 'express';
   import { authMiddleware } from '../middleware/auth';
   import { list } from '../controllers/products.controller';

   const router: IRouter = Router();
   router.use(authMiddleware);
   router.get('/', list);

   export { router as productRoutes };
   ```

4. **Register the route** in `src/routes/index.ts`:

   ```ts
   import { productRoutes } from './products.routes';
   router.use('/products', productRoutes);
   ```

## Running

```bash
# Development (auto-restart on changes)
pnpm --filter @mfe/api dev

# Production build
pnpm --filter @mfe/api build

# Start production build
pnpm --filter @mfe/api start
```
