export const en = {
  // Common
  'common.appName': 'MFE App',
  'common.loading': 'Loading...',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.retry': 'Retry',
  'common.login': 'Login',
  'common.logout': 'Logout',
  'common.signIn': 'Sign In',
  'common.signingIn': 'Signing in...',

  // Nav
  'nav.home': 'Home',
  'nav.dashboard': 'Dashboard',
  'nav.settings': 'Settings',

  // Home
  'home.title': 'Micro Frontend Application',
  'home.dashboard.desc': 'View real-time analytics, user metrics, and system activity.',
  'home.dashboard.cta': 'Go to Dashboard',
  'home.settings.desc': 'Manage your profile, preferences, and application configuration.',
  'home.settings.cta': 'Go to Settings',
  'home.signInPrompt': 'Sign in to access all features.',

  // Login
  'login.title': 'Sign In',
  'login.email': 'Email',
  'login.emailPlaceholder': 'you@example.com',
  'login.password': 'Password',
  'login.passwordPlaceholder': 'Enter your password',
  'login.failed': 'Login failed',

  // Dashboard
  'dashboard.title': 'Dashboard',
  'dashboard.loading': 'Loading dashboard...',
  'dashboard.totalUsers': 'Total Users',
  'dashboard.activeUsers': 'Active Users',
  'dashboard.revenue': 'Revenue',
  'dashboard.recentActivity': 'Recent Activity',
  'dashboard.noActivity': 'No recent activity',
  'dashboard.sendNotification': 'Send Test Notification',
  'dashboard.notificationSent': 'Dashboard action completed!',

  // Settings
  'settings.title': 'Settings',
  'settings.appearance': 'Appearance',
  'settings.theme': 'Theme',
  'settings.theme.light': 'Light',
  'settings.theme.dark': 'Dark',
  'settings.language': 'Language',
  'settings.language.en': 'English',
  'settings.language.es': 'Spanish',
  'settings.language.fr': 'French',
  'settings.language.de': 'German',
  'settings.notifications': 'Notifications',
  'settings.notifications.enable': 'Enable email notifications',
  'settings.saveSettings': 'Save Settings',
  'settings.saving': 'Saving...',
  'settings.saved': 'Settings saved successfully!',
  'settings.saveFailed': 'Failed to save settings',
  'settings.networkError': 'Network error',

  // Errors
  'error.failedToLoad': 'Failed to load {name}',
  'error.unexpected': 'An unexpected error occurred.',
} as const;

export type TranslationKey = keyof typeof en;
