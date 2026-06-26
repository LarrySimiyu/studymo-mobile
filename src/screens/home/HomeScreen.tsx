import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../hooks/useAuth';
import { analyticsService } from '../../services/analytics';
import { OverviewStats } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';
import { ChevronRight, FileText, Zap, Sparkles } from 'lucide-react-native';

export function HomeScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<any>();
  const [stats, setStats] = useState<OverviewStats | null>(null);

  const displayName = user?.displayName?.split(' ')[0] ?? user?.email?.split('@')[0] ?? 'there';

  useEffect(() => {
    // Ping to record visit and maintain streak
    analyticsService.ping().catch(() => {});
    analyticsService.getOverview().then(({ data }) => {
      if (data) setStats(data);
    });
  }, []);

  const streakCount = stats?.currentStreak ?? 0;
  const totalDocs = stats?.totalDocuments ?? 0;
  const avgScore = stats?.avgQuizScore ? `${Math.round(stats.avgQuizScore)}%` : '—';
  const totalStudied = stats?.totalMinsStudied ? `${Math.round(stats.totalMinsStudied / 60)}h` : '—';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.greeting}>Hey, {displayName}</Text>
        <Text style={styles.subtitle}>What would you like to study today?</Text>

        {/* Streak card */}
        <View style={styles.streakCard}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.streakCount}>
              {streakCount} day{streakCount !== 1 ? ' streak' : ' streak'}
            </Text>
            <Text style={styles.streakLabel}>
              {streakCount === 0 ? 'Study today to start your streak' : 'Keep it up!'}
            </Text>
          </View>
        </View>

        {/* Stats row */}
        {stats && (
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{totalDocs}</Text>
              <Text style={styles.statLabel}>Documents</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{avgScore}</Text>
              <Text style={styles.statLabel}>Avg score</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{totalStudied}</Text>
              <Text style={styles.statLabel}>Studied</Text>
            </View>
          </View>
        )}

        {/* Quick actions */}
        <Text style={styles.sectionTitle}>Quick actions</Text>
        {([
          {
            label: 'Upload a document',
            desc: 'PDF, audio, or YouTube link',
            Icon: FileText,
            onPress: () => navigation.navigate('Notes'),
          },
          {
            label: 'Start a quiz',
            desc: 'Test yourself on your notes',
            Icon: Zap,
            onPress: () => navigation.navigate('Study'),
          },
          {
            label: 'Ask your tutor',
            desc: 'Get instant AI explanations',
            Icon: Sparkles,
            onPress: () => navigation.navigate('Tutor'),
          },
        ] as const).map((item) => (
          <TouchableOpacity
            key={item.label}
            style={styles.card}
            onPress={item.onPress}
            activeOpacity={0.7}
          >
            <View style={styles.cardIconWrap}>
              <item.Icon color={colors.brand} size={20} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{item.label}</Text>
              <Text style={styles.cardSubtitle}>{item.desc}</Text>
            </View>
            <ChevronRight color={colors.textTertiary} size={20} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  container: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  greeting: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  streakCard: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  streakEmoji: { fontSize: 32 },
  streakCount: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary },
  streakLabel: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary },
  statLabel: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardIconWrap: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.brandSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: { flex: 1 },
  cardTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  cardSubtitle: { fontSize: fontSize.sm, color: colors.textSecondary },
});
