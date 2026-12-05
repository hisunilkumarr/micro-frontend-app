import React, { useEffect, useState } from 'react';
import { Card, Button } from '@mfe/design-system';
import { emit, useSharedState, useNotification } from '@mfe/shared-events';
import { useI18n, SUPPORTED_LOCALES } from '@mfe/shared-i18n';
import type { AuthState, UserSettings } from '@mfe/shared-contracts';

const API_URL = process.env.API_URL || 'http://localhost:4000';

const defaultSettings: UserSettings = {
  theme: 'light',
  notifications: true,
  language: 'en',
};

const Toggle: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
  <button
    onClick={onChange}
    style={{
      width: '48px',
      height: '26px',
      borderRadius: '13px',
      backgroundColor: checked ? '#6366f1' : 'var(--mfe-color-border)',
      border: 'none',
      position: 'relative',
      cursor: 'pointer',
      transition: 'background-color 300ms cubic-bezier(0.4,0,0.2,1)',
      flexShrink: 0,
      padding: 0,
    }}
    type="button"
    role="switch"
    aria-checked={checked}
  >
    <div style={{
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      backgroundColor: '#fff',
      position: 'absolute',
      top: '3px',
      left: checked ? '25px' : '3px',
      transition: 'left 300ms cubic-bezier(0.4,0,0.2,1), box-shadow 300ms ease',
      boxShadow: checked ? '0 2px 8px rgba(99,102,241,0.4)' : '0 1px 3px rgba(0,0,0,0.15)',
    }} />
  </button>
);

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [authState] = useSharedState<AuthState>('auth');
  const { t } = useI18n();
  const notify = useNotification('settings');

  useEffect(() => {
    const fetchSettings = async () => {
      if (!authState?.token) return;
      try {
        const res = await fetch(`${API_URL}/api/settings`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authState.token}`,
          },
        });
        if (res.ok) {
          const { data } = await res.json();
          setSettings(data);
          emit('theme:changed', { theme: data.theme });
          emit('locale:changed', { locale: data.language });
        }
      } catch (err) {
        console.error('Failed to fetch settings:', err);
      }
    };
    fetchSettings();
  }, [authState?.token]);

  const handleThemeChange = (theme: 'light' | 'dark') => {
    setSettings((prev) => ({ ...prev, theme }));
    emit('theme:changed', { theme });
  };

  const handleLanguageChange = (language: string) => {
    setSettings((prev) => ({ ...prev, language }));
    emit('locale:changed', { locale: language });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`${API_URL}/api/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authState?.token || ''}`,
        },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSaved(true);
        notify.success(t('settings.saved'));
        setTimeout(() => setSaved(false), 2000);
      } else {
        notify.error(t('settings.saveFailed'));
      }
    } catch {
      notify.error(t('settings.networkError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '580px', animation: 'mfe-fade-in 0.4s ease' }}>
      {/* Header */}
      <div style={{
        marginBottom: '32px',
        animation: 'mfe-slide-up 0.5s cubic-bezier(0.16,1,0.3,1) 100ms both',
      }}>
        <h2 style={{
          fontSize: '1.75rem',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: 'var(--mfe-color-text-primary)',
          margin: 0,
        }}>
          {t('settings.title')}
        </h2>
        <p style={{
          fontSize: '0.9375rem',
          color: 'var(--mfe-color-text-secondary)',
          marginTop: '4px',
          margin: '4px 0 0',
        }}>
          Manage your preferences and account settings
        </p>
      </div>

      <div style={{
        padding: '14px 18px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        color: '#fff',
        fontWeight: 600,
        fontSize: '0.9375rem',
        marginBottom: '24px',
        boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
        animation: 'mfe-slide-up 0.5s cubic-bezier(0.16,1,0.3,1) 150ms both',
      }}>
        {'\u{1F680}'} Preview: this banner proves the settings remote was rebuilt and deployed by change detection.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Theme */}
        <Card title={t('settings.appearance')} subtitle="Choose your preferred theme" animate delay={200}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {(['light', 'dark'] as const).map((theme) => {
              const active = settings.theme === theme;
              return (
                <button
                  key={theme}
                  onClick={() => handleThemeChange(theme)}
                  style={{
                    padding: '20px 16px',
                    borderRadius: '14px',
                    border: active ? '2px solid #6366f1' : '1.5px solid var(--mfe-color-border)',
                    backgroundColor: active ? 'rgba(99,102,241,0.06)' : 'var(--mfe-color-surface)',
                    cursor: 'pointer',
                    transition: 'all 300ms cubic-bezier(0.4,0,0.2,1)',
                    transform: active ? 'scale(1.02)' : 'scale(1)',
                    boxShadow: active ? '0 4px 16px rgba(99,102,241,0.15)' : 'none',
                    textAlign: 'center',
                  }}
                >
                  <div style={{
                    fontSize: '2rem',
                    marginBottom: '8px',
                    transition: 'transform 300ms ease',
                    transform: active ? 'scale(1.15)' : 'scale(1)',
                  }}>
                    {theme === 'light' ? '\u2600\uFE0F' : '\u{1F319}'}
                  </div>
                  <div style={{
                    fontSize: '0.875rem',
                    fontWeight: active ? 700 : 500,
                    color: active ? '#6366f1' : 'var(--mfe-color-text-secondary)',
                    transition: 'color 200ms ease',
                  }}>
                    {t(`settings.theme.${theme}`)}
                  </div>
                  {active && (
                    <div style={{
                      marginTop: '8px',
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: '#6366f1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '8px auto 0',
                      animation: 'mfe-bounce-in 0.4s cubic-bezier(0.16,1,0.3,1)',
                    }}>
                      <span style={{ color: '#fff', fontSize: '0.625rem', fontWeight: 800 }}>{'\u2713'}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Language */}
        <Card title={t('settings.language')} subtitle="Select your preferred language" animate delay={300}>
          <div style={{ position: 'relative' }}>
            <select
              value={settings.language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 40px 12px 16px',
                borderRadius: '12px',
                border: '1.5px solid var(--mfe-color-border)',
                backgroundColor: 'var(--mfe-color-surface)',
                color: 'var(--mfe-color-text-primary)',
                fontSize: '0.9375rem',
                fontWeight: 500,
                outline: 'none',
                cursor: 'pointer',
                appearance: 'none' as const,
                transition: 'border-color 200ms ease, box-shadow 200ms ease',
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236b7280' d='M6 8.825a.5.5 0 01-.354-.146l-3.5-3.5a.5.5 0 11.708-.708L6 7.618l3.146-3.147a.5.5 0 11.708.708l-3.5 3.5A.5.5 0 016 8.825z'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 14px center',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#6366f1';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--mfe-color-border)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>{loc.label}</option>
              ))}
            </select>
          </div>
        </Card>

        {/* Notifications */}
        <Card title={t('settings.notifications')} subtitle="Control what notifications you receive" animate delay={400}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            userSelect: 'none',
          }}>
            <span style={{
              fontSize: '0.9375rem',
              fontWeight: 500,
              color: 'var(--mfe-color-text-primary)',
            }}>
              {t('settings.notifications.enable')}
            </span>
            <Toggle
              checked={settings.notifications}
              onChange={() => setSettings({ ...settings, notifications: !settings.notifications })}
            />
          </label>
        </Card>

        {/* Save */}
        <div style={{ animation: 'mfe-slide-up 0.5s cubic-bezier(0.16,1,0.3,1) 500ms both' }}>
          <Button onClick={handleSave} disabled={saving} loading={saving} fullWidth size="lg">
            {saved ? '\u2713 Saved!' : saving ? t('settings.saving') : t('settings.saveSettings')}
          </Button>
        </div>
      </div>
    </div>
  );
};
