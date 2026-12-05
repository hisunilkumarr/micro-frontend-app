import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, NotificationCenter, GlobalLoadingBar } from '@mfe/design-system';
import { connectDevTools } from '@mfe/shared-events';
import { App } from './App';
import { AuthProvider } from './auth/AuthProvider';
import './styles.css';

// Connect to Redux DevTools in development only
if (process.env.APP_ENV === 'local' || process.env.NODE_ENV !== 'production') {
  connectDevTools();
}

const container = document.getElementById('app');
if (!container) throw new Error('App element not found');

const root = createRoot(container);

const basename = process.env.BASENAME || '';

root.render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <GlobalLoadingBar />
          <NotificationCenter />
          <App />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
