import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StudyStackParamList } from '../../navigation/StudyStack';
import { practiceExamsService } from '../../services/practiceExams';
import { documentsService } from '../../services/documents';
import { PracticeExam, Document } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { countExamQuestions } from '../../utils/quiz';
import { NavHeader } from '../../components/NavHeader';
import { X, Plus } from 'lucide-react-native';

type Nav = NativeStackNavigationProp<StudyStackParamList, 'PracticeExams'>;

const QUESTION_TYPES = [
  { key: 'multiple_choice', label: 'Multiple Choice' },
  { key: 'short_answer', label: 'Short Answer' },
  { key: 'true_false', label: 'True / False' },
];

const DURATIONS = [
  { value: 10, label: '10 min' },
  { value: 25, label: '25 min' },
  { value: 45, label: '45 min' },
  { value: 60, label: '60 min' },
];


export function PracticeExamsScreen() {
  const navigation = useNavigation<Nav>();
  const [exams, setExams] = useState<PracticeExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Create form state
  const [title, setTitle] = useState('');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['multiple_choice', 'short_answer']);
  const [duration, setDuration] = useState(25);

  useFocusEffect(
    useCallback(() => {
      loadExams();
    }, [])
  );

  async function loadExams() {
    setLoading(true);
    const { data } = await practiceExamsService.getAll();
    if (data) setExams(data);
    setLoading(false);
  }

  async function openModal() {
    setShowModal(true);
    setDocsLoading(true);
    const { data } = await documentsService.getAll();
    if (data) setDocuments(data.filter((d) => d.status === 'complete'));
    setDocsLoading(false);
  }

  function closeModal() {
    setShowModal(false);
    setTitle('');
    setSelectedDocIds([]);
    setSelectedTypes(['multiple_choice', 'short_answer']);
    setDuration(25);
  }

  async function handleCreate() {
    if (!title.trim()) { Alert.alert('Title required'); return; }
    if (selectedDocIds.length === 0) { Alert.alert('Select at least one document'); return; }
    if (selectedTypes.length === 0) { Alert.alert('Select at least one question type'); return; }
    setCreating(true);
    const { data, error } = await practiceExamsService.create({
      title: title.trim(),
      documentIds: selectedDocIds,
      questionTypes: selectedTypes,
      durationMinutes: duration,
    });
    setCreating(false);
    if (error) { Alert.alert('Error', error); return; }
    closeModal();
    if (data) {
      setExams((prev) => [data, ...prev]);
    }
  }

  function toggleType(key: string) {
    setSelectedTypes((prev) =>
      prev.includes(key) ? prev.filter((t) => t !== key) : [...prev, key]
    );
  }

  function toggleDoc(id: string) {
    setSelectedDocIds((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  }

  async function handleDelete(exam: PracticeExam) {
    Alert.alert('Delete exam', `Delete "${exam.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await practiceExamsService.delete(exam.id);
          setExams((prev) => prev.filter((e) => e.id !== exam.id));
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <NavHeader
        title="Practice Exams"
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity onPress={openModal} style={styles.addBtn} hitSlop={8}>
            <Plus color="#fff" size={18} />
          </TouchableOpacity>
        }
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : exams.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>No practice exams yet</Text>
          <Text style={styles.emptyDesc}>Create an exam from your documents</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={openModal}>
            <Text style={styles.emptyBtnText}>Create Exam</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {exams.map((exam) => {
            const qCount = countExamQuestions(exam);
            return (
              <TouchableOpacity
                key={exam.id}
                style={styles.examCard}
                onPress={() => navigation.navigate('PracticeExamTake', { examId: exam.id, title: exam.title })}
                onLongPress={() => handleDelete(exam)}
                activeOpacity={0.7}
              >
                <Text style={styles.examTitle}>{exam.title}</Text>
                <Text style={styles.examMeta}>
                  {qCount > 0 ? `${qCount} questions` : 'Loading…'} · {new Date(exam.createdAt).toLocaleDateString()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Create Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Practice Exam</Text>
            <TouchableOpacity onPress={closeModal} hitSlop={8}>
              <X color={colors.textSecondary} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Midterm Review"
              placeholderTextColor={colors.textTertiary}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.fieldLabel}>Question Types</Text>
            <View style={styles.chipRow}>
              {QUESTION_TYPES.map((qt) => (
                <TouchableOpacity
                  key={qt.key}
                  style={[styles.chip, selectedTypes.includes(qt.key) && styles.chipActive]}
                  onPress={() => toggleType(qt.key)}
                >
                  <Text style={[styles.chipText, selectedTypes.includes(qt.key) && styles.chipTextActive]}>
                    {qt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Duration</Text>
            <View style={styles.chipRow}>
              {DURATIONS.map((d) => (
                <TouchableOpacity
                  key={d.value}
                  style={[styles.chip, duration === d.value && styles.chipActive]}
                  onPress={() => setDuration(d.value)}
                >
                  <Text style={[styles.chipText, duration === d.value && styles.chipTextActive]}>
                    {d.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Select Documents</Text>
            {docsLoading ? (
              <ActivityIndicator color={colors.brand} style={{ marginTop: spacing.md }} />
            ) : documents.length === 0 ? (
              <Text style={styles.emptyDesc}>No processed documents yet</Text>
            ) : (
              documents.map((doc) => (
                <TouchableOpacity
                  key={doc.id}
                  style={[styles.docRow, selectedDocIds.includes(doc.id) && styles.docRowActive]}
                  onPress={() => toggleDoc(doc.id)}
                >
                  <Text style={styles.docCheck}>{selectedDocIds.includes(doc.id) ? '✓' : '○'}</Text>
                  <Text style={styles.docTitle} numberOfLines={1}>{doc.title}</Text>
                </TouchableOpacity>
              ))
            )}

            <TouchableOpacity
              style={[styles.createBtn, creating && { opacity: 0.6 }]}
              onPress={handleCreate}
              disabled={creating}
            >
              {creating ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.createBtnText}>Generate Exam</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  addBtn: {
    backgroundColor: colors.brand,
    borderRadius: borderRadius.md,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.textPrimary },
  emptyDesc: { fontSize: fontSize.sm, color: colors.textSecondary },
  emptyBtn: {
    backgroundColor: colors.brand,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  emptyBtnText: { fontSize: fontSize.md, fontWeight: '600', color: '#fff' },
  list: { padding: spacing.lg, gap: spacing.md },
  examCard: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  examTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary, marginBottom: 4 },
  examMeta: { fontSize: fontSize.sm, color: colors.textSecondary },
  // Modal
  modal: { flex: 1, backgroundColor: colors.backgroundPrimary },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary },
  modalContent: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  fieldLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSize.md,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.borderMd,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  chipActive: { backgroundColor: colors.brandSubtle, borderColor: colors.brandBorder },
  chipText: { fontSize: fontSize.sm, color: colors.textSecondary },
  chipTextActive: { color: colors.brand, fontWeight: '600' },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  docRowActive: { borderColor: colors.brandBorder, backgroundColor: colors.brandSubtle },
  docCheck: { fontSize: fontSize.md, color: colors.brand, width: 20 },
  docTitle: { flex: 1, fontSize: fontSize.md, color: colors.textPrimary },
  createBtn: {
    backgroundColor: colors.brand,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  createBtnText: { fontSize: fontSize.md, fontWeight: '700', color: '#fff' },
});
