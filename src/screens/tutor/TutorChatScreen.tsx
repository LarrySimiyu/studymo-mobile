import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import RenderHtml from 'react-native-render-html';
import { marked } from 'marked';
import { TutorStackParamList } from '../../navigation/TutorStack';
import { tutorService, streamTutorChat, TutorMessage, TutorSession } from '../../services/tutor';
import { notesService } from '../../services/documents';
import { Note } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { ArrowLeft, FileText, ArrowUp } from 'lucide-react-native';

type Props = NativeStackScreenProps<TutorStackParamList, 'TutorChat'>;

interface LocalMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
}

function markdownToHtml(text: string): string {
  try {
    return marked.parse(text) as string;
  } catch {
    return `<p>${text}</p>`;
  }
}

const htmlBaseStyle = {
  color: colors.textPrimary,
  fontSize: fontSize.md,
  lineHeight: fontSize.md * 1.6,
  fontFamily: 'System',
};

const htmlTagStyles = {
  p: { marginTop: 0, marginBottom: spacing.sm, color: colors.textPrimary },
  h1: { fontSize: fontSize.xl, fontWeight: '700' as const, color: colors.textPrimary, marginBottom: spacing.sm },
  h2: { fontSize: fontSize.lg, fontWeight: '700' as const, color: colors.textPrimary, marginBottom: spacing.xs },
  h3: { fontSize: fontSize.md, fontWeight: '600' as const, color: colors.textPrimary, marginBottom: spacing.xs },
  strong: { fontWeight: '700' as const, color: colors.textPrimary },
  li: { color: colors.textPrimary, marginBottom: 4 },
  code: { backgroundColor: colors.backgroundInput, color: colors.brand, borderRadius: 4 },
};

export function TutorChatScreen({ route, navigation }: Props) {
  const { sessionId: initialSessionId } = route.params;
  const { width } = useWindowDimensions();

  const [session, setSession] = useState<TutorSession | null>(null);
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(!!initialSessionId);
  const [streaming, setStreaming] = useState(false);
  const [notesPickerVisible, setNotesPickerVisible] = useState(false);
  const [availableNotes, setAvailableNotes] = useState<Note[]>([]);
  const [selectedNoteIds, setSelectedNoteIds] = useState<string[]>([]);

  const sessionIdRef = useRef<string | null>(initialSessionId ?? null);
  const flatListRef = useRef<FlatList>(null);

  // Load existing session
  useEffect(() => {
    if (initialSessionId) {
      loadSession(initialSessionId);
    }
  }, [initialSessionId]);

  async function loadSession(id: string) {
    setLoading(true);
    const { data } = await tutorService.getSession(id);
    if (data) {
      setSession(data);
      setSelectedNoteIds(data.noteIds ?? []);
      setMessages(
        (data.messages ?? []).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
        }))
      );
    }
    setLoading(false);
  }

  async function loadNotes() {
    const { data } = await notesService.getAll();
    if (data) setAvailableNotes(data);
  }

  function openNotesPicker() {
    loadNotes();
    setNotesPickerVisible(true);
  }

  async function toggleNote(noteId: string) {
    const next = selectedNoteIds.includes(noteId)
      ? selectedNoteIds.filter((id) => id !== noteId)
      : selectedNoteIds.length >= 15
      ? selectedNoteIds
      : [...selectedNoteIds, noteId];

    setSelectedNoteIds(next);

    if (sessionIdRef.current) {
      await tutorService.updateNotes(sessionIdRef.current, next);
    }
  }

  async function send() {
    const text = input.trim();
    if (!text || streaming) return;
    setInput('');

    // Ensure session exists
    if (!sessionIdRef.current) {
      const { data, error } = await tutorService.createSession(selectedNoteIds);
      if (error || !data) {
        Alert.alert('Error', 'Could not start session');
        return;
      }
      sessionIdRef.current = data.id;
      setSession(data);
    }

    const userMsg: LocalMessage = { id: `u-${Date.now()}`, role: 'user', content: text };
    const assistantMsg: LocalMessage = { id: `a-${Date.now()}`, role: 'assistant', content: '', streaming: true };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setStreaming(true);

    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      await streamTutorChat(
        sessionIdRef.current,
        text,
        (delta) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsg.id ? { ...m, content: m.content + delta } : m
            )
          );
          flatListRef.current?.scrollToEnd({ animated: false });
        },
        () => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsg.id ? { ...m, streaming: false } : m
            )
          );
          setStreaming(false);
        }
      );
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsg.id
            ? { ...m, content: 'Something went wrong. Please try again.', streaming: false }
            : m
        )
      );
      setStreaming(false);
    }
  }

  function renderMessage({ item }: { item: LocalMessage }) {
    if (item.role === 'user') {
      return (
        <View style={styles.userRow}>
          <View style={styles.userBubble}>
            <Text style={styles.userText}>{item.content}</Text>
          </View>
        </View>
      );
    }

    const html = item.content
      ? markdownToHtml(item.content)
      : '<p> </p>';

    return (
      <View style={styles.assistantRow}>
        <View style={styles.assistantAvatar}>
          <Text style={styles.assistantAvatarText}>✦</Text>
        </View>
        <View style={styles.assistantBubble}>
          {item.streaming && !item.content ? (
            <View style={styles.typingIndicator}>
              <View style={[styles.dot, styles.dot1]} />
              <View style={[styles.dot, styles.dot2]} />
              <View style={[styles.dot, styles.dot3]} />
            </View>
          ) : (
            <RenderHtml
              contentWidth={width - 120}
              source={{ html }}
              tagsStyles={htmlTagStyles}
              baseStyle={htmlBaseStyle}
            />
          )}
          {item.streaming && item.content ? (
            <Text style={styles.streamCursor}>●</Text>
          ) : null}
        </View>
      </View>
    );
  }

  const sessionTitle = session?.title ?? 'New Chat';

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <ArrowLeft color={colors.textPrimary} size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{sessionTitle}</Text>
        <TouchableOpacity onPress={openNotesPicker} style={styles.headerButton}>
          <FileText color={colors.textSecondary} size={22} />
          {selectedNoteIds.length > 0 && (
            <View style={styles.notesBadge}>
              <Text style={styles.notesBadgeText}>{selectedNoteIds.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          {messages.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>✦</Text>
              <Text style={styles.emptyTitle}>Ask me anything</Text>
              <Text style={styles.emptySubtitle}>
                I know your notes and study materials. Ask me to explain a concept, quiz you, or help you understand something.
              </Text>
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(m) => m.id}
              renderItem={renderMessage}
              contentContainerStyle={styles.messageList}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />
          )}

          {/* Input bar */}
          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              placeholder="Ask your tutor…"
              placeholderTextColor={colors.textTertiary}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={2000}
              returnKeyType="send"
              onSubmitEditing={send}
              blurOnSubmit={false}
            />
            <TouchableOpacity
              style={[styles.sendButton, (!input.trim() || streaming) && styles.sendButtonDisabled]}
              onPress={send}
              disabled={!input.trim() || streaming}
              activeOpacity={0.85}
            >
              {streaming ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <ArrowUp color="#fff" size={20} />
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      {/* Notes context picker */}
      <NotesPickerModal
        visible={notesPickerVisible}
        notes={availableNotes}
        selectedIds={selectedNoteIds}
        onToggle={toggleNote}
        onClose={() => setNotesPickerVisible(false)}
      />
    </SafeAreaView>
  );
}

// ─── Notes picker modal ───────────────────────────────────────────────────────

function NotesPickerModal({
  visible,
  notes,
  selectedIds,
  onToggle,
  onClose,
}: {
  visible: boolean;
  notes: Note[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <TouchableOpacity style={picker.backdrop} activeOpacity={1} onPress={onClose} />
      <SafeAreaView edges={['bottom']} style={picker.sheet}>
        <View style={picker.handle} />
        <View style={picker.pickerHeader}>
          <Text style={picker.pickerTitle}>Note context</Text>
          <Text style={picker.pickerSub}>{selectedIds.length}/15 selected</Text>
        </View>
        <FlatList
          data={notes}
          keyExtractor={(n) => n.id}
          style={picker.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const selected = selectedIds.includes(item.id);
            const atMax = selectedIds.length >= 15 && !selected;
            return (
              <TouchableOpacity
                style={[picker.noteRow, selected && picker.noteRowSelected]}
                onPress={() => !atMax && onToggle(item.id)}
                activeOpacity={atMax ? 1 : 0.7}
              >
                <View style={[picker.checkbox, selected && picker.checkboxSelected]}>
                  {selected && <Text style={picker.checkmark}>✓</Text>}
                </View>
                <Text style={[picker.noteTitle, atMax && !selected && picker.noteTitleDim]} numberOfLines={1}>
                  {item.document?.title ?? 'Untitled'}
                </Text>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <Text style={picker.empty}>No notes available yet. Upload documents first.</Text>
          }
        />
      </SafeAreaView>
    </Modal>
  );
}

const picker = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.backgroundSecondary,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '70%',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: colors.borderMd,
    alignSelf: 'center', marginTop: spacing.md, marginBottom: spacing.md,
  },
  pickerHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: spacing.md,
  },
  pickerTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary },
  pickerSub: { fontSize: fontSize.sm, color: colors.textSecondary },
  list: { flex: 1 },
  noteRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    paddingVertical: spacing.sm + 2, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  noteRowSelected: {},
  checkbox: {
    width: 22, height: 22, borderRadius: 4, borderWidth: 1.5,
    borderColor: colors.borderMd, alignItems: 'center', justifyContent: 'center',
  },
  checkboxSelected: { borderColor: colors.brand, backgroundColor: colors.brand },
  checkmark: { fontSize: 13, color: '#fff', fontWeight: '700' },
  noteTitle: { flex: 1, fontSize: fontSize.md, color: colors.textPrimary },
  noteTitleDim: { color: colors.textTertiary },
  empty: { fontSize: fontSize.md, color: colors.textSecondary, textAlign: 'center', padding: spacing.xl },
});

// ─── Main styles ──────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  headerButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary, textAlign: 'center' },
  notesBadge: {
    position: 'absolute', top: 2, right: 2,
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: colors.brand,
    alignItems: 'center', justifyContent: 'center',
  },
  notesBadgeText: { fontSize: 10, color: '#fff', fontWeight: '700' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyIcon: { fontSize: 48, color: colors.brand, marginBottom: spacing.md },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm, textAlign: 'center' },
  emptySubtitle: { fontSize: fontSize.md, color: colors.textSecondary, textAlign: 'center', lineHeight: fontSize.md * 1.5 },
  messageList: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg },
  userRow: { alignItems: 'flex-end' },
  userBubble: {
    maxWidth: '80%', backgroundColor: colors.brand,
    borderRadius: borderRadius.lg, borderBottomRightRadius: 4,
    padding: spacing.md,
  },
  userText: { fontSize: fontSize.md, color: '#fff', lineHeight: fontSize.md * 1.5 },
  assistantRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  assistantAvatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.brandSubtle, borderWidth: 1, borderColor: colors.brandBorder,
    alignItems: 'center', justifyContent: 'center', marginTop: 4, flexShrink: 0,
  },
  assistantAvatarText: { fontSize: 14, color: colors.brand },
  assistantBubble: { flex: 1 },
  typingIndicator: { flexDirection: 'row', gap: 6, paddingVertical: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.textTertiary },
  dot1: {}, dot2: {}, dot3: {},
  streamCursor: { fontSize: 8, color: colors.brand, marginTop: 2 },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.border,
    backgroundColor: colors.backgroundPrimary,
  },
  input: {
    flex: 1, minHeight: 44, maxHeight: 120,
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.lg, borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    color: colors.textPrimary, fontSize: fontSize.md,
  },
  sendButton: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.brand,
    alignItems: 'center', justifyContent: 'center',
  },
  sendButtonDisabled: { opacity: 0.4 },
});
