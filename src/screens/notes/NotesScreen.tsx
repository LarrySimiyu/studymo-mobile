import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { NotesStackParamList } from '../../navigation/NotesStack';
import { documentsService, tagsService } from '../../services/documents';
import { Document, Tag } from '../../types';
import { UploadSheet } from './UploadSheet';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { tagColor, tagTint } from '../../utils/tagColor';
import { Search, Plus, FileText, Music, Mic, Video } from 'lucide-react-native';

type Props = {
  navigation: NativeStackNavigationProp<NotesStackParamList, 'NotesList'>;
};

const TYPE_ICON_MAP: Record<string, React.ComponentType<{ color: string; size: number }>> = {
  pdf: FileText,
  audio: Music,
  recording: Mic,
  video_url: Video,
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function NotesScreen({ navigation }: Props) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadVisible, setUploadVisible] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function fetchDocuments() {
    const [docsRes, tagsRes] = await Promise.all([
      documentsService.getAll({ tagId: selectedTag ?? undefined, search: search || undefined }),
      tagsService.getAll(),
    ]);
    if (docsRes.data) setDocuments(docsRes.data);
    if (tagsRes.data) setTags(tagsRes.data);
  }

  async function load(showLoader = true) {
    if (showLoader) setLoading(true);
    await fetchDocuments();
    setLoading(false);
  }

  async function refresh() {
    setRefreshing(true);
    await fetchDocuments();
    setRefreshing(false);
  }

  // Poll every 3s if any document is processing
  useEffect(() => {
    const hasProcessing = documents.some((d) => d.status === 'processing');
    if (hasProcessing) {
      pollRef.current = setInterval(() => fetchDocuments(), 3000);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [documents]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [selectedTag, search])
  );

  function handleDocumentPress(doc: Document) {
    if (doc.status === 'processing') return;
    navigation.navigate('DocumentDetail', { documentId: doc.id, title: doc.title });
  }

  function renderDocument({ item }: { item: Document }) {
    const isProcessing = item.status === 'processing';
    const isFailed = item.status === 'failed';

    return (
      <TouchableOpacity
        style={[styles.card, isFailed && styles.cardFailed]}
        onPress={() => handleDocumentPress(item)}
        activeOpacity={isProcessing ? 1 : 0.7}
      >
        <View style={styles.cardHeader}>
          {React.createElement(TYPE_ICON_MAP[item.type] ?? FileText, { color: colors.textTertiary, size: 20 })}
          <View style={styles.cardMeta}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.cardTime}>{timeAgo(item.updatedAt)}</Text>
          </View>
          {isProcessing && <ActivityIndicator size="small" color={colors.brand} />}
          {isFailed && <Text style={styles.failedBadge}>Failed</Text>}
        </View>

        {isProcessing && (
          <Text style={styles.processingText}>Processing your document…</Text>
        )}

        {item.tags && item.tags.length > 0 && (
          <View style={styles.tags}>
            {item.tags.slice(0, 3).map((dt) => (
              <View key={dt.tagId} style={[styles.tag, { backgroundColor: tagTint(dt.tag.color) }]}>
                <Text style={[styles.tagText, { color: tagColor(dt.tag.color) }]}>
                  {dt.tag.name}
                </Text>
              </View>
            ))}
          </View>
        )}
      </TouchableOpacity>
    );
  }

  const filtered = documents.filter((d) =>
    search ? d.title.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Notes</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Search color={colors.textTertiary} size={18} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search documents…"
            placeholderTextColor={colors.textTertiary}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
          />
        </View>
      </View>

      {/* Tag filters */}
      {tags.length > 0 && (
        <View style={styles.tagFilterRow}>
          <TouchableOpacity
            style={[styles.tagFilter, !selectedTag && styles.tagFilterActive]}
            onPress={() => setSelectedTag(null)}
          >
            <Text style={[styles.tagFilterText, !selectedTag && styles.tagFilterTextActive]}>All</Text>
          </TouchableOpacity>
          {tags.map((tag) => (
            <TouchableOpacity
              key={tag.id}
              style={[styles.tagFilter, selectedTag === tag.id && styles.tagFilterActive]}
              onPress={() => setSelectedTag(selectedTag === tag.id ? null : tag.id)}
            >
              <Text style={[styles.tagFilterText, selectedTag === tag.id && styles.tagFilterTextActive]}>
                {tag.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Document list */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderDocument}
          contentContainerStyle={[styles.list, filtered.length === 0 && styles.listEmpty]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.brand} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📄</Text>
              <Text style={styles.emptyTitle}>No documents yet</Text>
              <Text style={styles.emptySubtitle}>
                Upload a PDF, paste a YouTube link, or create a blank note to get started.
              </Text>
            </View>
          }
        />
      )}

      {/* Upload FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setUploadVisible(true)} activeOpacity={0.85}>
        <Plus color="#fff" size={26} />
      </TouchableOpacity>

      <UploadSheet
        visible={uploadVisible}
        onClose={() => setUploadVisible(false)}
        onUploadComplete={() => {
          setUploadVisible(false);
          load(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  searchRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundInput,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 44,
    color: colors.textPrimary,
    fontSize: fontSize.md,
  },
  tagFilterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  tagFilter: {
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.borderMd,
    backgroundColor: colors.backgroundSecondary,
  },
  tagFilterActive: {
    borderColor: colors.brand,
    backgroundColor: colors.brandSubtle,
  },
  tagFilterText: {
    fontSize: fontSize.xs,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  tagFilterTextActive: {
    color: colors.brand,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  listEmpty: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardFailed: {
    borderColor: colors.errorBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardMeta: {
    flex: 1,
  },
  cardTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cardTime: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginTop: 2,
  },
  processingText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginLeft: 28,
  },
  failedBadge: {
    fontSize: fontSize.xs,
    color: colors.error,
    fontWeight: '600',
  },
  tags: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
    marginLeft: 28,
    flexWrap: 'wrap',
  },
  tag: {
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
  },
  tagText: {
    fontSize: fontSize.xs,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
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
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.brand,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
});
