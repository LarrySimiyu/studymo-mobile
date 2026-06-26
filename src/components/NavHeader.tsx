import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ArrowLeft, X } from 'lucide-react-native';
import { colors, spacing, fontSize } from '../theme';

interface NavHeaderProps {
  title: string;
  onBack?: () => void;
  onClose?: () => void;
  right?: React.ReactNode;
}

/**
 * Reusable screen header with Lucide back/close icon + centered title + optional right slot.
 * Use `onBack` for stack navigation (ArrowLeft), `onClose` for modals (X).
 */
export function NavHeader({ title, onBack, onClose, right }: NavHeaderProps) {
  const leftAction = onBack ?? onClose;
  const LeftIcon = onClose ? X : ArrowLeft;

  return (
    <View style={styles.header}>
      {leftAction ? (
        <TouchableOpacity onPress={leftAction} style={styles.iconBtn} hitSlop={8}>
          <LeftIcon color={colors.textPrimary} size={22} />
        </TouchableOpacity>
      ) : (
        <View style={styles.iconBtn} />
      )}

      <Text style={styles.title} numberOfLines={1}>{title}</Text>

      <View style={styles.iconBtn}>
        {right ?? null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
