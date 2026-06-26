import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { quizzesService } from '../../services/documents';
import { Quiz } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { parseQuizQuestions, type QuizQuestion } from '../../utils/quiz';

// ─── Question type selector ───────────────────────────────────────────────────

const ALL_TYPES = [
  { value: 'multiple_choice', label: 'Multiple Choice' },
  { value: 'short_answer', label: 'Short Answer' },
  { value: 'true_false', label: 'True / False' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function MultipleChoiceOptions({
  options,
  selected,
  correctAnswer,
  revealed,
  onSelect,
}: {
  options: string[];
  selected: string | null;
  correctAnswer: string;
  revealed: boolean;
  onSelect: (opt: string) => void;
}) {
  return (
    <View style={mc.list}>
      {options.map((opt) => {
        const isSelected = selected === opt;
        const isCorrect = opt === correctAnswer;

        let optStyle = mc.option;
        let textStyle = mc.optionText;

        if (revealed) {
          if (isCorrect) {
            optStyle = { ...mc.option, ...mc.optionCorrect };
            textStyle = { ...mc.optionText, ...mc.optionTextRevealed };
          } else if (isSelected && !isCorrect) {
            optStyle = { ...mc.option, ...mc.optionWrong };
            textStyle = { ...mc.optionText, ...mc.optionTextRevealed };
          }
        } else if (isSelected) {
          optStyle = { ...mc.option, ...mc.optionSelected };
          textStyle = { ...mc.optionText, ...mc.optionTextSelected };
        }

        return (
          <TouchableOpacity
            key={opt}
            style={optStyle}
            onPress={() => !revealed && onSelect(opt)}
            activeOpacity={revealed ? 1 : 0.7}
          >
            <Text style={textStyle}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const mc = StyleSheet.create({
  list: { gap: spacing.sm },
  option: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.borderMd,
    backgroundColor: colors.backgroundInput,
  },
  optionSelected: {
    borderColor: colors.brand,
    backgroundColor: colors.brandSubtle,
  },
  optionCorrect: {
    borderColor: '#166534',
    backgroundColor: 'rgba(22,101,52,0.2)',
  },
  optionWrong: {
    borderColor: '#7f1d1d',
    backgroundColor: 'rgba(127,29,29,0.2)',
  },
  optionText: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: colors.textPrimary,
  },
  optionTextRevealed: {
    color: colors.textPrimary,
  },
});

// ─── QuizRunner ───────────────────────────────────────────────────────────────

function QuizRunner({
  quiz,
  documentId,
  onRetake,
}: {
  quiz: Quiz;
  documentId: string;
  onRetake: () => void;
}) {
  const questions = parseQuizQuestions(quiz.questions);
  const [started, setStarted] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [shortAnswer, setShortAnswer] = useState('');
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(0);

  const q = questions[qIndex];
  const isLast = qIndex === questions.length - 1;
  const hasAnswer = selected !== null || (q?.type === 'short_answer' && shortAnswer.trim().length > 0);

  function handleSelect(answer: string) {
    setSelected(answer);
    setAnswers((prev) => ({ ...prev, [qIndex]: answer }));
    setRevealed(true);
  }

  function handleShortAnswerSubmit() {
    const val = shortAnswer.trim();
    if (!val) return;
    setSelected(val);
    setAnswers((prev) => ({ ...prev, [qIndex]: val }));
    setRevealed(true);
  }

  function next() {
    if (isLast) {
      const correct = questions.filter(
        (question, i) => answers[i] === question.correctAnswer
      ).length;
      const pct = Math.round((correct / questions.length) * 100);
      setScore(correct);
      setDone(true);
      // Submit attempt (non-blocking)
      quizzesService
        .submitAttempt(quiz.id, pct, answers)
        .catch(() => {});
    } else {
      setQIndex((i) => i + 1);
      setSelected(null);
      setShortAnswer('');
      setRevealed(false);
    }
  }

  function skip() {
    next();
  }

  function retake() {
    setStarted(false);
    setQIndex(0);
    setSelected(null);
    setShortAnswer('');
    setAnswers({});
    setRevealed(false);
    setDone(false);
    setScore(0);
    onRetake();
  }

  // ── Start screen ────────────────────────────────────────────────────────────
  if (!started) {
    return (
      <View style={runner.center}>
        <View style={runner.startIcon}>
          <Text style={runner.startEmoji}>?</Text>
        </View>
        <Text style={runner.startTitle}>{quiz.title}</Text>
        <Text style={runner.startCount}>{questions.length} Questions</Text>
        <TouchableOpacity style={runner.startButton} onPress={() => setStarted(true)} activeOpacity={0.85}>
          <Text style={runner.startButtonText}>Start Quiz</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Results screen ──────────────────────────────────────────────────────────
  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <View style={runner.center}>
        <Text style={runner.scoreFraction}>{score} / {questions.length}</Text>
        <Text style={runner.scorePct}>{pct}%</Text>
        <Text style={runner.scoreMessage}>
          {pct >= 80 ? 'Great job! 🎉' : 'Keep studying! 📚'}
        </Text>
        <TouchableOpacity style={runner.retakeButton} onPress={retake} activeOpacity={0.85}>
          <Text style={runner.retakeButtonText}>Retake Quiz</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Question screen ─────────────────────────────────────────────────────────
  if (!q) return null;
  const progress = (qIndex + 1) / questions.length;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={runner.questionContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Progress */}
        <View style={runner.progressRow}>
          <View style={runner.progressTrack}>
            <View style={[runner.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={runner.progressLabel}>{qIndex + 1} / {questions.length}</Text>
        </View>

        {/* Question text */}
        <Text style={runner.questionText}>{q.question}</Text>

        {/* Question input by type */}
        {q.type === 'multiple_choice' && (
          <MultipleChoiceOptions
            options={q.options ?? []}
            selected={selected}
            correctAnswer={q.correctAnswer}
            revealed={revealed}
            onSelect={handleSelect}
          />
        )}

        {q.type === 'true_false' && (
          <View style={runner.tfRow}>
            {['True', 'False'].map((opt) => {
              const isSelected = selected === opt;
              const isCorrect = opt === q.correctAnswer;
              let style = runner.tfButton;
              if (revealed && isCorrect) style = { ...runner.tfButton, ...runner.tfCorrect };
              else if (revealed && isSelected && !isCorrect) style = { ...runner.tfButton, ...runner.tfWrong };
              else if (isSelected) style = { ...runner.tfButton, ...runner.tfSelected };
              return (
                <TouchableOpacity
                  key={opt}
                  style={style}
                  onPress={() => !revealed && handleSelect(opt)}
                  activeOpacity={revealed ? 1 : 0.7}
                >
                  <Text style={[runner.tfText, isSelected && !revealed && runner.tfTextSelected]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {q.type === 'short_answer' && (
          <View>
            <TextInput
              style={[runner.shortInput, revealed && runner.shortInputRevealed]}
              placeholder="Type your answer…"
              placeholderTextColor={colors.textTertiary}
              value={shortAnswer}
              onChangeText={setShortAnswer}
              editable={!revealed}
              multiline
              onSubmitEditing={handleShortAnswerSubmit}
              returnKeyType="done"
            />
            {!revealed && shortAnswer.trim().length > 0 && (
              <TouchableOpacity style={runner.submitShort} onPress={handleShortAnswerSubmit} activeOpacity={0.85}>
                <Text style={runner.submitShortText}>Submit Answer</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Reveal box */}
        {revealed && (
          <View style={runner.reveal}>
            <Text style={runner.revealLabel}>Expected answer</Text>
            <Text style={runner.revealAnswer}>{q.correctAnswer}</Text>
            {q.explanation ? (
              <Text style={runner.revealExplanation}>{q.explanation}</Text>
            ) : null}
          </View>
        )}

        {/* Action buttons */}
        <View style={runner.actions}>
          {!hasAnswer && (
            <TouchableOpacity style={runner.skipButton} onPress={skip} activeOpacity={0.7}>
              <Text style={runner.skipText}>Skip</Text>
            </TouchableOpacity>
          )}
          {hasAnswer && (
            <TouchableOpacity style={runner.nextButton} onPress={next} activeOpacity={0.85}>
              <Text style={runner.nextText}>{isLast ? 'See Results' : 'Next'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const runner = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  startIcon: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: colors.brandSubtle,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  startEmoji: { fontSize: 28, color: colors.brand, fontWeight: '700' },
  startTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.xs },
  startCount: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.xl },
  startButton: {
    height: 52, paddingHorizontal: spacing.xxl,
    backgroundColor: colors.brand, borderRadius: borderRadius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  startButtonText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
  scoreFraction: { fontSize: 48, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm },
  scorePct: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.brand, marginBottom: spacing.md },
  scoreMessage: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.xl },
  retakeButton: {
    height: 52, paddingHorizontal: spacing.xxl,
    backgroundColor: colors.brand, borderRadius: borderRadius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  retakeButtonText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
  questionContent: { padding: spacing.lg, paddingBottom: spacing.xxl },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl },
  progressTrack: { flex: 1, height: 4, backgroundColor: colors.border, borderRadius: borderRadius.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.brand, borderRadius: borderRadius.full },
  progressLabel: { fontSize: fontSize.sm, color: colors.textSecondary, fontWeight: '500', minWidth: 40, textAlign: 'right' },
  questionText: { fontSize: fontSize.lg, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.xl, lineHeight: fontSize.lg * 1.4 },
  tfRow: { flexDirection: 'row', gap: spacing.md },
  tfButton: {
    flex: 1, height: 52, borderRadius: borderRadius.md,
    borderWidth: 1, borderColor: colors.borderMd,
    backgroundColor: colors.backgroundInput,
    alignItems: 'center', justifyContent: 'center',
  },
  tfSelected: { borderColor: colors.brand, backgroundColor: colors.brandSubtle },
  tfCorrect: { borderColor: '#166534', backgroundColor: 'rgba(22,101,52,0.2)' },
  tfWrong: { borderColor: '#7f1d1d', backgroundColor: 'rgba(127,29,29,0.2)' },
  tfText: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },
  tfTextSelected: { color: colors.textPrimary },
  shortInput: {
    minHeight: 100, backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.borderMd,
    padding: spacing.md, color: colors.textPrimary, fontSize: fontSize.md,
    textAlignVertical: 'top',
  },
  shortInputRevealed: { opacity: 0.5 },
  submitShort: {
    marginTop: spacing.sm, height: 48,
    backgroundColor: colors.backgroundSecondary, borderRadius: borderRadius.md,
    borderWidth: 1, borderColor: colors.borderMd,
    alignItems: 'center', justifyContent: 'center',
  },
  submitShortText: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },
  reveal: {
    marginTop: spacing.lg, padding: spacing.md,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.borderMd,
  },
  revealLabel: { fontSize: fontSize.xs, fontWeight: '600', color: colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: spacing.xs },
  revealAnswer: { fontSize: fontSize.md, fontWeight: '700', color: colors.success, marginBottom: spacing.xs },
  revealExplanation: { fontSize: fontSize.sm, color: colors.textSecondary, lineHeight: fontSize.sm * 1.5 },
  actions: { marginTop: spacing.xl, gap: spacing.sm },
  skipButton: {
    height: 52, borderRadius: borderRadius.md,
    borderWidth: 1, borderColor: colors.borderMd,
    alignItems: 'center', justifyContent: 'center',
  },
  skipText: { fontSize: fontSize.md, fontWeight: '600', color: colors.textSecondary },
  nextButton: {
    height: 52, backgroundColor: colors.brand,
    borderRadius: borderRadius.md, alignItems: 'center', justifyContent: 'center',
  },
  nextText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
});

// ─── QuizTab (main export) ────────────────────────────────────────────────────

const QUESTION_TYPES = [
  { value: 'multiple_choice', label: 'Multiple Choice' },
  { value: 'short_answer', label: 'Short Answer' },
  { value: 'true_false', label: 'True / False' },
];

interface Props {
  documentId: string;
}

export function QuizTab({ documentId }: Props) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState(['multiple_choice', 'short_answer']);

  useEffect(() => {
    fetchQuiz();
  }, [documentId]);

  async function fetchQuiz() {
    setLoading(true);
    const { data } = await quizzesService.getByDocument(documentId);
    setQuiz(data ?? null);
    setLoading(false);
  }

  async function generate() {
    setGenerating(true);
    const { data } = await quizzesService.generate(documentId, selectedTypes);
    if (data) setQuiz(data);
    setGenerating(false);
  }

  function toggleType(value: string) {
    setSelectedTypes((prev) =>
      prev.includes(value) ? prev.filter((t) => t !== value) : [...prev, value]
    );
  }

  if (loading) {
    return (
      <View style={qt.center}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  if (!quiz) {
    return (
      <ScrollView contentContainerStyle={qt.emptyContent}>
        <View style={qt.emptyIcon}>
          <Text style={qt.emptyIconText}>?</Text>
        </View>
        <Text style={qt.emptyTitle}>Generate Quiz</Text>
        <Text style={qt.emptySubtitle}>
          Select question types then generate a short quiz to test your understanding.
        </Text>

        <View style={qt.typeRow}>
          {QUESTION_TYPES.map((t) => {
            const active = selectedTypes.includes(t.value);
            return (
              <TouchableOpacity
                key={t.value}
                style={[qt.typeChip, active && qt.typeChipActive]}
                onPress={() => toggleType(t.value)}
                activeOpacity={0.7}
              >
                <Text style={[qt.typeChipText, active && qt.typeChipTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[qt.generateButton, (generating || selectedTypes.length === 0) && qt.generateButtonDisabled]}
          onPress={generate}
          disabled={generating || selectedTypes.length === 0}
          activeOpacity={0.85}
        >
          {generating ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={qt.generateButtonText}>Generate Quiz</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return <QuizRunner quiz={quiz} documentId={documentId} onRetake={fetchQuiz} />;
}

const qt = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyIcon: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(59,130,246,0.12)',
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg,
  },
  emptyIconText: { fontSize: 28, fontWeight: '700', color: '#3B82F6' },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm, textAlign: 'center' },
  emptySubtitle: { fontSize: fontSize.md, color: colors.textSecondary, textAlign: 'center', lineHeight: fontSize.md * 1.5, marginBottom: spacing.xl },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center', marginBottom: spacing.xl },
  typeChip: {
    paddingVertical: spacing.sm, paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.borderMd,
    backgroundColor: 'transparent',
  },
  typeChipActive: { borderColor: colors.brand, backgroundColor: colors.brandSubtle },
  typeChipText: { fontSize: fontSize.sm, fontWeight: '500', color: colors.textSecondary },
  typeChipTextActive: { color: colors.brand },
  generateButton: {
    height: 52, paddingHorizontal: spacing.xxl,
    backgroundColor: colors.brand, borderRadius: borderRadius.md,
    alignItems: 'center', justifyContent: 'center', minWidth: 200,
  },
  generateButtonDisabled: { opacity: 0.4 },
  generateButtonText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
});
