import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from '@mfe/design-system';
import { useI18n } from '@mfe/shared-i18n';
import { useAuth } from '../auth/AuthContext';

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useI18n();

  const navItems = [
    { path: '/', label: t('nav.home') },
    { path: '/dashboard', label: t('nav.dashboard') },
    { path: '/settings', label: t('nav.settings') },
  ];

  return (
    <div className="sh-min-h-screen sh-flex sh-flex-col sh-bg-mfe-background sh-text-mfe-text-primary sh-font-sans">
      <Navbar
        appName={t('common.appName')}
        navItems={navItems}
        activePath={location.pathname}
        user={isAuthenticated && user ? { email: user.email } : null}
        loginLabel={t('common.login')}
        logoutLabel={t('common.logout')}
        onNavigate={(path) => navigate(path)}
        onLogout={logout}
      />
      <main className="sh-flex-1 sh-p-8 sh-max-w-6xl sh-w-full sh-mx-auto">
        <Outlet />
      </main>
    </div>
  );
};
