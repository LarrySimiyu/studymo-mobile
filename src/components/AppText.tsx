import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { colors, fontSize } from '../theme';

type TextVariant = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
}

export function AppText({
  variant = 'body',
  color,
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      style={[
        styles.base,
        styles[variant],
        color ? { color } : undefined,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.textPrimary,
  },
  h1: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: fontSize.xl,
    fontWeight: '600',
  },
  h3: {
    fontSize: fontSize.lg,
    fontWeight: '600',
  },
  body: {
    fontSize: fontSize.md,
    lineHeight: fontSize.md * 1.5,
  },
  caption: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '500',
  },
});
