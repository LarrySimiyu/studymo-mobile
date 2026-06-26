import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { StepLayout } from '../StepLayout';
import { colors, spacing, fontSize, borderRadius } from '../../../theme';

const PRESET_SUBJECTS = [
  'Mathematics', 'Biology', 'Chemistry', 'Physics', 'History',
  'English/Literature', 'Computer Science', 'Economics', 'Psychology',
  'Law', 'Medicine/Nursing', 'Engineering', 'Coding', 'Personal Finance',
  'Language Learning', 'Business', 'Design', 'Marketing', 'Philosophy',
  'Music Theory',
];

interface Props {
  value: string[];
  onNext: (value: string[]) => void;
  onBack: () => void;
  stepIndex: number;
  totalSteps: number;
}

export function StepSubjects({ value, onNext, onBack, stepIndex, totalSteps }: Props) {
  const [selected, setSelected] = useState<string[]>(value);
  const [customInput, setCustomInput] = useState('');

  function toggle(subject: string) {
    setSelected((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  }

  function addCustom() {
    const trimmed = customInput.trim();
    if (trimmed && !selected.includes(trimmed)) {
      setSelected((prev) => [...prev, trimmed]);
    }
    setCustomInput('');
  }

  return (
    <StepLayout
      step={stepIndex}
      totalSteps={totalSteps}
      title="What are you studying?"
      subtitle="Select all that apply. You can add custom subjects too."
      onBack={onBack}
      onNext={() => onNext(selected)}
      nextDisabled={selected.length === 0}
    >
      <View style={styles.chips}>
        {PRESET_SUBJECTS.map((subject) => (
          <TouchableOpacity
            key={subject}
            style={[styles.chip, selected.includes(subject) && styles.chipSelected]}
            onPress={() => toggle(subject)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, selected.includes(subject) && styles.chipTextSelected]}>
              {subject}
            </Text>
          </TouchableOpacity>
        ))}
        {/* Custom subjects added by user */}
        {selected
          .filter((s) => !PRESET_SUBJECTS.includes(s))
          .map((subject) => (
            <TouchableOpacity
              key={subject}
              style={[styles.chip, styles.chipSelected]}
              onPress={() => toggle(subject)}
              activeOpacity={0.7}
            >
              <Text style={[styles.chipText, styles.chipTextSelected]}>{subject} ×</Text>
            </TouchableOpacity>
          ))}
      </View>

      <View style={styles.customRow}>
        <TextInput
          style={styles.customInput}
          placeholder="Add a subject..."
          placeholderTextColor={colors.textTertiary}
          value={customInput}
          onChangeText={setCustomInput}
          onSubmitEditing={addCustom}
          returnKeyType="done"
        />
        {customInput.trim().length > 0 && (
          <TouchableOpacity style={styles.addButton} onPress={addCustom}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        )}
      </View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.borderMd,
    backgroundColor: colors.backgroundSecondary,
  },
  chipSelected: {
    borderColor: colors.brand,
    backgroundColor: colors.brandSubtle,
  },
  chipText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: colors.textPrimary,
  },
  customRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  customInput: {
    flex: 1,
    height: 48,
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderMd,
    paddingHorizontal: spacing.md,
    color: colors.textPrimary,
    fontSize: fontSize.md,
  },
  addButton: {
    height: 48,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderMd,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
