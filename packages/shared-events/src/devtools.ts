/**
 * Redux DevTools Integration — connects the MFE shared state store and
 * event bus to the Redux DevTools browser extension.
 *
 * Install the extension: https://github.com/reduxjs/redux-devtools
 *
 * What you get:
 * - All shared state changes appear as actions in the DevTools timeline
 * - All custom events (auth, navigation, theme, etc.) appear as dispatched actions
 * - Request/response flows are logged with correlation
 * - Time-travel debugging through state history
 * - State diff viewer for each change
 * - Export/import state snapshots
 *
 * Usage:
 *   import { connectDevTools } from '@mfe/shared-events';
 *   const disconnect = connectDevTools();  // call in shell bootstrap (dev only)
 */

import { getSharedStateSnapshot } from './sharedState';

interface DevToolsInstance {
  send: (action: { type: string; payload?: unknown }, state: Record<string, unknown>) => void;
  init: (state: Record<string, unknown>) => void;
  subscribe: (listener: (message: { type: string; state?: string }) => void) => (() => void);
}

/** All event names to intercept */
const TRACED_EVENTS = [
  'auth:changed', 'auth:logout',
  'notification:show', 'notification:dismiss', 'notification:clear',
  'navigation:request',
  'theme:changed', 'locale:changed',
  'loading:start', 'loading:stop',
  'state:changed',
  'request:send', 'request:reply',
];

/**
 * Connect the MFE event bus and shared state store to Redux DevTools.
 * Returns a disconnect function. No-op if the extension is not installed.
 */
export function connectDevTools(instanceName = 'MFE Shared State'): () => void {
  const devToolsExtension = (window as any).__REDUX_DEVTOOLS_EXTENSION__;
  if (!devToolsExtension) {
    return () => {};
  }

  const devtools: DevToolsInstance = devToolsExtension.connect({
    name: instanceName,
    features: {
      jump: true,
      skip: true,
      dispatch: true,
      persist: true,
    },
  });

  // Initialize with current shared state
  devtools.init(getSharedStateSnapshot());

  const cleanupFns: (() => void)[] = [];

  // Track pending requests for duration calculation
  const pendingRequests = new Map<string, { channel: string; timestamp: number }>();

  TRACED_EVENTS.forEach((name) => {
    const handler = ((evt: Event) => {
      const detail = (evt as CustomEvent).detail;
      const state = getSharedStateSnapshot();

      if (name === 'request:send') {
        const d = detail as { requestId: string; channel: string; payload?: unknown; source?: string };
        pendingRequests.set(d.requestId, { channel: d.channel, timestamp: Date.now() });
        devtools.send(
          { type: `REQ/${d.channel}`, payload: { requestId: d.requestId, payload: d.payload, source: d.source } },
          state,
        );
        return;
      }

      if (name === 'request:reply') {
        const d = detail as { requestId: string; payload?: unknown; error?: string };
        const pending = pendingRequests.get(d.requestId);
        const duration = pending ? Date.now() - pending.timestamp : undefined;
        const channel = pending?.channel || '?';
        pendingRequests.delete(d.requestId);

        const type = d.error ? `RES_ERR/${channel}` : `RES/${channel}`;
        devtools.send(
          { type, payload: { requestId: d.requestId, response: d.payload, error: d.error, duration } },
          state,
        );
        return;
      }

      if (name === 'state:changed') {
        const d = detail as { key: string; value: unknown; source: string };
        devtools.send(
          { type: `STATE/${d.key}`, payload: { value: d.value, source: d.source } },
          state,
        );
        return;
      }

      // All other events
      devtools.send({ type: `EVENT/${name}`, payload: detail }, state);
    }) as EventListener;

    window.addEventListener(name, handler);
    cleanupFns.push(() => window.removeEventListener(name, handler));
  });

  // Support time-travel: when user jumps to a state in DevTools,
  // restore shared state accordingly
  const unsubscribe = devtools.subscribe((message) => {
    if (message.type === 'DISPATCH' && message.state) {
      try {
        const newState = JSON.parse(message.state) as Record<string, unknown>;
        const store = (window as any).__MFE_SHARED_STATE__;
        if (store) {
          store._state = newState;
          // Notify subscribers of each changed key
          Object.keys(newState).forEach((key) => {
            const listeners = store._listeners[key];
            if (listeners) {
              listeners.forEach((fn: (v: unknown, p: unknown) => void) => fn(newState[key], undefined));
            }
          });
        }
      } catch {
        // ignore parse errors from devtools
      }
    }
  });
  cleanupFns.push(unsubscribe);

  console.log(
    '%c[MFE DevTools] Connected to Redux DevTools — open the extension to inspect state and events',
    'color:#8b5cf6;font-weight:bold',
  );

  return () => {
    cleanupFns.forEach((fn) => fn());
    devToolsExtension.disconnect();
  };
}
