/**
 * Shared State Store — a lightweight reactive key-value store for cross-MFE state.
 *
 * Key features:
 * - Late-subscriber safe: new subscribers immediately get the current value
 * - Framework-agnostic: works with or without React
 * - Singleton: all MFEs share the same store via window.__MFE_SHARED_STATE__
 * - Change notifications via Custom Events (so non-subscribing MFEs can still listen)
 */

type Listener<T = unknown> = (value: T, prevValue: T | undefined) => void;

interface SharedStateStore {
  _state: Record<string, unknown>;
  _listeners: Record<string, Set<Listener>>;
}

const STORE_KEY = '__MFE_SHARED_STATE__';

function getStore(): SharedStateStore {
  if (!(window as any)[STORE_KEY]) {
    (window as any)[STORE_KEY] = { _state: {}, _listeners: {} };
  }
  return (window as any)[STORE_KEY];
}

/**
 * Get the current value for a shared state key.
 */
export function getSharedState<T = unknown>(key: string): T | undefined {
  return getStore()._state[key] as T | undefined;
}

/**
 * Set a shared state value. Notifies all subscribers and emits a 'state:changed' event.
 */
export function setSharedState<T = unknown>(key: string, value: T, source = 'unknown'): void {
  const store = getStore();
  const prev = store._state[key];
  if (prev === value) return;

  store._state[key] = value;

  // Notify direct subscribers
  const listeners = store._listeners[key];
  if (listeners) {
    listeners.forEach((listener) => listener(value, prev));
  }

  // Emit Custom Event for any other listeners
  window.dispatchEvent(
    new CustomEvent('state:changed', { detail: { key, value, source } }),
  );
}

/**
 * Subscribe to changes on a shared state key.
 * The listener is called immediately with the current value (if it exists),
 * so late subscribers don't miss state.
 *
 * Returns an unsubscribe function.
 */
export function subscribeSharedState<T = unknown>(
  key: string,
  listener: Listener<T>,
): () => void {
  const store = getStore();
  if (!store._listeners[key]) {
    store._listeners[key] = new Set();
  }

  const wrappedListener = listener as Listener;
  store._listeners[key].add(wrappedListener);

  // Immediately notify with current value (late-subscriber safe)
  const current = store._state[key];
  if (current !== undefined) {
    listener(current as T, undefined);
  }

  return () => {
    store._listeners[key]?.delete(wrappedListener);
  };
}

/**
 * Delete a shared state key and notify subscribers with undefined.
 */
export function deleteSharedState(key: string, source = 'unknown'): void {
  const store = getStore();
  const prev = store._state[key];
  if (prev === undefined) return;

  delete store._state[key];

  const listeners = store._listeners[key];
  if (listeners) {
    listeners.forEach((listener) => listener(undefined, prev));
  }

  window.dispatchEvent(
    new CustomEvent('state:changed', { detail: { key, value: undefined, source } }),
  );
}

/**
 * Get a snapshot of all shared state (for debugging).
 */
export function getSharedStateSnapshot(): Record<string, unknown> {
  return { ...getStore()._state };
}
