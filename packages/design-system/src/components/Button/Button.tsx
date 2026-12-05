import React, { useState, useRef, useCallback } from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  loading?: boolean;
}

const Spinner: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ animation: 'mfe-spin 0.7s linear infinite' }}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
    <path d="M12 2a10 10 0 019.95 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  loading = false,
  style,
  children,
  disabled,
  onClick,
  ...props
}) => {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;
    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      const id = Date.now();
      setRipples(prev => [...prev, { x: e.clientX - rect.left, y: e.clientY - rect.top, id }]);
      setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600);
    }
    onClick?.(e);
  }, [disabled, loading, onClick]);

  const sizes: Record<string, React.CSSProperties & { spinnerSize: number }> = {
    sm: { padding: '7px 16px', fontSize: '0.8125rem', gap: '6px', spinnerSize: 14 },
    md: { padding: '10px 22px', fontSize: '0.875rem', gap: '8px', spinnerSize: 16 },
    lg: { padding: '14px 30px', fontSize: '1rem', gap: '10px', spinnerSize: 18 },
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: {
      background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #4338ca 100%)',
      color: '#fff',
      border: 'none',
      boxShadow: '0 2px 8px rgba(99,102,241,0.35), 0 1px 2px rgba(0,0,0,0.1)',
    },
    secondary: {
      backgroundColor: 'var(--mfe-color-surface)',
      color: 'var(--mfe-color-text-primary)',
      border: '1px solid var(--mfe-color-border)',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    },
    outline: {
      backgroundColor: 'transparent',
      color: '#6366f1',
      border: '2px solid #6366f1',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--mfe-color-text-secondary)',
      border: '1px solid transparent',
    },
    danger: {
      background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      color: '#fff',
      border: 'none',
      boxShadow: '0 2px 8px rgba(239,68,68,0.35)',
    },
  };

  const { spinnerSize, ...sizeStyles } = sizes[size];

  const base: React.CSSProperties = {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '12px',
    fontWeight: 600,
    letterSpacing: '0.01em',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'all 250ms cubic-bezier(0.4,0,0.2,1)',
    transform: 'translateY(0)',
    width: fullWidth ? '100%' : 'auto',
    lineHeight: 1.5,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    userSelect: 'none',
    overflow: 'hidden',
    ...variants[variant],
    ...sizeStyles,
    ...style,
  };

  return (
    <button
      ref={btnRef}
      style={base}
      disabled={disabled || loading}
      onClick={handleClick}
      onMouseDown={e => { if (!disabled && !loading) (e.currentTarget.style.transform = 'translateY(1px) scale(0.98)'); }}
      onMouseUp={e => (e.currentTarget.style.transform = 'translateY(0) scale(1)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0) scale(1)')}
      {...props}
    >
      {ripples.map(r => (
        <span
          key={r.id}
          style={{
            position: 'absolute',
            left: r.x,
            top: r.y,
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.4)',
            transform: 'translate(-50%,-50%) scale(0)',
            animation: 'mfe-ripple 0.6s ease-out forwards',
            pointerEvents: 'none',
          }}
        />
      ))}
      {loading && <Spinner size={spinnerSize} />}
      {icon && !loading && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
      <span style={{ opacity: loading ? 0.7 : 1, transition: 'opacity 200ms' }}>{children}</span>
      <style>{`@keyframes mfe-ripple { to { transform: translate(-50%,-50%) scale(80); opacity: 0; } }`}</style>
    </button>
  );
};
