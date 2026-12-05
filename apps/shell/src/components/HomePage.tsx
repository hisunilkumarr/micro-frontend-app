import React from 'react';
import { Card, Button } from '@mfe/design-system';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '@mfe/shared-i18n';
import { useAuth } from '../auth/AuthContext';

const FeatureIcon: React.FC<{ children: string; delay: number }> = ({ children, delay }) => (
  <div style={{
    width: '48px',
    height: '48px',
    borderRadius: '14px',
    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    marginBottom: '16px',
    animation: `mfe-bounce-in 0.6s cubic-bezier(0.16,1,0.3,1) ${delay}ms both`,
    boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
  }}>
    {children}
  </div>
);

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { t } = useI18n();

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Hero */}
      <div style={{
        textAlign: 'center',
        paddingTop: '48px',
        paddingBottom: '48px',
        animation: 'mfe-fade-in 0.6s ease',
      }}>
        <div style={{
          display: 'inline-block',
          padding: '6px 16px',
          borderRadius: '100px',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(99,102,241,0.05))',
          border: '1px solid rgba(99,102,241,0.15)',
          fontSize: '0.75rem',
          fontWeight: 600,
          color: '#6366f1',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          marginBottom: '20px',
          animation: 'mfe-slide-down 0.5s cubic-bezier(0.16,1,0.3,1) 100ms both',
        }}>
          Micro Frontend Platform
        </div>
        <h1 style={{
          fontSize: 'clamp(2rem, 5vw, 3rem)',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          lineHeight: 1.1,
          color: 'var(--mfe-color-text-primary)',
          marginBottom: '16px',
          animation: 'mfe-slide-up 0.6s cubic-bezier(0.16,1,0.3,1) 200ms both',
        }}>
          {t('home.title')}
        </h1>
        <p style={{
          fontSize: '1.125rem',
          color: 'var(--mfe-color-text-secondary)',
          maxWidth: '520px',
          margin: '0 auto 32px',
          lineHeight: 1.6,
          animation: 'mfe-slide-up 0.6s cubic-bezier(0.16,1,0.3,1) 300ms both',
        }}>
          Manage your dashboard, settings, and more from a unified interface built with independent micro frontends.
        </p>
        {!isAuthenticated && (
          <div style={{ animation: 'mfe-slide-up 0.6s cubic-bezier(0.16,1,0.3,1) 400ms both' }}>
            <Button size="lg" onClick={() => navigate('/login')}>
              Get Started
            </Button>
          </div>
        )}
      </div>

      {/* Feature cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px',
        marginBottom: '32px',
      }}>
        <Card hoverable delay={400}>
          <FeatureIcon delay={500}>{'\u{1F4CA}'}</FeatureIcon>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: 700,
            color: 'var(--mfe-color-text-primary)',
            margin: '0 0 8px',
            letterSpacing: '-0.01em',
          }}>
            {t('nav.dashboard')}
          </h3>
          <p style={{
            fontSize: '0.875rem',
            color: 'var(--mfe-color-text-secondary)',
            lineHeight: 1.6,
            margin: '0 0 20px',
          }}>
            Real-time analytics, activity feed, and key performance metrics at a glance.
          </p>
          <Button variant="primary" size="sm" onClick={() => navigate('/dashboard')}>
            {t('home.dashboard.cta')}
          </Button>
        </Card>

        <Card hoverable delay={500}>
          <FeatureIcon delay={600}>{'\u2699\uFE0F'}</FeatureIcon>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: 700,
            color: 'var(--mfe-color-text-primary)',
            margin: '0 0 8px',
            letterSpacing: '-0.01em',
          }}>
            {t('nav.settings')}
          </h3>
          <p style={{
            fontSize: '0.875rem',
            color: 'var(--mfe-color-text-secondary)',
            lineHeight: 1.6,
            margin: '0 0 20px',
          }}>
            Customize theme, language, notifications, and personalize your experience.
          </p>
          <Button variant="outline" size="sm" onClick={() => navigate('/settings')}>
            {t('home.settings.cta')}
          </Button>
        </Card>
      </div>

      {!isAuthenticated && (
        <Card animate delay={700} style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.04), rgba(99,102,241,0.08))',
          borderColor: 'rgba(99,102,241,0.15)',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
          }}>
            <div>
              <p style={{
                color: 'var(--mfe-color-text-primary)',
                fontWeight: 600,
                fontSize: '1rem',
                margin: '0 0 4px',
              }}>
                {t('home.signInPrompt')}
              </p>
              <p style={{
                color: 'var(--mfe-color-text-secondary)',
                fontSize: '0.875rem',
                margin: 0,
              }}>
                Sign in to unlock all features and personalize your experience.
              </p>
            </div>
            <Button size="sm" onClick={() => navigate('/login')}>
              {t('common.signIn')}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
