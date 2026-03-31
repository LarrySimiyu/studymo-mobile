import { StyleSheet } from 'react-native';

export const colors = {
  backgroundPrimary: '#111111',
  backgroundSecondary: '#1A1A1A',
  accentPrimary: '#9747FF',
  accentSecondary: '#7B2FBE',
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  success: '#4CAF50',
  error: '#FF5252',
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

// Reusable base styles that many components need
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
