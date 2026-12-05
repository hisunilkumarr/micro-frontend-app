import React, { useEffect, useState, createContext, useContext, type PropsWithChildren } from 'react';
import { lightTheme } from '../themes/light';
import { darkTheme } from '../themes/dark';
import type { Theme } from '../themes/light';

type ThemeName = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  themeName: ThemeName;
  setTheme: (name: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: lightTheme,
  themeName: 'light',
  setTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

function themeToCssVars(theme: Theme): Record<string, string> {
  return {
    '--mfe-color-background': theme.colors.background,
    '--mfe-color-surface': theme.colors.surface,
    '--mfe-color-text-primary': theme.colors.text.primary,
    '--mfe-color-text-secondary': theme.colors.text.secondary,
    '--mfe-color-text-disabled': theme.colors.text.disabled,
    '--mfe-color-border': theme.colors.border,
    '--mfe-color-primary': theme.colors.primary,
    '--mfe-color-primary-hover': theme.colors.primaryHover,
    '--mfe-color-success': theme.colors.success,
    '--mfe-color-warning': theme.colors.warning,
    '--mfe-color-error': theme.colors.error,
    '--mfe-color-info': theme.colors.info,
  };
}

const themes: Record<ThemeName, Theme> = { light: lightTheme, dark: darkTheme };

interface ThemeProviderProps extends PropsWithChildren {
  defaultTheme?: ThemeName;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ defaultTheme = 'light', children }) => {
  const [themeName, setThemeName] = useState<ThemeName>(defaultTheme);
  const theme = themes[themeName];

  // Apply CSS variables to :root whenever theme changes
  useEffect(() => {
    const vars = themeToCssVars(theme);
    const root = document.documentElement;
    for (const [key, value] of Object.entries(vars)) {
      root.style.setProperty(key, value);
    }
    root.setAttribute('data-theme', themeName);
  }, [theme, themeName]);

  const setTheme = (name: ThemeName) => {
    setThemeName(name);
  };

  return (
    <ThemeContext.Provider value={{ theme, themeName, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
