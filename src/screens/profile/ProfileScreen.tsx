import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signOut } from 'firebase/auth';
import { auth } from '../../services/firebase';
import { useAuth } from '../../hooks/useAuth';
import { billingService, profileService } from '../../services/analytics';
import { SubscriptionStatus, UserProfile } from '../../types';
import { colors, spacing, fontSize, borderRadius } from '../../theme';

const GRADE_LABELS: Record<string, string> = {
  middle_school: 'Middle School',
  high_school: 'High School',
  undergrad: 'Undergraduate',
  grad: 'Graduate',
  professional: 'Professional',
  other: 'Other',
};

const PLAN_LABELS: Record<string, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  yearly: 'Yearly',
};

export function ProfileScreen() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      profileService.get().then(({ data }) => { if (data) setProfile(data); }),
      billingService.getStatus().then(({ data }) => { if (data) setSubscription(data); }),
    ]).finally(() => setLoading(false));
  }, []);

  async function handleSignOut() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => signOut(auth).catch(() => {}),
      },
    ]);
  }

  const displayName = user?.displayName ?? user?.email ?? 'Unknown';
  const email = user?.email ?? '';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Profile</Text>

        {loading ? (
          <ActivityIndicator color={colors.brand} style={{ marginTop: spacing.xl }} />
        ) : (
          <>
            {/* Account card */}
            <View style={styles.card}>
              <View style={styles.avatar}>
                <Text style={styles.avatarInitial}>
                  {(user?.displayName?.[0] ?? user?.email?.[0] ?? '?').toUpperCase()}
                </Text>
              </View>
              <View style={styles.accountInfo}>
                <Text style={styles.accountName}>{displayName}</Text>
                <Text style={styles.accountEmail}>{email}</Text>
              </View>
            </View>

            {/* Academic info */}
            {profile && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Academic Info</Text>
                <View style={styles.infoCard}>
                  <InfoRow label="Grade Level" value={GRADE_LABELS[profile.gradeLevel ?? ''] ?? profile.gradeLevel ?? '—'} />
                  {profile.gpa !== null && <InfoRow label="Current GPA" value={profile.gpa.toFixed(1)} />}
                  {profile.goalGpa !== null && <InfoRow label="Goal GPA" value={profile.goalGpa.toFixed(1)} />}
                  {profile.mainGoal && <InfoRow label="Main Goal" value={profile.mainGoal.replace(/_/g, ' ')} />}
                </View>
              </View>
            )}

            {/* Subscription */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Subscription</Text>
              <View style={styles.infoCard}>
                {subscription?.isActive ? (
                  <>
                    <InfoRow
                      label="Plan"
                      value={PLAN_LABELS[subscription.plan ?? ''] ?? subscription.plan ?? 'Active'}
                    />
                    {subscription.currentPeriodEnd && (
                      <InfoRow
                        label={subscription.cancelAtPeriodEnd ? 'Cancels on' : 'Renews on'}
                        value={new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                      />
                    )}
                  </>
                ) : subscription?.isTrial ? (
                  <>
                    <InfoRow label="Plan" value="Free Trial" />
                    {subscription.daysLeftInTrial !== null && (
                      <InfoRow label="Trial ends in" value={`${subscription.daysLeftInTrial} days`} />
                    )}
                  </>
                ) : (
                  <Text style={styles.noSubText}>No active subscription</Text>
                )}
              </View>
            </View>

            {/* Actions */}
            <View style={styles.section}>
              <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
                <Text style={styles.signOutText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: { fontSize: fontSize.sm, color: colors.textSecondary },
  value: { fontSize: fontSize.sm, fontWeight: '500', color: colors.textPrimary },
});

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.backgroundPrimary },
  container: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  card: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.brandSubtle,
    borderWidth: 2,
    borderColor: colors.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { fontSize: fontSize.lg, fontWeight: '700', color: colors.brand },
  accountInfo: { flex: 1 },
  accountName: { fontSize: fontSize.md, fontWeight: '600', color: colors.textPrimary },
  accountEmail: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
  section: { gap: spacing.sm },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  infoCard: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noSubText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    paddingVertical: spacing.md,
    textAlign: 'center',
  },
  signOutBtn: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  signOutText: { fontSize: fontSize.md, fontWeight: '500', color: colors.error },
});
