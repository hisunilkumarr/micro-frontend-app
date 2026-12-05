import React, { useState, useEffect } from 'react';

export interface GlobalLoadingBarProps {
  color?: string;
}

export const GlobalLoadingBar: React.FC<GlobalLoadingBarProps> = ({
  color = '#6366f1',
}) => {
  const [activeKeys, setActiveKeys] = useState<Map<string, string | undefined>>(new Map());

  useEffect(() => {
    const handleStart = ((e: CustomEvent<{ key: string; message?: string }>) => {
      setActiveKeys((prev) => {
        const next = new Map(prev);
        next.set(e.detail.key, e.detail.message);
        return next;
      });
    }) as EventListener;

    const handleStop = ((e: CustomEvent<{ key: string }>) => {
      setActiveKeys((prev) => {
        const next = new Map(prev);
        next.delete(e.detail.key);
        return next;
      });
    }) as EventListener;

    window.addEventListener('loading:start', handleStart);
    window.addEventListener('loading:stop', handleStop);

    return () => {
      window.removeEventListener('loading:start', handleStart);
      window.removeEventListener('loading:stop', handleStop);
    };
  }, []);

  if (activeKeys.size === 0) return null;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 10000, height: '3px', overflow: 'hidden' }}>
      <div
        style={{
          height: '100%',
          background: `linear-gradient(90deg, transparent, ${color}, ${color}, transparent)`,
          borderRadius: '0 2px 2px 0',
          animation: 'mfe-loading-slide 1.2s cubic-bezier(0.4,0,0.2,1) infinite',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '100%',
          background: `linear-gradient(90deg, transparent 0%, ${color}44 50%, transparent 100%)`,
          animation: 'mfe-loading-glow 2s ease-in-out infinite',
        }}
      />
      <style>{`
        @keyframes mfe-loading-slide {
          0% { transform: translateX(-100%); width: 40%; }
          50% { width: 60%; }
          100% { transform: translateX(300%); width: 40%; }
        }
        @keyframes mfe-loading-glow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  );
};
