/**
 * Shared Tailwind CSS preset for all MFE apps.
 * Extends the default theme with design system tokens and CSS variable-based colors
 * so components adapt to light/dark themes automatically.
 *
 * Each app sets its own `prefix` in its tailwind.config.js to avoid class conflicts.
 */
module.exports = {
  theme: {
    extend: {
      colors: {
        mfe: {
          primary: 'var(--mfe-color-primary)',
          'primary-hover': 'var(--mfe-color-primary-hover)',
          surface: 'var(--mfe-color-surface)',
          background: 'var(--mfe-color-background)',
          border: 'var(--mfe-color-border)',
          'text-primary': 'var(--mfe-color-text-primary)',
          'text-secondary': 'var(--mfe-color-text-secondary)',
          'text-disabled': 'var(--mfe-color-text-disabled)',
          success: 'var(--mfe-color-success)',
          warning: 'var(--mfe-color-warning)',
          error: 'var(--mfe-color-error)',
          info: 'var(--mfe-color-primary)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'mfe-sm': '0 1px 2px rgba(0,0,0,0.05)',
        'mfe-md': '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)',
        'mfe-lg': '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)',
      },
      animation: {
        'mfe-loading': 'mfe-loading-bar 1.5s ease-in-out infinite',
        'mfe-slide-in': 'mfe-slide-in 0.3s ease-out',
        'mfe-fade-in': 'mfe-fade-in 0.2s ease-out',
      },
      keyframes: {
        'mfe-loading-bar': {
          '0%': { transform: 'translateX(-100%)' },
          '50%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'mfe-slide-in': {
          from: { opacity: '0', transform: 'translateX(100%)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'mfe-fade-in': {
          from: { opacity: '0', transform: 'translateY(-4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
