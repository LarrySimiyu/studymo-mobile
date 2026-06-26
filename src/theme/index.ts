import { StyleSheet } from 'react-native';

export const colors = {
  // Backgrounds
  backgroundPrimary: '#0E0E17',
  backgroundSecondary: '#181922',
  backgroundInput: '#1E2028',
  backgroundHover: '#22242E',

  // Borders
  border: '#1E2028',
  borderMd: '#2A2D3A',

  // Brand (orange)
  brand: '#FF6500',
  brandSubtle: 'rgba(255, 101, 0, 0.12)',
  brandBorder: 'rgba(255, 101, 0, 0.35)',

  // Text
  textPrimary: '#F0F0F8',
  textSecondary: '#92949E',
  textTertiary: '#52526A',

  // Semantic
  success: '#22C55E',
  successSubtle: 'rgba(34, 197, 94, 0.12)',
  successBorder: 'rgba(34, 197, 94, 0.35)',

  error: '#EF4444',
  errorSubtle: 'rgba(239, 68, 68, 0.12)',
  errorBorder: 'rgba(239, 68, 68, 0.35)',

  warning: '#F59E0B',
  warningSubtle: 'rgba(245, 158, 11, 0.12)',
  warningBorder: 'rgba(245, 158, 11, 0.35)',

  // Legacy aliases (keep for existing code)
  accentPrimary: '#FF6500',
  accentSecondary: 'rgba(255, 101, 0, 0.12)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const baseStyles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
});
