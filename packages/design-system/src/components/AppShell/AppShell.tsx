import React from 'react';
import { Navbar, type NavbarProps } from '../Navbar';

export interface AppShellProps extends NavbarProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children, ...navbarProps }) => {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--mfe-color-background)',
        color: 'var(--mfe-color-text-primary)',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      <Navbar {...navbarProps} />
      <main
        style={{
          flex: 1,
          padding: '32px',
          maxWidth: '1200px',
          width: '100%',
          margin: '0 auto',
        }}
      >
        {children}
      </main>
    </div>
  );
};
