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
import { tasksService } from '../../services/tasks';
import { Task } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { NavHeader } from '../../components/NavHeader';
import { X, Plus } from 'lucide-react-native';

type Nav = NativeStackNavigationProp<StudyStackParamList, 'Tasks'>;

export function TasksScreen() {
  const navigation = useNavigation<Nav>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [hideCompleted, setHideCompleted] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [])
  );

  async function loadTasks() {
    setLoading(true);
    const { data } = await tasksService.getAll();
    if (data) setTasks(data);
    setLoading(false);
  }

  function closeModal() {
    setShowModal(false);
    setTitle('');
    setDueDate(null);
  }

  async function handleCreate() {
    if (!title.trim()) { Alert.alert('Title required'); return; }
    setCreating(true);
    const { data, error } = await tasksService.create({
      title: title.trim(),
      dueDate: dueDate ? dueDate.toISOString().split('T')[0] : undefined,
    });
    setCreating(false);
    if (error) { Alert.alert('Error', error); return; }
    closeModal();
    if (data) setTasks((prev) => [data, ...prev]);
  }

  async function toggleComplete(task: Task) {
    const { data } = await tasksService.update(task.id, { completed: !task.completed });
    if (data) setTasks((prev) => prev.map((t) => t.id === task.id ? data : t));
  }

  async function handleDelete(task: Task) {
    Alert.alert('Delete task', `Delete "${task.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await tasksService.delete(task.id);
          setTasks((prev) => prev.filter((t) => t.id !== task.id));
        },
      },
    ]);
  }

  const visibleTasks = hideCompleted ? tasks.filter((t) => !t.completed) : tasks;
  const pendingCount = tasks.filter((t) => !t.completed).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <NavHeader
        title="Tasks"
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity onPress={() => setShowModal(true)} style={styles.addBtn} hitSlop={8}>
            <Plus color="#fff" size={18} />
          </TouchableOpacity>
        }
      />

      {/* Filter toggle */}
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>{pendingCount} pending</Text>
        <TouchableOpacity onPress={() => setHideCompleted((v) => !v)}>
          <Text style={styles.filterToggle}>{hideCompleted ? 'Show all' : 'Hide completed'}</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : visibleTasks.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>{hideCompleted ? 'No pending tasks' : 'No tasks yet'}</Text>
          <Text style={styles.emptyDesc}>Add a task to stay organized</Text>
          {!hideCompleted && (
            <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowModal(true)}>
              <Text style={styles.emptyBtnText}>Add Task</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {visibleTasks.map((task) => (
            <TouchableOpacity
              key={task.id}
              style={styles.taskRow}
              onLongPress={() => handleDelete(task)}
              activeOpacity={0.7}
            >
              <TouchableOpacity
                onPress={() => toggleComplete(task)}
                style={[styles.checkBtn, task.completed && styles.checkBtnDone]}
              >
                {task.completed && <Text style={styles.checkIcon}>✓</Text>}
              </TouchableOpacity>
              <View style={styles.taskInfo}>
                <Text style={[styles.taskTitle, task.completed && styles.taskTitleDone]}>
                  {task.title}
                </Text>
                {task.dueDate && (
                  <Text style={styles.taskDue}>
                    Due {new Date(task.dueDate).toLocaleDateString()}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Create Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="formSheet">
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Task</Text>
            <TouchableOpacity onPress={closeModal} hitSlop={8}>
              <X color={colors.textSecondary} size={20} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.fieldLabel}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="Task title"
              placeholderTextColor={colors.textTertiary}
              value={title}
              onChangeText={setTitle}
              autoFocus
            />

            <Text style={styles.fieldLabel}>Due Date (optional)</Text>
            <TouchableOpacity
              style={styles.dateBtn}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateBtnText}>
                {dueDate ? dueDate.toLocaleDateString() : 'No due date'}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={dueDate ?? new Date()}
                mode="date"
                minimumDate={new Date()}
                onChange={(_, date) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  setDueDate(date ?? null);
                }}
              />
            )}

            {dueDate && (
              <TouchableOpacity onPress={() => setDueDate(null)}>
                <Text style={styles.clearDate}>Clear date</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.createBtn, creating && { opacity: 0.6 }]}
              onPress={handleCreate}
              disabled={creating}
            >
              {creating
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={styles.createBtnText}>Add Task</Text>
              }
            </TouchableOpacity>
          </View>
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
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  filterLabel: { fontSize: fontSize.sm, color: colors.textTertiary },
  filterToggle: { fontSize: fontSize.sm, color: colors.brand },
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
  list: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxl },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnDone: { backgroundColor: colors.brand },
  checkIcon: { fontSize: 12, color: '#fff', fontWeight: '700' },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: fontSize.md, color: colors.textPrimary },
  taskTitleDone: { textDecorationLine: 'line-through', color: colors.textTertiary },
  taskDue: { fontSize: fontSize.xs, color: colors.textTertiary, marginTop: 2 },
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
  modalContent: { padding: spacing.lg, gap: spacing.md },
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
  clearDate: { fontSize: fontSize.sm, color: colors.brand },
  createBtn: {
    backgroundColor: colors.brand,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  createBtnText: { fontSize: fontSize.md, fontWeight: '700', color: '#fff' },
});
