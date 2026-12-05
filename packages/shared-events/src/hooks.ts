import { useState, useEffect, useCallback, useRef } from 'react';
import type { EventMap } from '@mfe/shared-contracts';
import { emit, on } from './eventBus';
import { getSharedState, setSharedState, subscribeSharedState } from './sharedState';

/**
 * useEvent — subscribe to a typed Custom Event and auto-cleanup on unmount.
 *
 * @example
 * useEvent('auth:changed', (detail) => setAuth(detail));
 */
export function useEvent<K extends keyof EventMap>(
  eventName: K,
  handler: (detail: EventMap[K]) => void,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    return on(eventName, (event) => {
      handlerRef.current(event.detail);
    });
  }, [eventName]);
}

/**
 * useSharedState — read and write shared state with React re-renders.
 * Late-subscriber safe: immediately gets the current value.
 *
 * @example
 * const [user, setUser] = useSharedState<User>('currentUser');
 */
export function useSharedState<T>(
  key: string,
  initialValue?: T,
): [T | undefined, (value: T, source?: string) => void] {
  const [value, setValue] = useState<T | undefined>(
    () => getSharedState<T>(key) ?? initialValue,
  );

  useEffect(() => {
    return subscribeSharedState<T>(key, (newValue) => {
      setValue(newValue);
    });
  }, [key]);

  const setter = useCallback(
    (newValue: T, source = 'react') => {
      setSharedState(key, newValue, source);
    },
    [key],
  );

  return [value, setter];
}

/**
 * useNotification — emit notification events with convenience methods.
 *
 * @example
 * const notify = useNotification();
 * notify.success('Settings saved!');
 * notify.error('Failed to load data');
 */
export function useNotification(source?: string) {
  const show = useCallback(
    (message: string, type: 'success' | 'error' | 'info' | 'warning', duration?: number) => {
      emit('notification:show', { message, type, duration, source });
    },
    [source],
  );

  return {
    show,
    success: (message: string, duration?: number) => show(message, 'success', duration),
    error: (message: string, duration?: number) => show(message, 'error', duration),
    info: (message: string, duration?: number) => show(message, 'info', duration),
    warning: (message: string, duration?: number) => show(message, 'warning', duration),
    clear: () => emit('notification:clear', undefined),
    dismiss: (id: string) => emit('notification:dismiss', { id }),
  };
}

/**
 * useGlobalLoading — manage global loading state.
 * Each caller registers a unique key; the shell shows a loading bar
 * while any key is active.
 *
 * @example
 * const loading = useGlobalLoading('dashboard-stats');
 * loading.start('Loading statistics...');
 * // ...after fetch completes...
 * loading.stop();
 */
export function useGlobalLoading(key: string) {
  const start = useCallback(
    (message?: string) => emit('loading:start', { key, message }),
    [key],
  );

  const stop = useCallback(() => emit('loading:stop', { key }), [key]);

  // Auto-cleanup on unmount
  useEffect(() => {
    return () => {
      emit('loading:stop', { key });
    };
  }, [key]);

  return { start, stop };
}

/**
 * useNavigationRequest — navigate via the shell's router from any remote.
 *
 * @example
 * const navigate = useNavigationRequest();
 * navigate('/settings');
 */
export function useNavigationRequest() {
  return useCallback((path: string, replace?: boolean) => {
    emit('navigation:request', { path, replace });
  }, []);
}
