import { colors } from '../tokens/colors';

export interface Theme {
  name: string;
  colors: {
    background: string;
    surface: string;
    text: {
      primary: string;
      secondary: string;
      disabled: string;
    };
    border: string;
    primary: string;
    primaryHover: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
}

export const lightTheme: Theme = {
  name: 'light',
  colors: {
    background: colors.white,
    surface: colors.neutral[50],
    text: {
      primary: colors.neutral[900],
      secondary: colors.neutral[600],
      disabled: colors.neutral[400],
    },
    border: colors.neutral[200],
    primary: colors.primary[600],
    primaryHover: colors.primary[700],
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    info: colors.info,
  },
};
