import React, { useEffect, useState } from 'react';
import { Card, Button, SkeletonCard, Spinner } from '@mfe/design-system';
import { useSharedState, useNotification, useGlobalLoading, useNavigationRequest } from '@mfe/shared-events';
import { useI18n } from '@mfe/shared-i18n';
import type { AuthState, DashboardStats } from '@mfe/shared-contracts';

const API_URL = process.env.API_URL || 'http://localhost:4000';

const AnimatedNumber: React.FC<{ value: number; prefix?: string; delay?: number }> = ({ value, prefix = '', delay = 0 }) => {
  const [displayed, setDisplayed] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => {
      const duration = 800;
      const start = Date.now();
      const step = () => {
        const progress = Math.min((Date.now() - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayed(Math.round(value * eased));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return <>{prefix}{displayed.toLocaleString()}</>;
};

const StatCard: React.FC<{
  label: string;
  value: number | undefined;
  prefix?: string;
  color: string;
  icon: string;
  delay: number;
}> = ({ label, value, prefix, color, icon, delay }) => (
  <Card animate delay={delay}>
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div>
        <p style={{
          fontSize: '0.6875rem',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--mfe-color-text-disabled)',
          fontWeight: 700,
          margin: '0 0 8px',
        }}>
          {label}
        </p>
        <p style={{
          fontSize: '2rem',
          fontWeight: 800,
          margin: 0,
          color,
          letterSpacing: '-0.02em',
          lineHeight: 1.2,
          animation: `mfe-count-up 0.6s cubic-bezier(0.16,1,0.3,1) ${delay + 200}ms both`,
        }}>
          {value != null ? <AnimatedNumber value={value} prefix={prefix} delay={delay} /> : '---'}
        </p>
      </div>
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '12px',
        backgroundColor: `${color}12`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.25rem',
        animation: `mfe-bounce-in 0.5s cubic-bezier(0.16,1,0.3,1) ${delay + 100}ms both`,
      }}>
        {icon}
      </div>
    </div>
  </Card>
);

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [authState] = useSharedState<AuthState>('auth');
  const { t } = useI18n();
  const notify = useNotification('dashboard');
  const globalLoading = useGlobalLoading('dashboard-stats');
  const navigateTo = useNavigationRequest();

  useEffect(() => {
    const fetchStats = async () => {
      globalLoading.start(t('dashboard.loading'));
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (authState?.token) {
          headers['Authorization'] = `Bearer ${authState.token}`;
        }
        const res = await fetch(`${API_URL}/api/dashboard/stats`, { headers });
        if (res.ok) {
          const { data } = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
      } finally {
        setLoading(false);
        globalLoading.stop();
      }
    };
    fetchStats();
  }, [authState?.token]);

  if (loading) {
    return (
      <div style={{ animation: 'mfe-fade-in 0.3s ease' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <div style={{ width: '200px', height: '28px', borderRadius: '8px', background: 'var(--mfe-color-border)', animation: 'mfe-pulse 2s ease infinite' }} />
            <div style={{ width: '300px', height: '16px', borderRadius: '6px', background: 'var(--mfe-color-border)', marginTop: '8px', animation: 'mfe-pulse 2s ease infinite 200ms' }} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </div>
        <SkeletonCard lines={5} />
      </div>
    );
  }

  return (
    <div style={{ animation: 'mfe-fade-in 0.4s ease' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '32px',
        animation: 'mfe-slide-up 0.5s cubic-bezier(0.16,1,0.3,1)',
      }}>
        <div>
          <h2 style={{
            fontSize: '1.75rem',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: 'var(--mfe-color-text-primary)',
            margin: 0,
          }}>
            {t('dashboard.title')}
          </h2>
          <p style={{
            fontSize: '0.9375rem',
            color: 'var(--mfe-color-text-secondary)',
            marginTop: '4px',
            margin: '4px 0 0',
          }}>
            Overview of your key metrics and recent activity
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Button size="sm" onClick={() => notify.success(t('dashboard.notificationSent'))}>
            {t('dashboard.sendNotification')}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigateTo('/settings')}>
            {t('nav.settings')}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px',
        marginBottom: '24px',
      }}>
        <StatCard label={t('dashboard.totalUsers')} value={stats?.totalUsers} color="#6366f1" icon={'\u{1F465}'} delay={100} />
        <StatCard label={t('dashboard.activeUsers')} value={stats?.activeUsers} color="#059669" icon={'\u26A1'} delay={200} />
        <StatCard label={t('dashboard.revenue')} value={stats?.revenue} prefix="$" color="#d97706" icon={'\u{1F4B0}'} delay={300} />
      </div>

      {/* Activity */}
      <Card title={t('dashboard.recentActivity')} animate delay={400}>
        {stats?.recentActivity?.length ? (
          <div>
            {stats.recentActivity.map((activity, i) => (
              <div
                key={activity.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 0',
                  borderBottom: i < stats.recentActivity.length - 1 ? '1px solid var(--mfe-color-border)' : 'none',
                  animation: `mfe-slide-up 0.4s cubic-bezier(0.16,1,0.3,1) ${500 + i * 80}ms both`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #059669, #10b981)',
                    flexShrink: 0,
                    boxShadow: '0 0 8px rgba(5,150,105,0.4)',
                  }} />
                  <span style={{
                    fontSize: '0.875rem',
                    color: 'var(--mfe-color-text-primary)',
                    fontWeight: 500,
                  }}>
                    {activity.description}
                  </span>
                </div>
                <span style={{
                  fontSize: '0.75rem',
                  color: 'var(--mfe-color-text-disabled)',
                  whiteSpace: 'nowrap',
                  marginLeft: '16px',
                }}>
                  {new Date(activity.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '40px 0',
            animation: 'mfe-fade-in 0.5s ease',
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>{'\u{1F4ED}'}</div>
            <p style={{ fontSize: '0.875rem', color: 'var(--mfe-color-text-secondary)', margin: 0 }}>
              {t('dashboard.noActivity')}
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};
