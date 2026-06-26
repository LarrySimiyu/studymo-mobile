import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  RichText,
  Toolbar,
  useEditorBridge,
  useBridgeState,
  darkEditorTheme,
  darkEditorCss,
  DEFAULT_TOOLBAR_ITEMS,
} from '@10play/tentap-editor';
import { notesService } from '../../services/documents';
import { Note } from '../../types';
import { colors, spacing, fontSize } from '../../theme';

interface Props {
  note: Note | null;
  documentId: string;
  onNoteUpdate: (note: Note) => void;
}

const DEBOUNCE_MS = 2000;

// Extend dark CSS with our brand colors
const CUSTOM_CSS =
  darkEditorCss +
  `
  body { font-family: -apple-system, sans-serif; font-size: 16px; line-height: 1.7; padding: 16px; }
  blockquote { border-left: 3px solid #FF6500; padding-left: 1rem; color: #92949E; }
  code { background: #1E2028; color: #FF6500; border-radius: 4px; padding: 1px 4px; font-size: 14px; }
  a { color: #FF6500; }
`;

const EDITOR_THEME = {
  ...darkEditorTheme,
  webview: { backgroundColor: colors.backgroundPrimary },
  toolbar: {
    ...darkEditorTheme.toolbar,
    toolbarBody: {
      ...darkEditorTheme.toolbar.toolbarBody,
      backgroundColor: colors.backgroundSecondary,
      borderTopColor: colors.border,
      borderBottomColor: 'transparent',
    },
    toolbarButton: {
      ...darkEditorTheme.toolbar.toolbarButton,
      backgroundColor: colors.backgroundSecondary,
    },
    iconWrapper: {
      ...darkEditorTheme.toolbar.iconWrapper,
      backgroundColor: 'transparent',
    },
    iconWrapperActive: {
      backgroundColor: colors.brandSubtle,
      borderRadius: 6,
    },
    icon: {
      ...darkEditorTheme.toolbar.icon,
      tintColor: colors.textSecondary,
    },
  },
};

export function NoteTab({ note, documentId, onNoteUpdate }: Props) {
  const [loading, setLoading] = useState(!note);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noteRef = useRef<Note | null>(note);
  const lastSavedHtml = useRef<string>(note?.content ?? '');

  const editor = useEditorBridge({
    autofocus: false,
    avoidIosKeyboard: true,
    initialContent: note?.content ?? '',
    theme: EDITOR_THEME,
    onChange: () => {
      // onChange fires on every edit — debounce the save
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        if (!noteRef.current) return;
        const html = await editor.getHTML();
        if (!html || html === lastSavedHtml.current) return;
        setSaving(true);
        setSaveError(false);
        const { data, error } = await notesService.update(noteRef.current.id, html);
        if (data) {
          noteRef.current = data;
          lastSavedHtml.current = html;
          onNoteUpdate(data);
        }
        if (error) setSaveError(true);
        setSaving(false);
      }, DEBOUNCE_MS);
    },
  });

  const editorState = useBridgeState(editor);

  // Inject custom CSS once editor is ready
  useEffect(() => {
    if (editorState.isReady) {
      editor.injectCSS(CUSTOM_CSS);
    }
  }, [editorState.isReady]);

  // Load note if not passed in
  useEffect(() => {
    if (!note) {
      setLoading(true);
      notesService.getByDocument(documentId).then(({ data }) => {
        if (data) {
          onNoteUpdate(data);
          noteRef.current = data;
          lastSavedHtml.current = data.content;
          editor.setContent(data.content);
        }
        setLoading(false);
      });
    } else {
      noteRef.current = note;
      lastSavedHtml.current = note.content;
    }
  }, [documentId]);

  // Sync new note into editor if ID changes (e.g. after processing completes)
  useEffect(() => {
    if (note && note.id !== noteRef.current?.id) {
      noteRef.current = note;
      lastSavedHtml.current = note.content;
      editor.setContent(note.content);
    }
  }, [note?.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  if (!noteRef.current) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>No note yet</Text>
        <Text style={styles.emptySubtitle}>
          The AI-generated note will appear here once processing is complete.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Save status */}
      <View style={styles.statusBar}>
        {saving && (
          <>
            <ActivityIndicator size="small" color={colors.textTertiary} />
            <Text style={styles.statusText}>Saving…</Text>
          </>
        )}
        {saveError && !saving && (
          <Text style={[styles.statusText, { color: colors.error }]}>Failed to save</Text>
        )}
      </View>

      <RichText editor={editor} style={styles.editor} />

      <Toolbar editor={editor} items={DEFAULT_TOOLBAR_ITEMS} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: fontSize.md * 1.5,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
    minHeight: 24,
  },
  statusText: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
  },
  editor: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
});
