import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TutorStackParamList } from '../../navigation/TutorStack';
import { tutorService, TutorSession } from '../../services/tutor';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { Plus } from 'lucide-react-native';

type Props = {
  navigation: NativeStackNavigationProp<TutorStackParamList, 'TutorSessions'>;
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

export function TutorScreen({ navigation }: Props) {
  const [sessions, setSessions] = useState<TutorSession[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  async function load() {
    setLoading(true);
    const { data } = await tutorService.getSessions();
    setSessions(data ?? []);
    setLoading(false);
  }

  function openSession(sessionId: string) {
    navigation.navigate('TutorChat', { sessionId });
  }

  function newChat() {
    navigation.navigate('TutorChat', {});
  }

  async function deleteSession(id: string) {
    Alert.alert('Delete session', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await tutorService.deleteSession(id);
          setSessions((prev) => prev.filter((s) => s.id !== id));
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>AI Tutor</Text>
        <TouchableOpacity style={styles.newButton} onPress={newChat} activeOpacity={0.85}>
          <Plus color="#fff" size={16} />
          <Text style={styles.newButtonText}>New Chat</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(s) => s.id}
          contentContainerStyle={[styles.list, sessions.length === 0 && styles.listEmpty]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => openSession(item.id)}
              onLongPress={() => deleteSession(item.id)}
              activeOpacity={0.7}
            >
              <View style={styles.cardRow}>
                <View style={styles.avatarDot} />
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                  {item.lastMessage ? (
                    <Text style={styles.cardPreview} numberOfLines={2}>{item.lastMessage}</Text>
                  ) : null}
                </View>
                <Text style={styles.cardTime}>{timeAgo(item.updatedAt)}</Text>
              </View>
              {item.messageCount > 0 && (
                <Text style={styles.messageCount}>{item.messageCount} messages</Text>
              )}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>✦</Text>
              <Text style={styles.emptyTitle}>Ask your AI tutor anything</Text>
              <Text style={styles.emptySubtitle}>
                Get explanations, work through problems, and study smarter with an AI tutor that knows your notes.
              </Text>
              <TouchableOpacity style={styles.emptyButton} onPress={newChat} activeOpacity={0.85}>
                <Text style={styles.emptyButtonText}>Start a session</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  title: { fontSize: fontSize.xl, fontWeight: '700', color: colors.textPrimary },
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.brand,
    borderRadius: borderRadius.full,
  },
  newButtonText: { fontSize: fontSize.sm, fontWeight: '600', color: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  listEmpty: { flex: 1 },
  card: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  avatarDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.brandSubtle,
    borderWidth: 1,
    borderColor: colors.brandBorder,
    marginTop: 2,
  },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary, marginBottom: 2 },
  cardPreview: { fontSize: fontSize.sm, color: colors.textSecondary, lineHeight: fontSize.sm * 1.4 },
  cardTime: { fontSize: fontSize.xs, color: colors.textTertiary },
  messageCount: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginTop: spacing.xs,
    marginLeft: 44,
  },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyIcon: { fontSize: 48, color: colors.brand, marginBottom: spacing.md },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm, textAlign: 'center' },
  emptySubtitle: { fontSize: fontSize.md, color: colors.textSecondary, textAlign: 'center', lineHeight: fontSize.md * 1.5, marginBottom: spacing.xl },
  emptyButton: {
    height: 52, paddingHorizontal: spacing.xl,
    backgroundColor: colors.brand, borderRadius: borderRadius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyButtonText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
});
