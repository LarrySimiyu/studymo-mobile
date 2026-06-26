import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Modal,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import { StudyStackParamList } from '../../navigation/StudyStack';
import { studyPlansService } from '../../services/studyPlans';
import { documentsService } from '../../services/documents';
import { StudyPlan, Document } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { NavHeader } from '../../components/NavHeader';
import { X, Plus } from 'lucide-react-native';

type Nav = NativeStackNavigationProp<StudyStackParamList, 'StudyPlans'>;

export function StudyPlansScreen() {
  const navigation = useNavigation<Nav>();
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form
  const [title, setTitle] = useState('');
  const [testDate, setTestDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadPlans();
    }, [])
  );

  async function loadPlans() {
    setLoading(true);
    const { data } = await studyPlansService.getAll();
    if (data) setPlans(data);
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
    setTestDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
  }

  function toggleDoc(id: string) {
    setSelectedDocIds((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  }

  async function handleCreate() {
    if (!title.trim()) { Alert.alert('Title required'); return; }
    if (selectedDocIds.length === 0) { Alert.alert('Select at least one document'); return; }
    setCreating(true);
    const { data, error } = await studyPlansService.create({
      title: title.trim(),
      testDate: testDate.toISOString().split('T')[0],
      documentIds: selectedDocIds,
    });
    setCreating(false);
    if (error) { Alert.alert('Error', error); return; }
    closeModal();
    if (data) setPlans((prev) => [data, ...prev]);
  }

  async function handleDelete(plan: StudyPlan) {
    Alert.alert('Delete plan', `Delete "${plan.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await studyPlansService.delete(plan.id);
          setPlans((prev) => prev.filter((p) => p.id !== plan.id));
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <NavHeader
        title="Study Plans"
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
      ) : plans.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>No study plans yet</Text>
          <Text style={styles.emptyDesc}>Create a plan from your documents and a test date</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={openModal}>
            <Text style={styles.emptyBtnText}>Create Plan</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {plans.map((plan) => {
            const testDateStr = new Date(plan.testDate).toLocaleDateString();
            return (
              <TouchableOpacity
                key={plan.id}
                style={styles.planCard}
                onPress={() => navigation.navigate('StudyPlanDetail', { planId: plan.id, title: plan.title })}
                onLongPress={() => handleDelete(plan)}
                activeOpacity={0.7}
              >
                <View style={styles.planCardRow}>
                  <Text style={styles.planTitle}>{plan.title}</Text>
                  {plan.active && <View style={styles.activeBadge}><Text style={styles.activeBadgeText}>Active</Text></View>}
                </View>
                <Text style={styles.planMeta}>
                  Test: {testDateStr}
                  {plan.daysUntilTest !== undefined ? ` · ${plan.daysUntilTest}d left` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Study Plan</Text>
            <TouchableOpacity onPress={closeModal} hitSlop={8}>
              <X color={colors.textSecondary} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.fieldLabel}>Plan Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Bio Final Prep"
              placeholderTextColor={colors.textTertiary}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.fieldLabel}>Test Date</Text>
            <TouchableOpacity
              style={styles.dateBtn}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateBtnText}>{testDate.toLocaleDateString()}</Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={testDate}
                mode="date"
                minimumDate={new Date()}
                onChange={(_, date) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (date) setTestDate(date);
                }}
              />
            )}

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
              {creating
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.createBtnText}>Generate Plan</Text>
              }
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
  planCard: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  planCardRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  planTitle: { flex: 1, fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },
  activeBadge: {
    backgroundColor: colors.brandSubtle,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  activeBadgeText: { fontSize: fontSize.xs, fontWeight: '600', color: colors.brand },
  planMeta: { fontSize: fontSize.sm, color: colors.textSecondary },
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
  fieldLabel: { fontSize: fontSize.sm, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.xs },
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
  dateBtn: {
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateBtnText: { fontSize: fontSize.md, color: colors.textPrimary },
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
