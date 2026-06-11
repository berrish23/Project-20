export const Colors = {
  primary: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryDark: '#5B21B6',
  secondary: '#EC4899',
  secondaryLight: '#F9A8D4',
  accent: '#06B6D4',
  accentLight: '#67E8F9',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  background: '#0A0A0F',
  surface: '#12121A',
  surfaceElevated: '#1A1A2E',
  card: '#16213E',
  cardBorder: '#2A2A45',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#475569',
  white: '#FFFFFF',
  black: '#000000',
  gradient: {
    primary: ['#7C3AED', '#EC4899'],
    dark: ['#0A0A0F', '#12121A'],
    card: ['#16213E', '#1A1A2E'],
    success: ['#10B981', '#06B6D4'],
    warm: ['#F59E0B', '#EF4444'],
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const Typography = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 28,
  xxxl: 34,
  display: 40,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};
