import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { Card, Button } from '@mfe/design-system';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  name?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[ErrorBoundary:${this.props.name || 'unknown'}]`, error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <Card title={`Failed to load ${this.props.name || 'module'}`}>
          <p style={{ color: 'var(--mfe-color-text-secondary)', marginBottom: '1rem' }}>
            {this.state.error?.message || 'An unexpected error occurred.'}
          </p>
          <Button variant="outline" onClick={this.handleRetry}>
            Retry
          </Button>
        </Card>
      );
    }

    return this.props.children;
  }
}
