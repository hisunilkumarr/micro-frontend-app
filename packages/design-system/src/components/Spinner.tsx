import React from 'react';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  label?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  color = 'var(--mfe-color-primary)',
  label,
}) => {
  const sizes = { sm: 20, md: 36, lg: 52 };
  const s = sizes[size];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', animation: 'mfe-fade-in 0.3s ease' }}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={{ animation: 'mfe-spin 0.8s linear infinite' }}>
        <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="3" opacity="0.15" />
        <path d="M12 2a10 10 0 019.95 9" stroke={color} strokeWidth="3" strokeLinecap="round" />
      </svg>
      {label && (
        <span style={{ fontSize: '0.8125rem', color: 'var(--mfe-color-text-secondary)', fontWeight: 500 }}>
          {label}
        </span>
      )}
    </div>
  );
};
