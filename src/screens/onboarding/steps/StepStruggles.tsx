import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StepLayout } from '../StepLayout';
import { colors, spacing, fontSize, borderRadius } from '../../../theme';

const GROUPS = [
  {
    label: 'Keeping Up',
    items: [
      { value: 'falling_behind', label: 'Falling behind on coursework' },
      { value: 'deadlines', label: 'Managing multiple deadlines at once' },
      { value: 'balance', label: 'Balancing school with work or life' },
    ],
  },
  {
    label: 'Studying',
    items: [
      { value: 'where_to_start', label: 'Not knowing where to start' },
      { value: 'cramming', label: 'Cramming the night before' },
      { value: 'consistency', label: 'Staying consistent with studying' },
      { value: 'forgetting', label: 'Forgetting what I studied' },
    ],
  },
  {
    label: 'Focus',
    items: [
      { value: 'distractions', label: 'Phone & social media distractions' },
      { value: 'focus_span', label: 'Losing focus quickly' },
    ],
  },
  {
    label: 'Mindset & Wellbeing',
    items: [
      { value: 'procrastination', label: 'Procrastination' },
      { value: 'burnout', label: 'Burnout or low motivation' },
      { value: 'test_anxiety', label: 'Test anxiety' },
      { value: 'overwhelmed', label: 'Feeling overwhelmed' },
      { value: 'sleep', label: 'Poor sleep affecting my focus' },
      { value: 'accountability', label: 'No one to study with or keep me accountable' },
    ],
  },
];

interface Props {
  value: string[];
  onNext: (value: string[]) => void;
  onBack: () => void;
  stepIndex: number;
  totalSteps: number;
}

export function StepStruggles({ value, onNext, onBack, stepIndex, totalSteps }: Props) {
  const [selected, setSelected] = useState<string[]>(value);

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  return (
    <StepLayout
      step={stepIndex}
      totalSteps={totalSteps}
      title="What do you struggle with most?"
      subtitle="Select everything that resonates. We'll focus on what matters to you."
      onBack={onBack}
      onNext={() => onNext(selected)}
      nextDisabled={selected.length === 0}
    >
      <View style={styles.groups}>
        {GROUPS.map((group) => (
          <View key={group.label} style={styles.group}>
            <Text style={styles.groupLabel}>{group.label}</Text>
            <View style={styles.items}>
              {group.items.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[styles.item, selected.includes(item.value) && styles.itemSelected]}
                  onPress={() => toggle(item.value)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.checkbox, selected.includes(item.value) && styles.checkboxSelected]}>
                    {selected.includes(item.value) && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={[styles.itemText, selected.includes(item.value) && styles.itemTextSelected]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  groups: {
    gap: spacing.xl,
    marginTop: spacing.sm,
  },
  group: {
    gap: spacing.sm,
  },
  groupLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  items: {
    gap: spacing.xs,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderMd,
    backgroundColor: colors.backgroundSecondary,
  },
  itemSelected: {
    borderColor: colors.brand,
    backgroundColor: colors.brandSubtle,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.borderMd,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    borderColor: colors.brand,
    backgroundColor: colors.brand,
  },
  checkmark: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '700',
  },
  itemText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    flex: 1,
  },
  itemTextSelected: {
    color: colors.textPrimary,
  },
});
