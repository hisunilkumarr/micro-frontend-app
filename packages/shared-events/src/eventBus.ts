import type { EventMap } from '@mfe/shared-contracts';

type Handler<T> = (event: CustomEvent<T>) => void;

export function emit<K extends keyof EventMap>(
  eventName: K,
  detail: EventMap[K],
): void {
  window.dispatchEvent(new CustomEvent(eventName, { detail }));
}

export function on<K extends keyof EventMap>(
  eventName: K,
  handler: Handler<EventMap[K]>,
): () => void {
  const listener = handler as EventListener;
  window.addEventListener(eventName, listener);
  return () => window.removeEventListener(eventName, listener);
}

export function off<K extends keyof EventMap>(
  eventName: K,
  handler: Handler<EventMap[K]>,
): void {
  window.removeEventListener(eventName, handler as EventListener);
}

export function once<K extends keyof EventMap>(
  eventName: K,
  handler: Handler<EventMap[K]>,
): void {
  const listener = ((event: CustomEvent<EventMap[K]>) => {
    handler(event);
    window.removeEventListener(eventName, listener as EventListener);
  }) as EventListener;
  window.addEventListener(eventName, listener);
}
