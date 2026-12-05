import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '@mfe/design-system';
import { useI18n } from '@mfe/shared-i18n';
import { useAuth } from '../auth/AuthContext';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('login.failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 'calc(100vh - 200px)',
      animation: 'mfe-fade-in 0.4s ease',
    }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{
          textAlign: 'center',
          marginBottom: '32px',
          animation: 'mfe-slide-up 0.5s cubic-bezier(0.16,1,0.3,1) 100ms both',
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            fontSize: '1.5rem',
            boxShadow: '0 8px 24px rgba(99,102,241,0.3)',
            animation: 'mfe-bounce-in 0.6s cubic-bezier(0.16,1,0.3,1) 200ms both',
          }}>
            {'\u{1F512}'}
          </div>
          <h1 style={{
            fontSize: '1.75rem',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: 'var(--mfe-color-text-primary)',
            marginBottom: '8px',
          }}>
            Welcome back
          </h1>
          <p style={{
            color: 'var(--mfe-color-text-secondary)',
            fontSize: '0.9375rem',
          }}>
            Sign in to your account to continue
          </p>
        </div>

        <div style={{ animation: 'mfe-slide-up 0.5s cubic-bezier(0.16,1,0.3,1) 300ms both' }}>
          <Card padding="lg">
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {error && (
                <div style={{
                  padding: '12px 16px',
                  backgroundColor: 'rgba(239,68,68,0.06)',
                  border: '1px solid rgba(239,68,68,0.15)',
                  borderRadius: '12px',
                  color: '#dc2626',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  animation: 'mfe-slide-down 0.3s ease',
                }}>
                  <span style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(239,68,68,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.6875rem',
                    flexShrink: 0,
                  }}>
                    {'\u2717'}
                  </span>
                  {error}
                </div>
              )}
              <Input
                label={t('login.email')}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('login.emailPlaceholder')}
                required
                fullWidth
              />
              <Input
                label={t('login.password')}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('login.passwordPlaceholder')}
                required
                fullWidth
              />
              <Button type="submit" fullWidth disabled={loading} loading={loading} size="lg">
                {loading ? t('common.signingIn') : t('common.signIn')}
              </Button>
            </form>
          </Card>
        </div>

        <p style={{
          textAlign: 'center',
          fontSize: '0.75rem',
          color: 'var(--mfe-color-text-disabled)',
          marginTop: '24px',
          animation: 'mfe-fade-in 0.5s ease 600ms both',
        }}>
          Demo: admin@example.com / password123
        </p>
      </div>
    </div>
  );
};
