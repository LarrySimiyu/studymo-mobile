import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StudyStackParamList } from '../../navigation/StudyStack';
import { studyPlansService } from '../../services/studyPlans';
import { StudyPlan, StudyPlanDay } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { NavHeader } from '../../components/NavHeader';

type Props = NativeStackScreenProps<StudyStackParamList, 'StudyPlanDetail'>;

export function StudyPlanDetailScreen({ route, navigation }: Props) {
  const { planId, title } = route.params;
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, [planId]);

  async function load() {
    setLoading(true);
    const { data } = await studyPlansService.getById(planId);
    if (data) setPlan(data);
    setLoading(false);
  }

  async function toggleDay(day: StudyPlanDay) {
    setTogglingId(day.id);
    if (day.completed) {
      const { data } = await studyPlansService.incompleteDay(planId, day.id);
      if (data) updateDay(data);
    } else {
      const { data } = await studyPlansService.completeDay(planId, day.id);
      if (data) updateDay(data);
    }
    setTogglingId(null);
  }

  function updateDay(updated: StudyPlanDay) {
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        dayEntries: prev.dayEntries?.map((d) => d.id === updated.id ? updated : d),
      };
    });
  }

  const days = plan?.dayEntries ?? [];
  const completedCount = days.filter((d) => d.completed).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <NavHeader
        title={title}
        onBack={() => navigation.goBack()}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : !plan ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Plan not found</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {/* Progress */}
          <View style={styles.progressCard}>
            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>Progress</Text>
              <Text style={styles.progressCount}>{completedCount} / {days.length} days</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: days.length > 0 ? `${(completedCount / days.length) * 100}%` : '0%' },
                ]}
              />
            </View>
            {plan.daysUntilTest !== undefined && (
              <Text style={styles.testDate}>
                Test date: {new Date(plan.testDate).toLocaleDateString()} · {plan.daysUntilTest}d left
              </Text>
            )}
          </View>

          {/* Day entries */}
          {days.map((day) => {
            let topics: string[] = [];
            try { topics = JSON.parse(day.topics) as string[]; } catch {}

            return (
              <View key={day.id} style={[styles.dayCard, day.completed && styles.dayCardDone]}>
                <View style={styles.dayHeader}>
                  <View>
                    <Text style={styles.dayLabel}>Day {day.dayNumber} · {new Date(day.date).toLocaleDateString()}</Text>
                    <Text style={styles.dayTitle}>{day.title}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => toggleDay(day)}
                    disabled={togglingId === day.id}
                    style={[styles.checkBtn, day.completed && styles.checkBtnDone]}
                  >
                    {togglingId === day.id
                      ? <ActivityIndicator size="small" color={colors.brand} />
                      : <Text style={[styles.checkIcon, day.completed && { color: '#fff' }]}>
                          {day.completed ? '✓' : '○'}
                        </Text>
                    }
                  </TouchableOpacity>
                </View>

                {topics.length > 0 && (
                  <View style={styles.topics}>
                    {topics.map((topic, i) => (
                      <View key={i} style={styles.topicPill}>
                        <Text style={styles.topicText}>{topic}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: fontSize.md, color: colors.textSecondary },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  progressCard: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textSecondary },
  progressCount: { fontSize: fontSize.sm, fontWeight: '700', color: colors.textPrimary },
  progressTrack: { height: 6, backgroundColor: colors.border, borderRadius: 3 },
  progressFill: { height: 6, backgroundColor: colors.brand, borderRadius: 3 },
  testDate: { fontSize: fontSize.xs, color: colors.textTertiary },
  dayCard: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  dayCardDone: { opacity: 0.65 },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  dayLabel: { fontSize: fontSize.xs, color: colors.textTertiary, marginBottom: 2 },
  dayTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },
  checkBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnDone: { backgroundColor: colors.brand },
  checkIcon: { fontSize: 16, color: colors.brand, fontWeight: '700' },
  topics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  topicPill: {
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  topicText: { fontSize: fontSize.xs, color: colors.textSecondary },
});
