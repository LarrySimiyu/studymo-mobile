import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StudyStackParamList } from '../../navigation/StudyStack';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { FileText, CalendarDays, CheckSquare, Timer, ChevronRight } from 'lucide-react-native';

type Nav = NativeStackNavigationProp<StudyStackParamList, 'StudyHub'>;

const CARDS = [
  {
    key: 'PracticeExams' as const,
    Icon: FileText,
    title: 'Practice Exams',
    desc: 'Timed exams across multiple documents with AI grading',
  },
  {
    key: 'StudyPlans' as const,
    Icon: CalendarDays,
    title: 'Study Plans',
    desc: 'AI-generated day-by-day schedules for upcoming tests',
  },
  {
    key: 'Tasks' as const,
    Icon: CheckSquare,
    title: 'Tasks',
    desc: 'Track your to-dos with due dates',
  },
  {
    key: 'Timer' as const,
    Icon: Timer,
    title: 'Study Timer',
    desc: 'Pomodoro sessions to stay focused',
  },
];

export function StudyHubScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Study</Text>
        <Text style={styles.subtitle}>Tools to sharpen your understanding</Text>

        {CARDS.map((card) => (
          <TouchableOpacity
            key={card.key}
            style={styles.card}
            onPress={() => navigation.navigate(card.key)}
            activeOpacity={0.7}
          >
            <View style={styles.cardIconWrap}>
              <card.Icon color={colors.brand} size={22} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardDesc}>{card.desc}</Text>
            </View>
            <ChevronRight color={colors.textTertiary} size={20} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  container: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  cardIconWrap: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.brandSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: { flex: 1 },
  cardTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
