/**
 * Environment configuration for webpack configs (CommonJS).
 * This file is require()'d by webpack.config.js files at build time.
 */

const configs = {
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

function getEnvConfig(env) {
  const appEnv = env || process.env.APP_ENV || 'local';
  return configs[appEnv] || configs.local;
}

module.exports = { getEnvConfig, configs };
