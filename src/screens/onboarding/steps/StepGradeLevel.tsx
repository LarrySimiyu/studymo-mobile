import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StepLayout } from '../StepLayout';
import { colors, spacing, fontSize, borderRadius } from '../../../theme';

const OPTIONS = [
  { value: 'high_school', label: 'High school' },
  { value: 'undergrad', label: 'Undergraduate' },
  { value: 'grad', label: 'Graduate / PhD' },
  { value: 'self_learner', label: 'Self learner' },
  { value: 'other', label: 'Other' },
];

interface Props {
  value: string | null;
  onNext: (value: string) => void;
}

export function StepGradeLevel({ value, onNext }: Props) {
  const [selected, setSelected] = React.useState<string | null>(value);

  return (
    <StepLayout
      step={1}
      totalSteps={7}
      title="What's your current grade level?"
      subtitle="This helps us personalize your experience."
      onNext={() => selected && onNext(selected)}
      nextDisabled={!selected}
    >
      <View style={styles.options}>
        {OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.option, selected === opt.value && styles.optionSelected]}
            onPress={() => setSelected(opt.value)}
            activeOpacity={0.7}
          >
            <Text style={[styles.optionText, selected === opt.value && styles.optionTextSelected]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  option: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderMd,
    backgroundColor: colors.backgroundSecondary,
  },
  optionSelected: {
    borderColor: colors.brand,
    backgroundColor: colors.brandSubtle,
  },
  optionText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: colors.textPrimary,
  },
});
