import React, { useState } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  fullWidth?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  fullWidth = false,
  style,
  id,
  onFocus,
  onBlur,
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  const container: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    width: fullWidth ? '100%' : 'auto',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.8125rem',
    fontWeight: 600,
    color: error ? 'var(--mfe-color-error)' : 'var(--mfe-color-text-secondary)',
    letterSpacing: '0.01em',
  };

  const inputStyle: React.CSSProperties = {
    padding: '10px 14px',
    fontSize: '0.9375rem',
    borderRadius: '10px',
    border: `1.5px solid ${error ? 'var(--mfe-color-error)' : focused ? 'var(--mfe-color-primary)' : 'var(--mfe-color-border)'}`,
    backgroundColor: 'var(--mfe-color-surface)',
    color: 'var(--mfe-color-text-primary)',
    outline: 'none',
    transition: 'border-color 200ms ease, box-shadow 200ms ease',
    width: '100%',
    boxSizing: 'border-box' as const,
    boxShadow: focused ? '0 0 0 3px rgba(99,102,241,0.15)' : 'none',
    ...style,
  };

  const hintStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    color: 'var(--mfe-color-text-disabled)',
  };

  const errorStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    color: 'var(--mfe-color-error)',
    fontWeight: 500,
  };

  return (
    <div style={container}>
      {label && <label htmlFor={inputId} style={labelStyle}>{label}</label>}
      <input
        id={inputId}
        style={inputStyle}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        {...props}
      />
      {error && <span style={errorStyle}>{error}</span>}
      {hint && !error && <span style={hintStyle}>{hint}</span>}
    </div>
  );
};
