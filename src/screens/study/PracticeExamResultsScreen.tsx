import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StudyStackParamList } from '../../navigation/StudyStack';
import { ExamQuestion, GradingResult } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { NavHeader } from '../../components/NavHeader';
import { calcScore, getScoreMessage } from '../../utils/quiz';

type Props = NativeStackScreenProps<StudyStackParamList, 'PracticeExamResults'>;

export function PracticeExamResultsScreen({ route, navigation }: Props) {
  const { earnedPoints, totalPoints, questionsJson, answersJson, gradingJson } = route.params;

  const questions: ExamQuestion[] = JSON.parse(questionsJson);
  const answers: Record<number, string> = JSON.parse(answersJson);
  const grading: Record<number, GradingResult> = JSON.parse(gradingJson);

  const score = calcScore(earnedPoints, totalPoints);

  return (
    <SafeAreaView style={styles.safeArea}>
      <NavHeader
        title="Results"
        onBack={() => navigation.popToTop()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Score card */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreNumber}>{score}%</Text>
          <Text style={styles.scorePoints}>{earnedPoints} / {totalPoints} points</Text>
          <Text style={styles.scoreMsg}>{getScoreMessage(score)}</Text>
        </View>

        {/* Per-question breakdown */}
        <Text style={styles.sectionTitle}>Question Breakdown</Text>
        {questions.map((q) => {
          const result = grading[q.number];
          const userAnswer = answers[q.number];
          const isCorrect = result?.correct;
          const isPartial = !isCorrect && result?.partialCredit > 0;

          return (
            <View key={q.number} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <Text style={styles.questionNum}>Q{q.number}</Text>
                <View style={[
                  styles.badge,
                  isCorrect ? styles.badgeCorrect : isPartial ? styles.badgePartial : styles.badgeWrong,
                ]}>
                  <Text style={[
                    styles.badgeText,
                    isCorrect ? styles.badgeTextCorrect : isPartial ? styles.badgeTextPartial : styles.badgeTextWrong,
                  ]}>
                    {isCorrect ? 'Correct' : isPartial ? 'Partial' : 'Incorrect'}
                  </Text>
                </View>
              </View>

              <Text style={styles.questionText}>{q.question}</Text>

              {userAnswer ? (
                <View style={styles.answerRow}>
                  <Text style={styles.answerLabel}>Your answer:</Text>
                  <Text style={styles.answerText}>{userAnswer}</Text>
                </View>
              ) : (
                <Text style={styles.skipped}>Skipped</Text>
              )}

              {q.correctAnswer && !isCorrect && (
                <View style={styles.answerRow}>
                  <Text style={styles.answerLabel}>Correct answer:</Text>
                  <Text style={[styles.answerText, { color: colors.success }]}>{q.correctAnswer}</Text>
                </View>
              )}

              {result?.feedback ? (
                <Text style={styles.feedback}>{result.feedback}</Text>
              ) : null}
            </View>
          );
        })}

        <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.popToTop()}>
          <Text style={styles.doneBtnText}>Done</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md },
  scoreCard: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  scoreNumber: { fontSize: 56, fontWeight: '800', color: colors.brand },
  scorePoints: { fontSize: fontSize.md, color: colors.textSecondary, marginTop: spacing.xs },
  scoreMsg: { fontSize: fontSize.lg, fontWeight: '600', color: colors.textPrimary, marginTop: spacing.sm },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  questionCard: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  questionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  questionNum: { fontSize: fontSize.sm, fontWeight: '700', color: colors.textTertiary },
  badge: {
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeCorrect: { backgroundColor: 'rgba(34,197,94,0.15)' },
  badgePartial: { backgroundColor: 'rgba(245,158,11,0.15)' },
  badgeWrong: { backgroundColor: 'rgba(239,68,68,0.15)' },
  badgeText: { fontSize: fontSize.xs, fontWeight: '600' },
  badgeTextCorrect: { color: colors.success },
  badgeTextPartial: { color: colors.warning },
  badgeTextWrong: { color: colors.error },
  questionText: { fontSize: fontSize.sm, color: colors.textPrimary, lineHeight: 20 },
  answerRow: { gap: 2 },
  answerLabel: { fontSize: fontSize.xs, color: colors.textTertiary, fontWeight: '600' },
  answerText: { fontSize: fontSize.sm, color: colors.textPrimary },
  skipped: { fontSize: fontSize.sm, color: colors.textTertiary, fontStyle: 'italic' },
  feedback: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    lineHeight: 20,
  },
  doneBtn: {
    backgroundColor: colors.brand,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  doneBtnText: { fontSize: fontSize.md, fontWeight: '700', color: '#fff' },
});
