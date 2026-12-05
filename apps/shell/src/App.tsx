import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { on, setSharedState, handleRequest } from '@mfe/shared-events';
import { useTheme } from '@mfe/design-system';
import { setLocale } from '@mfe/shared-i18n';
import { AppRouter } from './router/AppRouter';
import { useAuth } from './auth/AuthContext';

export const App: React.FC = () => {
  const navigate = useNavigate();
  const { setTheme } = useTheme();
  const { user, token, isAuthenticated, getToken } = useAuth();

  // Publish auth state to shared store so late-mounting remotes get it immediately
  useEffect(() => {
    setSharedState('auth', { user, token, isAuthenticated }, 'shell');
  }, [user, token, isAuthenticated]);

  // Register request handlers so remotes can query the shell
  useEffect(() => {
    const unregAuth = handleRequest('auth:check', () => ({
      isAuthenticated,
      user,
      token: getToken(),
    }));

    const unregNav = handleRequest('navigation:current', () => ({
      path: window.location.pathname,
      search: window.location.search,
    }));

    return () => {
      unregAuth();
      unregNav();
    };
  }, [isAuthenticated, user, getToken]);

  // Listen for navigation requests from remote MFEs
  useEffect(() => {
    return on('navigation:request', (event) => {
      if (event.detail.replace) {
        navigate(event.detail.path, { replace: true });
      } else {
        navigate(event.detail.path);
      }
    });
  }, [navigate]);

  // Listen for theme changes from remote MFEs (e.g. settings page)
  useEffect(() => {
    return on('theme:changed', (event) => {
      setTheme(event.detail.theme);
    });
  }, [setTheme]);

  // Listen for locale changes from remote MFEs
  useEffect(() => {
    return on('locale:changed', (event) => {
      setLocale(event.detail.locale as 'en' | 'es' | 'fr' | 'de');
    });
  }, []);

  return <AppRouter />;
};
