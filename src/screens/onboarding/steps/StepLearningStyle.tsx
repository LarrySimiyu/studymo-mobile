import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StepLayout } from '../StepLayout';
import { colors, spacing, fontSize, borderRadius } from '../../../theme';

const OPTIONS = [
  { value: 'notes', label: 'Reading notes and summaries' },
  { value: 'listening', label: 'Listening to explanations' },
  { value: 'quizzing', label: 'Being quizzed on material' },
  { value: 'mix', label: 'A mix of everything' },
];

interface Props {
  value: string | null;
  onNext: (value: string) => void;
  onBack: () => void;
  stepIndex: number;
  totalSteps: number;
}

export function StepLearningStyle({ value, onNext, onBack, stepIndex, totalSteps }: Props) {
  const [selected, setSelected] = useState<string | null>(value);

  return (
    <StepLayout
      step={stepIndex}
      totalSteps={totalSteps}
      title="How do you learn best?"
      subtitle="We'll tailor your study materials to match your style."
      onBack={onBack}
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
