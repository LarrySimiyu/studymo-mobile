import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StepLayout } from '../StepLayout';
import { colors, spacing, fontSize, borderRadius } from '../../../theme';

interface Props {
  value: number;
  onNext: (value: number) => void;
  onBack: () => void;
  stepIndex: number;
  totalSteps: number;
}

export function StepGpa({ value, onNext, onBack, stepIndex, totalSteps }: Props) {
  const [gpa, setGpa] = React.useState(value);

  function adjust(delta: number) {
    setGpa((prev) => Math.min(4.0, Math.max(0.0, parseFloat((prev + delta).toFixed(1)))));
  }

  return (
    <StepLayout
      step={stepIndex}
      totalSteps={totalSteps}
      title="What's your current GPA?"
      subtitle="We'll help you track your progress toward your goal."
      onBack={onBack}
      onNext={() => onNext(gpa)}
    >
      <View style={styles.container}>
        <TouchableOpacity style={styles.button} onPress={() => adjust(-0.1)} activeOpacity={0.7}>
          <Text style={styles.buttonText}>−</Text>
        </TouchableOpacity>
        <View style={styles.valueBox}>
          <Text style={styles.value}>{gpa.toFixed(1)}</Text>
          <Text style={styles.scale}>/ 4.0</Text>
        </View>
        <TouchableOpacity style={styles.button} onPress={() => adjust(0.1)} activeOpacity={0.7}>
          <Text style={styles.buttonText}>+</Text>
        </TouchableOpacity>
      </View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    marginTop: spacing.xl,
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.full,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.borderMd,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 24,
    color: colors.textPrimary,
    fontWeight: '300',
  },
  valueBox: {
    alignItems: 'center',
  },
  value: {
    fontSize: 56,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 64,
  },
  scale: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
});
