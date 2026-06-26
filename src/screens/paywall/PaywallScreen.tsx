import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PurchasesPackage } from 'react-native-purchases';
import { getOfferings, purchasePackage, restorePurchases } from '../../services/revenuecat';
import { AppButton } from '../../components/AppButton';
import { colors, spacing, fontSize, borderRadius } from '../../theme';

const FEATURES = [
  'Unlimited document uploads',
  'AI notes, flashcards & quizzes',
  'Practice exams with AI grading',
  'Personal AI tutor (24/7)',
  'AI study plans & weak topic tracking',
  'AI-generated podcast lectures',
];

export function PaywallScreen() {
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getOfferings().then(setPackages);
  }, []);

  async function handlePurchase() {
    const pkg = packages[selectedIndex];
    if (!pkg) return;

    setLoading(true);
    try {
      await purchasePackage(pkg);
      Alert.alert('Success', 'Your subscription is now active!');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Purchase failed';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRestore() {
    setLoading(true);
    try {
      const info = await restorePurchases();
      const isActive = Object.keys(info.entitlements.active).length > 0;
      Alert.alert(
        isActive ? 'Restored!' : 'No active subscription',
        isActive ? 'Your subscription has been restored.' : 'No previous subscription found.'
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to restore purchases');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.badge}>142 others started today</Text>
        <Text style={styles.title}>Unlock everything</Text>

        {/* Feature list */}
        <View style={styles.featureList}>
          {FEATURES.map((feature) => (
            <View key={feature} style={styles.featureRow}>
              <Text style={styles.checkmark}>✓</Text>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* Package selector */}
        {packages.length > 0 ? (
          <View style={styles.packageList}>
            {packages.map((pkg, index) => (
              <TouchableOpacity
                key={pkg.identifier}
                style={[
                  styles.packageCard,
                  index === selectedIndex && styles.packageCardSelected,
                ]}
                onPress={() => setSelectedIndex(index)}
              >
                {pkg.packageType === 'ANNUAL' && (
                  <View style={styles.badge2}>
                    <Text style={styles.badgeText}>Best value</Text>
                  </View>
                )}
                <Text style={styles.packageTitle}>{pkg.product.title}</Text>
                <Text style={styles.packagePrice}>
                  {pkg.product.priceString}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.packageList}>
            <View style={[styles.packageCard, styles.packageCardSelected]}>
              <Text style={styles.packageTitle}>Yearly</Text>
              <Text style={styles.packagePrice}>$84/year ($7/mo)</Text>
            </View>
            <View style={styles.packageCard}>
              <Text style={styles.packageTitle}>Monthly</Text>
              <Text style={styles.packagePrice}>$9/month</Text>
            </View>
          </View>
        )}

        {/* Trial timeline */}
        <View style={styles.timeline}>
          <Text style={styles.timelineHeader}>How your trial works</Text>
          {[
            { label: 'Today', desc: 'Start free 7-day trial' },
            { label: 'Day 5', desc: "Reminder email sent" },
            { label: 'Day 7', desc: 'Billing begins' },
          ].map((item) => (
            <View key={item.label} style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              <Text style={styles.timelineLabel}>{item.label}</Text>
              <Text style={styles.timelineDesc}>{item.desc}</Text>
            </View>
          ))}
        </View>

        <AppButton
          title="Try for free"
          onPress={handlePurchase}
          loading={loading}
          style={styles.ctaButton}
        />

        <TouchableOpacity onPress={handleRestore} style={styles.restoreButton}>
          <Text style={styles.restoreText}>Restore purchases</Text>
        </TouchableOpacity>

        <Text style={styles.legalText}>
          Cancel anytime before trial ends. No charge until trial expires.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  badge: {
    color: colors.accentPrimary,
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },
  featureList: {
    marginBottom: spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  checkmark: {
    color: colors.success,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  featureText: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
  },
  packageList: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  packageCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    alignItems: 'center',
  },
  packageCardSelected: {
    borderColor: colors.accentPrimary,
    backgroundColor: colors.accentPrimary + '1A',
  },
  badge2: {
    backgroundColor: colors.accentPrimary,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    marginBottom: spacing.xs,
  },
  badgeText: {
    color: colors.textPrimary,
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  packageTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  packagePrice: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
  timeline: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  timelineHeader: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
    backgroundColor: colors.accentPrimary,
  },
  timelineLabel: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: '600',
    width: 48,
  },
  timelineDesc: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    flex: 1,
  },
  ctaButton: {
    marginBottom: spacing.md,
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  restoreText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  legalText: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    lineHeight: fontSize.xs * 1.6,
  },
});
