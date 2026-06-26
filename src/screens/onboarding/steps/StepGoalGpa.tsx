import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StepLayout } from '../StepLayout';
import { colors, spacing, fontSize, borderRadius } from '../../../theme';

interface Props {
  value: number;
  currentGpa: number;
  onNext: (value: number) => void;
  onBack: () => void;
  stepIndex: number;
  totalSteps: number;
}

export function StepGoalGpa({ value, currentGpa, onNext, onBack, stepIndex, totalSteps }: Props) {
  const [goalGpa, setGoalGpa] = React.useState(value);

  function adjust(delta: number) {
    setGoalGpa((prev) => Math.min(4.0, Math.max(0.0, parseFloat((prev + delta).toFixed(1)))));
  }

  const delta = parseFloat((goalGpa - currentGpa).toFixed(1));

  return (
    <StepLayout
      step={stepIndex}
      totalSteps={totalSteps}
      title="What's your goal GPA?"
      subtitle="We'll build your study plan around this target."
      onBack={onBack}
      onNext={() => onNext(goalGpa)}
    >
      <View style={styles.container}>
        <TouchableOpacity style={styles.button} onPress={() => adjust(-0.1)} activeOpacity={0.7}>
          <Text style={styles.buttonText}>−</Text>
        </TouchableOpacity>
        <View style={styles.valueBox}>
          <Text style={styles.value}>{goalGpa.toFixed(1)}</Text>
          <Text style={styles.scale}>/ 4.0</Text>
          {delta !== 0 && (
            <Text style={[styles.delta, delta > 0 ? styles.deltaPositive : styles.deltaNegative]}>
              {delta > 0 ? '+' : ''}{delta.toFixed(1)} from current
            </Text>
          )}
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
  delta: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  deltaPositive: {
    color: colors.success,
  },
  deltaNegative: {
    color: colors.error,
  },
});
