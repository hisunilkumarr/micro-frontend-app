import React, { lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { HomePage } from '../components/HomePage';
import { LoginPage } from '../components/LoginPage';
import { RemoteLoader } from '../components/RemoteLoader';

// Lazy-load remote micro frontends
const DashboardApp = lazy(() => import('dashboard/DashboardApp'));
const SettingsApp = lazy(() => import('settings/SettingsApp'));

export const AppRouter: React.FC = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/dashboard/*"
        element={<RemoteLoader name="Dashboard" component={DashboardApp} />}
      />
      <Route
        path="/settings/*"
        element={<RemoteLoader name="Settings" component={SettingsApp} />}
      />
    </Route>
  </Routes>
);
