import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { NotesStackParamList } from '../../navigation/NotesStack';
import { documentsService, notesService, flashcardsService, quizzesService, podcastsService } from '../../services/documents';
import { Document, Note } from '../../types';
import { NoteTab } from './NoteTab';
import { FlashcardsTab } from './FlashcardsTab';
import { QuizTab } from './QuizTab';
import { PodcastTab } from './PodcastTab';
import { NavHeader } from '../../components/NavHeader';
import { colors, spacing, fontSize, borderRadius } from '../../theme';

type Props = NativeStackScreenProps<NotesStackParamList, 'DocumentDetail'>;
type Tab = 'note' | 'flashcards' | 'quiz' | 'podcast';

const TABS: { key: Tab; label: string }[] = [
  { key: 'note', label: 'Note' },
  { key: 'flashcards', label: 'Flashcards' },
  { key: 'quiz', label: 'Quiz' },
  { key: 'podcast', label: 'Podcast' },
];

export function DocumentDetailScreen({ route, navigation }: Props) {
  const { documentId, title: initialTitle } = route.params;
  const [document, setDocument] = useState<Document | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('note');
  const [loading, setLoading] = useState(true);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function fetchDocument() {
    const { data } = await documentsService.getById(documentId);
    if (data) setDocument(data);
    return data;
  }

  async function fetchNote() {
    const { data } = await notesService.getByDocument(documentId);
    if (data) setNote(data);
  }

  async function load() {
    setLoading(true);
    const doc = await fetchDocument();
    if (doc?.status === 'complete') {
      await fetchNote();
    }
    setLoading(false);
  }

  // Poll while processing
  useEffect(() => {
    if (document?.status === 'processing') {
      pollRef.current = setInterval(async () => {
        const doc = await fetchDocument();
        if (doc?.status !== 'processing') {
          if (pollRef.current) clearInterval(pollRef.current);
          await fetchNote();
        }
      }, 3000);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [document?.status]);

  useEffect(() => {
    load();
  }, [documentId]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      </SafeAreaView>
    );
  }

  const isProcessing = document?.status === 'processing';
  const isFailed = document?.status === 'failed';

  return (
    <SafeAreaView style={styles.safeArea}>
      <NavHeader
        title={document?.title ?? initialTitle}
        onBack={() => navigation.goBack()}
      />

      {/* Processing state */}
      {isProcessing && (
        <View style={styles.processingBanner}>
          <ActivityIndicator size="small" color={colors.brand} />
          <Text style={styles.processingText}>Processing your document — this may take a minute…</Text>
        </View>
      )}

      {isFailed && (
        <View style={styles.failedBanner}>
          <Text style={styles.failedText}>Processing failed. Please try uploading again.</Text>
        </View>
      )}

      {/* Tab bar */}
      {!isProcessing && !isFailed && (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tabBar}
            contentContainerStyle={styles.tabBarContent}
          >
            {TABS.map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Tab content */}
          <View style={styles.content}>
            {activeTab === 'note' && (
              <NoteTab note={note} documentId={documentId} onNoteUpdate={setNote} />
            )}
            {activeTab === 'flashcards' && (
              <FlashcardsTab documentId={documentId} />
            )}
            {activeTab === 'quiz' && (
              <QuizTab documentId={documentId} />
            )}
            {activeTab === 'podcast' && (
              <PodcastTab documentId={documentId} />
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

function ComingSoon({ label }: { label: string }) {
  return (
    <View style={comingStyles.container}>
      <Text style={comingStyles.label}>{label}</Text>
      <Text style={comingStyles.sub}>Coming soon</Text>
    </View>
  );
}

const comingStyles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.xs },
  sub: { fontSize: fontSize.md, color: colors.textSecondary },
});

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  processingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.brandSubtle,
    borderRadius: borderRadius.md,
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  processingText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.brand,
  },
  failedBanner: {
    backgroundColor: colors.errorSubtle,
    borderRadius: borderRadius.md,
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  failedText: {
    fontSize: fontSize.sm,
    color: colors.error,
  },
  tabBar: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexGrow: 0,
  },
  tabBarContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  tab: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -1,
  },
  tabActive: {
    borderBottomColor: colors.brand,
  },
  tabText: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.brand,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
});
