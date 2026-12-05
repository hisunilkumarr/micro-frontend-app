import React, { useState, useEffect, useCallback, useRef } from 'react';

export interface NotificationItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

export interface NotificationCenterProps {
  maxVisible?: number;
}

let idCounter = 0;

const typeConfig: Record<string, { color: string; icon: string }> = {
  success: { color: '#059669', icon: '\u2713' },
  error: { color: '#dc2626', icon: '\u2717' },
  info: { color: '#6366f1', icon: 'i' },
  warning: { color: '#d97706', icon: '!' },
};

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ maxVisible = 5 }) => {
  const [notifications, setNotifications] = useState<(NotificationItem & { exiting?: boolean })[]>([]);
  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const dismiss = useCallback((id: string) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    // Animate out first
    setNotifications((prev) => prev.map(n => n.id === id ? { ...n, exiting: true } : n));
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 300);
  }, []);

  const addNotification = useCallback(
    (detail: { message: string; type: 'success' | 'error' | 'info' | 'warning'; duration?: number }) => {
      const id = `notif_${++idCounter}_${Date.now()}`;
      const duration = detail.duration ?? 4000;

      setNotifications((prev) => {
        const next = [...prev, { id, message: detail.message, type: detail.type, duration }];
        return next.slice(-maxVisible);
      });

      if (duration > 0) {
        timersRef.current[id] = setTimeout(() => dismiss(id), duration);
      }
    },
    [maxVisible, dismiss],
  );

  useEffect(() => {
    const handleShow = ((e: CustomEvent) => addNotification(e.detail)) as EventListener;
    const handleDismiss = ((e: CustomEvent) => dismiss(e.detail.id)) as EventListener;
    const handleClear = () => {
      Object.values(timersRef.current).forEach(clearTimeout);
      timersRef.current = {};
      setNotifications([]);
    };

    window.addEventListener('notification:show', handleShow);
    window.addEventListener('notification:dismiss', handleDismiss);
    window.addEventListener('notification:clear', handleClear);

    return () => {
      window.removeEventListener('notification:show', handleShow);
      window.removeEventListener('notification:dismiss', handleDismiss);
      window.removeEventListener('notification:clear', handleClear);
      Object.values(timersRef.current).forEach(clearTimeout);
    };
  }, [addNotification, dismiss]);

  if (notifications.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      maxWidth: '400px',
      width: '100%',
      pointerEvents: 'none',
    }}>
      {notifications.map((notif) => {
        const cfg = typeConfig[notif.type] || typeConfig.info;
        return (
          <div
            key={notif.id}
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '16px 18px',
              borderRadius: '14px',
              backgroundColor: 'var(--mfe-color-surface)',
              border: '1px solid var(--mfe-color-border)',
              boxShadow: '0 20px 40px -12px rgba(0,0,0,0.2), 0 8px 20px -8px rgba(0,0,0,0.1)',
              backdropFilter: 'blur(16px)',
              animation: notif.exiting
                ? 'mfe-notif-exit 0.3s cubic-bezier(0.4,0,1,1) forwards'
                : 'mfe-notif-enter 0.4s cubic-bezier(0.16,1,0.3,1)',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {/* Progress bar */}
            {notif.duration && notif.duration > 0 && !notif.exiting && (
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                height: '3px',
                background: cfg.color,
                borderRadius: '0 0 14px 14px',
                animation: `mfe-progress ${notif.duration}ms linear forwards`,
                opacity: 0.5,
              }} />
            )}
            <span style={{
              flexShrink: 0,
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: `${cfg.color}18`,
              color: cfg.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 800,
            }}>
              {cfg.icon}
            </span>
            <span style={{
              flex: 1,
              fontSize: '0.8125rem',
              lineHeight: 1.5,
              color: 'var(--mfe-color-text-primary)',
              fontWeight: 500,
            }}>
              {notif.message}
            </span>
            <button
              onClick={() => dismiss(notif.id)}
              style={{
                flexShrink: 0,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1.125rem',
                lineHeight: 1,
                color: 'var(--mfe-color-text-disabled)',
                padding: '2px 4px',
                borderRadius: '6px',
                transition: 'all 150ms',
              }}
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        );
      })}
      <style>{`
        @keyframes mfe-notif-enter {
          from { opacity: 0; transform: translateX(100%) scale(0.9); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes mfe-notif-exit {
          from { opacity: 1; transform: translateX(0) scale(1); }
          to { opacity: 0; transform: translateX(100%) scale(0.9); }
        }
        @keyframes mfe-progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};
