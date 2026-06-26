import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StudyStackParamList } from '../../navigation/StudyStack';
import { practiceExamsService } from '../../services/practiceExams';
import { ExamContent, ExamQuestion, GradingResult, PracticeExam } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { parseExamContent, flattenExamQuestions, calcScore } from '../../utils/quiz';
import { formatTime } from '../../utils/time';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react-native';

type Props = NativeStackScreenProps<StudyStackParamList, 'PracticeExamTake'>;

export function PracticeExamTakeScreen({ route, navigation }: Props) {
  const { examId, title } = route.params;
  const [exam, setExam] = useState<PracticeExam | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Timer
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const saveRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    load();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (saveRef.current) clearInterval(saveRef.current);
    };
  }, []);

  async function load() {
    const { data } = await practiceExamsService.getById(examId);
    if (!data) { setLoading(false); return; }
    setExam(data);
    const content = parseExamContent(data);
    if (content) {
      setQuestions(flattenExamQuestions(content));
      setTimeLeft(content.estimatedMinutes * 60);
    }
    // restore saved progress
    const { data: progress } = await practiceExamsService.getProgress(examId);
    if (progress?.answers) setAnswers(progress.answers);
    setLoading(false);
  }

  function startTimer() {
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          handleSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    saveRef.current = setInterval(() => {
      practiceExamsService.saveProgress(examId, answers).catch(() => {});
    }, 30000);
  }

  function handleStart() {
    setStarted(true);
    startTimer();
  }

  const q = questions[currentIndex];
  const totalPoints = questions.reduce((s, q) => s + q.points, 0);

  async function handleSubmit() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (saveRef.current) clearInterval(saveRef.current);

    setSubmitting(true);

    // Grade short answers in parallel
    const gradingResults: Record<number, GradingResult> = {};
    const gradePromises = questions.map(async (q) => {
      const userAnswer = answers[q.number] ?? '';
      if (q.type === 'short_answer' && userAnswer && q.correctAnswer) {
        const { data } = await practiceExamsService.gradeAnswer({
          question: q.question,
          correctAnswer: q.correctAnswer,
          userAnswer,
        });
        gradingResults[q.number] = data ?? { correct: false, partialCredit: 0, feedback: '' };
      } else if (q.type === 'multiple_choice' || q.type === 'true_false') {
        const correct = userAnswer.toLowerCase() === (q.correctAnswer ?? '').toLowerCase();
        gradingResults[q.number] = { correct, partialCredit: correct ? 1 : 0, feedback: '' };
      } else {
        gradingResults[q.number] = { correct: false, partialCredit: 0, feedback: '' };
      }
    });
    await Promise.all(gradePromises);

    let earnedPoints = 0;
    questions.forEach((q) => {
      const result = gradingResults[q.number];
      if (result) earnedPoints += Math.round(q.points * result.partialCredit);
    });
    const score = calcScore(earnedPoints, totalPoints);

    // Submit attempt (non-blocking after nav)
    practiceExamsService.submitAttempt(examId, {
      score,
      earnedPoints,
      totalPoints,
      answers,
      results: gradingResults,
    }).catch(() => {});

    setSubmitting(false);
    navigation.replace('PracticeExamResults', {
      examId,
      earnedPoints,
      totalPoints,
      questionsJson: JSON.stringify(questions),
      answersJson: JSON.stringify(answers),
      gradingJson: JSON.stringify(gradingResults),
    });
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      </SafeAreaView>
    );
  }

  if (!started) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft color={colors.textPrimary} size={22} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
          <View style={styles.backBtn} />
        </View>
        <View style={styles.center}>
          <Text style={styles.startTitle}>{title}</Text>
          <Text style={styles.startMeta}>{questions.length} questions · {formatTime(timeLeft)}</Text>
          <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
            <Text style={styles.startBtnText}>Start Exam</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header with timer */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => Alert.alert('Abandon exam?', 'Your progress will be lost.', [
            { text: 'Continue', style: 'cancel' },
            { text: 'Abandon', style: 'destructive', onPress: () => navigation.goBack() },
          ])}
          style={styles.backBtn}
        >
          <ArrowLeft color={colors.textPrimary} size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{currentIndex + 1} / {questions.length}</Text>
        <Text style={[styles.timer, timeLeft < 300 && { color: colors.error }]}>
          {formatTime(timeLeft)}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${((currentIndex + 1) / questions.length) * 100}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.questionContent}>
        <Text style={styles.questionType}>{q.type.replace('_', ' ').toUpperCase()} · {q.points} pt{q.points !== 1 ? 's' : ''}</Text>
        <Text style={styles.questionText}>{q.question}</Text>

        {q.type === 'multiple_choice' && q.options && (
          <View style={styles.options}>
            {q.options.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.option, answers[q.number] === opt && styles.optionSelected]}
                onPress={() => setAnswers((prev) => ({ ...prev, [q.number]: opt }))}
              >
                <Text style={[styles.optionText, answers[q.number] === opt && styles.optionTextSelected]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {q.type === 'true_false' && (
          <View style={styles.tfRow}>
            {['True', 'False'].map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.tfBtn, answers[q.number] === v && styles.tfBtnSelected]}
                onPress={() => setAnswers((prev) => ({ ...prev, [q.number]: v }))}
              >
                <Text style={[styles.tfText, answers[q.number] === v && styles.tfTextSelected]}>{v}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {q.type === 'short_answer' && (
          <TextInput
            style={styles.shortInput}
            placeholder="Your answer…"
            placeholderTextColor={colors.textTertiary}
            multiline
            value={answers[q.number] ?? ''}
            onChangeText={(t) => setAnswers((prev) => ({ ...prev, [q.number]: t }))}
          />
        )}
      </ScrollView>

      {/* Nav buttons */}
      <View style={styles.navRow}>
        <TouchableOpacity
          style={[styles.navBtn, currentIndex === 0 && { opacity: 0.4 }]}
          onPress={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
        >
          <ChevronLeft color={colors.textPrimary} size={18} />
          <Text style={styles.navBtnText}>Prev</Text>
        </TouchableOpacity>

        {currentIndex < questions.length - 1 ? (
          <TouchableOpacity style={styles.navBtnPrimary} onPress={() => setCurrentIndex((i) => i + 1)}>
            <Text style={styles.navBtnPrimaryText}>Next</Text>
            <ChevronRight color="#fff" size={18} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.navBtnPrimary, submitting && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={styles.navBtnPrimaryText}>Submit</Text>
            }
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.lg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  backBtn: { width: 40, justifyContent: 'center' },
  headerTitle: {
    flex: 1,
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  timer: { fontSize: fontSize.md, fontWeight: '700', color: colors.textPrimary },
  progressTrack: { height: 3, backgroundColor: colors.border, marginHorizontal: spacing.lg },
  progressFill: { height: 3, backgroundColor: colors.brand },
  questionContent: { padding: spacing.lg, paddingBottom: spacing.xxl },
  questionType: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  questionText: {
    fontSize: fontSize.lg,
    fontWeight: '500',
    color: colors.textPrimary,
    lineHeight: 28,
    marginBottom: spacing.xl,
  },
  options: { gap: spacing.sm },
  option: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: { borderColor: colors.brandBorder, backgroundColor: colors.brandSubtle },
  optionText: { fontSize: fontSize.md, color: colors.textPrimary },
  optionTextSelected: { color: colors.brand, fontWeight: '600' },
  tfRow: { flexDirection: 'row', gap: spacing.md },
  tfBtn: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  tfBtnSelected: { borderColor: colors.brandBorder, backgroundColor: colors.brandSubtle },
  tfText: { fontSize: fontSize.md, fontWeight: '500', color: colors.textPrimary },
  tfTextSelected: { color: colors.brand, fontWeight: '700' },
  shortInput: {
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: fontSize.md,
    color: colors.textPrimary,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  navRow: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navBtnText: { fontSize: fontSize.md, fontWeight: '500', color: colors.textPrimary },
  navBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.brand,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navBtnPrimaryText: { fontSize: fontSize.md, fontWeight: '700', color: '#fff' },
  startTitle: { fontSize: fontSize.xl, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  startMeta: { fontSize: fontSize.md, color: colors.textSecondary },
  startBtn: {
    backgroundColor: colors.brand,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
  },
  startBtnText: { fontSize: fontSize.md, fontWeight: '700', color: '#fff' },
});
