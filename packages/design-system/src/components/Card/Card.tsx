import React, { useState } from 'react';

export interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  hoverable?: boolean;
  padding?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  delay?: number;
}

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  children,
  style,
  hoverable = false,
  padding = 'md',
  animate = true,
  delay = 0,
}) => {
  const [hovered, setHovered] = useState(false);
  const paddings = { sm: '16px', md: '24px', lg: '32px' };

  const cardStyle: React.CSSProperties = {
    backgroundColor: 'var(--mfe-color-surface)',
    border: '1px solid var(--mfe-color-border)',
    borderRadius: '16px',
    padding: paddings[padding],
    boxShadow: hovered && hoverable
      ? '0 20px 40px -12px rgba(0,0,0,0.15), 0 8px 16px -8px rgba(0,0,0,0.1)'
      : '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.03)',
    transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
    transform: hovered && hoverable ? 'translateY(-4px)' : 'translateY(0)',
    cursor: hoverable ? 'pointer' : undefined,
    animation: animate ? `mfe-slide-up 0.5s cubic-bezier(0.16,1,0.3,1) ${delay}ms both` : undefined,
    ...style,
  };

  return (
    <div
      style={cardStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {title && (
        <h3 style={{
          fontSize: '1.0625rem',
          fontWeight: 700,
          color: 'var(--mfe-color-text-primary)',
          marginBottom: subtitle ? '4px' : '16px',
          marginTop: 0,
          letterSpacing: '-0.01em',
          lineHeight: 1.4,
        }}>
          {title}
        </h3>
      )}
      {subtitle && (
        <p style={{
          fontSize: '0.8125rem',
          color: 'var(--mfe-color-text-disabled)',
          marginTop: 0,
          marginBottom: '16px',
          lineHeight: 1.5,
        }}>
          {subtitle}
        </p>
      )}
      {children}
    </div>
  );
};
