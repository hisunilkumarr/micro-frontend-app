import React from 'react';

export interface NavItem {
  path: string;
  label: string;
  icon?: React.ReactNode;
}

export interface NavbarProps {
  appName: string;
  navItems: NavItem[];
  activePath: string;
  user?: { email: string } | null;
  loginLabel?: string;
  logoutLabel?: string;
  onNavigate: (path: string) => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  appName,
  navItems,
  activePath,
  user,
  loginLabel = 'Login',
  logoutLabel = 'Logout',
  onNavigate,
  onLogout,
}) => {
  const isActive = (path: string) =>
    activePath === path || (path !== '/' && activePath.startsWith(path));

  return (
    <header
      style={{
        background: 'linear-gradient(135deg, #1e1b4b, #312e81, #4338ca)',
        color: '#fff',
        padding: '0 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: '64px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <h1
          style={{
            fontSize: '1.25rem',
            fontWeight: 800,
            margin: 0,
            cursor: 'pointer',
            letterSpacing: '-0.02em',
            background: 'linear-gradient(to right, #fff, #c7d2fe)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
          onClick={() => onNavigate('/')}
        >
          {appName}
        </h1>
        <nav style={{ display: 'flex', gap: '4px' }}>
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => { e.preventDefault(); onNavigate(item.path); }}
                style={{
                  color: active ? '#fff' : 'rgba(255,255,255,0.65)',
                  textDecoration: 'none',
                  fontWeight: active ? 600 : 500,
                  fontSize: '0.875rem',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  transition: 'all 200ms ease',
                  backgroundColor: active ? 'rgba(255,255,255,0.12)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {item.icon}
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {user ? (
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #818cf8, #6366f1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  color: '#fff',
                  border: '2px solid rgba(255,255,255,0.2)',
                }}
              >
                {user.email.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: '0.8125rem', opacity: 0.85 }}>{user.email}</span>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff',
                  padding: '6px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  transition: 'all 200ms ease',
                  backdropFilter: 'blur(8px)',
                }}
              >
                {logoutLabel}
              </button>
            )}
          </>
        ) : (
          <button
            onClick={() => onNavigate('/login')}
            style={{
              background: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff',
              padding: '8px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.8125rem',
              fontWeight: 600,
              transition: 'all 200ms ease',
              backdropFilter: 'blur(8px)',
            }}
          >
            {loginLabel}
          </button>
        )}
      </div>
    </header>
  );
};
