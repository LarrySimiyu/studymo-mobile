import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { AppButton } from '../../components/AppButton';
import { colors, spacing, fontSize } from '../../theme';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Welcome'>;
};

export function WelcomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>studymo</Text>
        <Text style={styles.title}>Study smarter,{'\n'}not harder</Text>
        <Text style={styles.subtitle}>
          Upload your notes, textbooks, and lectures. Get AI-generated flashcards, quizzes, and a personal tutor — instantly.
        </Text>
      </View>

      <View style={styles.buttons}>
        <AppButton
          title="Get started"
          onPress={() => navigation.navigate('SignUp')}
        />
        <AppButton
          title="Sign in"
          variant="outline"
          onPress={() => navigation.navigate('SignIn')}
          style={styles.signInButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.brand,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: spacing.xxl,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.md,
    lineHeight: fontSize.xxl * 1.2,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: fontSize.md * 1.6,
    paddingHorizontal: spacing.lg,
  },
  buttons: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  signInButton: {
    marginTop: spacing.xs,
  },
});
