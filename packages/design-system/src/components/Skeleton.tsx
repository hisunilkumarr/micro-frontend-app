import React from 'react';

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string;
  style?: React.CSSProperties;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '20px',
  borderRadius = '8px',
  style,
}) => (
  <div
    style={{
      width,
      height,
      borderRadius,
      background: 'linear-gradient(90deg, var(--mfe-color-border) 25%, var(--mfe-color-surface) 50%, var(--mfe-color-border) 75%)',
      backgroundSize: '200% 100%',
      animation: 'mfe-shimmer 1.5s ease-in-out infinite',
      ...style,
    }}
  />
);

export interface SkeletonCardProps {
  lines?: number;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ lines = 3 }) => (
  <div style={{
    backgroundColor: 'var(--mfe-color-surface)',
    border: '1px solid var(--mfe-color-border)',
    borderRadius: '16px',
    padding: '24px',
    animation: 'mfe-pulse 2s ease-in-out infinite',
  }}>
    <Skeleton width="40%" height="14px" style={{ marginBottom: '16px' }} />
    <Skeleton width="60%" height="32px" style={{ marginBottom: '12px' }} />
    {Array.from({ length: lines - 1 }).map((_, i) => (
      <Skeleton key={i} width={`${80 - i * 15}%`} height="12px" style={{ marginBottom: '8px' }} />
    ))}
  </div>
);
