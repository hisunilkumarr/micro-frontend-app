/**
 * Request/Response Bus — allows MFEs to send requests and receive responses
 * from other MFEs or the shell.
 *
 * Example: Dashboard asks shell "is user authenticated?" and gets a yes/no back.
 *
 * Usage:
 *   // Shell registers a handler
 *   handleRequest('auth:check', () => ({ isAuthenticated: true }));
 *
 *   // Remote sends a request and awaits a response
 *   const result = await sendRequest('auth:check');
 */

type RequestHandler = (payload: unknown) => unknown | Promise<unknown>;

interface RequestBusStore {
  _handlers: Record<string, RequestHandler>;
}

const BUS_KEY = '__MFE_REQUEST_BUS__';

function getBus(): RequestBusStore {
  if (!(window as any)[BUS_KEY]) {
    (window as any)[BUS_KEY] = { _handlers: {} };
  }
  return (window as any)[BUS_KEY];
}

let requestCounter = 0;

/**
 * Send a request to a named channel and wait for a response.
 * Times out after `timeout` ms (default 5000).
 */
export function sendRequest<TResponse = unknown, TPayload = unknown>(
  channel: string,
  payload?: TPayload,
  timeout = 5000,
): Promise<TResponse> {
  const requestId = `req_${++requestCounter}_${Date.now()}`;

  return new Promise<TResponse>((resolve, reject) => {
    const timer = setTimeout(() => {
      window.removeEventListener('request:reply', listener);
      reject(new Error(`Request to "${channel}" timed out after ${timeout}ms`));
    }, timeout);

    const listener = ((event: CustomEvent<{ requestId: string; payload?: unknown; error?: string }>) => {
      if (event.detail.requestId !== requestId) return;
      window.removeEventListener('request:reply', listener);
      clearTimeout(timer);

      if (event.detail.error) {
        reject(new Error(event.detail.error));
      } else {
        resolve(event.detail.payload as TResponse);
      }
    }) as EventListener;

    window.addEventListener('request:reply', listener);

    // Dispatch the request
    window.dispatchEvent(
      new CustomEvent('request:send', {
        detail: { requestId, channel, payload, source: 'mfe' },
      }),
    );
  });
}

/**
 * Register a handler for a named channel.
 * When a request comes in on this channel, the handler is called and the
 * return value is sent back as the response.
 *
 * Returns an unregister function.
 */
export function handleRequest(
  channel: string,
  handler: RequestHandler,
): () => void {
  const bus = getBus();
  bus._handlers[channel] = handler;

  const listener = ((evt: Event) => {
    const event = evt as CustomEvent<{ requestId: string; channel: string; payload?: unknown }>;
    if (event.detail.channel !== channel) return;

    (async () => {
      try {
        const result = await handler(event.detail.payload);
        window.dispatchEvent(
          new CustomEvent('request:reply', {
            detail: { requestId: event.detail.requestId, payload: result },
          }),
        );
      } catch (err) {
        window.dispatchEvent(
          new CustomEvent('request:reply', {
            detail: {
              requestId: event.detail.requestId,
              error: err instanceof Error ? err.message : String(err),
            },
          }),
        );
      }
    })();
  }) as EventListener;

  window.addEventListener('request:send', listener);

  return () => {
    delete bus._handlers[channel];
    window.removeEventListener('request:send', listener);
  };
}
