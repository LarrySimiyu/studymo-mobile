import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, spacing, fontSize } from '../../theme';
import { AppButton } from '../../components/AppButton';

export const ONBOARDING_COMPLETE_KEY = '@onboarding_complete';

interface OnboardingScreenProps {
  onFinish: () => void;
}

const STEPS = [
  {
    title: 'Welcome to Your App',
    description: 'Discover how AI can transform the way you work every day.',
    icon: '✦',
  },
  {
    title: 'Powerful AI Tools',
    description: 'Access Claude-powered features built to help you move faster.',
    icon: '⚡',
  },
  {
    title: 'Get Started Today',
    description: 'Join thousands of users already saving hours every week.',
    icon: '🚀',
  },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function OnboardingScreen({ onFinish }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);

  async function handleFinish() {
    // Mark onboarding as completed so it never shows again
    await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
    onFinish();
  }

  function handleNext() {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  }

  const current = STEPS[step]!;

  return (
    <View style={styles.container}>
      {/* Skip button */}
      <TouchableOpacity style={styles.skip} onPress={handleFinish}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.icon}>{current.icon}</Text>
        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.description}>{current.description}</Text>
      </View>

      {/* Progress dots */}
      <View style={styles.dots}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === step && styles.dotActive]}
          />
        ))}
      </View>

      {/* Continue button */}
      <AppButton
        title={step === STEPS.length - 1 ? 'Get Started' : 'Continue'}
        onPress={handleNext}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
    padding: spacing.lg,
  },
  skip: {
    alignSelf: 'flex-end',
    paddingVertical: spacing.sm,
  },
  skipText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  icon: {
    fontSize: 72,
    color: colors.accentPrimary,
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  description: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: fontSize.md * 1.6,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.textSecondary,
  },
  dotActive: {
    backgroundColor: colors.accentPrimary,
    width: 24,
  },
  button: {
    marginBottom: spacing.lg,
  },
});
