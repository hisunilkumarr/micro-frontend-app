import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AppShell, ThemeProvider } from '@mfe/design-system';
import { on } from '@mfe/shared-events';
import { useI18n } from '@mfe/shared-i18n';
import type { AuthState } from '@mfe/shared-contracts';
import { DashboardPage } from './pages/DashboardPage';

// When loaded as a remote, export the component
export default DashboardPage;

const SHELL_URL = process.env.SHELL_URL || 'http://localhost:3000';

const StandaloneApp: React.FC = () => {
  const { t } = useI18n();
  const [authState, setAuthState] = useState<AuthState | null>(null);

  useEffect(() => {
    return on('auth:changed', (event) => setAuthState(event.detail));
  }, []);

  const navItems = [
    { path: '/', label: t('nav.home') },
    { path: '/dashboard', label: t('nav.dashboard') },
    { path: '/settings', label: t('nav.settings') },
  ];

  return (
    <AppShell
      appName={t('common.appName')}
      navItems={navItems}
      activePath="/dashboard"
      user={authState?.user ? { email: authState.user.email } : null}
      loginLabel={t('common.login')}
      logoutLabel={t('common.logout')}
      onNavigate={(path) => { window.location.href = `${SHELL_URL}${path}`; }}
    >
      <DashboardPage />
    </AppShell>
  );
};

// When running standalone, mount to DOM
const container = document.getElementById('root');
if (container && container.getAttribute('data-mfe-host') === 'dashboard') {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <ThemeProvider defaultTheme="light">
        <StandaloneApp />
      </ThemeProvider>
    </React.StrictMode>,
  );
}
