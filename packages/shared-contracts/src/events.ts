import type { AuthState } from './auth';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface Notification {
  id: string;
  message: string;
  type: NotificationType;
  duration?: number;
  source?: string;
}

export interface EventMap {
  // Auth
  'auth:changed': AuthState;
  'auth:logout': undefined;

  // Notifications
  'notification:show': { message: string; type: NotificationType; duration?: number; source?: string };
  'notification:dismiss': { id: string };
  'notification:clear': undefined;

  // Navigation
  'navigation:request': { path: string; replace?: boolean };

  // Theme & Locale
  'theme:changed': { theme: 'light' | 'dark' };
  'locale:changed': { locale: string };

  // Global loading
  'loading:start': { key: string; message?: string };
  'loading:stop': { key: string };

  // Cross-MFE request/response
  'request:send': { requestId: string; channel: string; payload?: unknown; source: string };
  'request:reply': { requestId: string; payload?: unknown; error?: string };

  // Shared state
  'state:changed': { key: string; value: unknown; source: string };
  'state:request': { key: string };
}

export type EventName = keyof EventMap;
