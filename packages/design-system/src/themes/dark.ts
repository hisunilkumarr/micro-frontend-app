import { colors } from '../tokens/colors';
import type { Theme } from './light';

export const darkTheme: Theme = {
  name: 'dark',
  colors: {
    background: colors.neutral[900],
    surface: colors.neutral[800],
    text: {
      primary: colors.white,
      secondary: colors.neutral[300],
      disabled: colors.neutral[600],
    },
    border: colors.neutral[700],
    primary: colors.primary[500],
    primaryHover: colors.primary[400],
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    info: colors.info,
  },
} as const;
