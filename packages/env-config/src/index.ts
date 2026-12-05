export type AppEnv = 'local' | 'staging' | 'alpha' | 'production';

export interface EnvConfig {
  appEnv: AppEnv;
  apiUrl: string;
  shellUrl: string;
  dashboardUrl: string;
  settingsUrl: string;
}

const configs: Record<AppEnv, EnvConfig> = {
  local: {
    appEnv: 'local',
    apiUrl: 'http://localhost:4000',
    shellUrl: 'http://localhost:3000',
    dashboardUrl: 'http://localhost:3001',
    settingsUrl: 'http://localhost:3002',
  },
  staging: {
    appEnv: 'staging',
    apiUrl: 'https://staging-api.example.com',
    shellUrl: 'https://staging.example.com',
    dashboardUrl: 'https://staging-dashboard.example.com',
    settingsUrl: 'https://staging-settings.example.com',
  },
  alpha: {
    appEnv: 'alpha',
    apiUrl: 'https://alpha-api.example.com',
    shellUrl: 'https://alpha.example.com',
    dashboardUrl: 'https://alpha-dashboard.example.com',
    settingsUrl: 'https://alpha-settings.example.com',
  },
  production: {
    appEnv: 'production',
    apiUrl: 'https://api.example.com',
    shellUrl: 'https://app.example.com',
    dashboardUrl: 'https://cdn.example.com/dashboard',
    settingsUrl: 'https://cdn.example.com/settings',
  },
};

export function getEnvConfig(env?: string): EnvConfig {
  const appEnv = (env || 'local') as AppEnv;
  return configs[appEnv] || configs.local;
}

export { configs as envConfigs };
