import React, { Suspense } from 'react';
import { ErrorBoundary } from './ErrorBoundary';

interface RemoteLoaderProps {
  name: string;
  component: React.LazyExoticComponent<React.ComponentType>;
}

const LoadingFallback = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem' }}>
    <div style={{ color: '#6b7280' }}>Loading module...</div>
  </div>
);

export const RemoteLoader: React.FC<RemoteLoaderProps> = ({ name, component: Component }) => (
  <ErrorBoundary name={name}>
    <Suspense fallback={<LoadingFallback />}>
      <Component />
    </Suspense>
  </ErrorBoundary>
);
