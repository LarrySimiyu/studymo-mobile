import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { colors, spacing, fontSize, borderRadius } from '../theme';
import { AppButton } from './AppButton';

interface PaywallSheetProps {
  visible: boolean;
  onClose: () => void;
  onSubscribe: (plan: 'monthly' | 'yearly') => void;
}

const FEATURES = [
  'Unlimited AI requests',
  'Priority support',
  'Advanced analytics',
  'Custom integrations',
];

export function PaywallSheet({ visible, onClose, onSubscribe }: PaywallSheetProps) {
  const [selectedPlan, setSelectedPlan] = React.useState<'monthly' | 'yearly'>('yearly');

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Unlock everything</Text>
        <Text style={styles.subtitle}>142 others started today</Text>

        {/* Feature list */}
        <View style={styles.featureList}>
          {FEATURES.map((feature) => (
            <View key={feature} style={styles.featureRow}>
              <Text style={styles.checkmark}>✓</Text>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* Plan selector */}
        <View style={styles.planRow}>
          <TouchableOpacity
            style={[styles.planCard, selectedPlan === 'monthly' && styles.planCardSelected]}
            onPress={() => setSelectedPlan('monthly')}
          >
            <Text style={styles.planName}>Monthly</Text>
            <Text style={styles.planPrice}>$9/mo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.planCard, selectedPlan === 'yearly' && styles.planCardSelected]}
            onPress={() => setSelectedPlan('yearly')}
          >
            <View style={styles.savingsBadge}>
              <Text style={styles.savingsText}>Save 20%</Text>
            </View>
            <Text style={styles.planName}>Yearly</Text>
            <Text style={styles.planPrice}>$7/mo</Text>
          </TouchableOpacity>
        </View>

        {/* Trial timeline */}
        <View style={styles.timeline}>
          <Text style={styles.timelineTitle}>How your trial works</Text>
          {[
            { label: 'Today', desc: 'Start free trial' },
            { label: 'Day 5', desc: "Reminder — we'll email you" },
            { label: 'Day 7', desc: 'Trial ends, billing begins' },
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
          onPress={() => onSubscribe(selectedPlan)}
          style={styles.ctaButton}
        />

        <Text style={styles.legalText}>
          Cancel anytime. No charge until trial ends.
        </Text>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: spacing.md,
  },
  closeButton: {
    padding: spacing.sm,
  },
  closeText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.accentPrimary,
    marginBottom: spacing.lg,
  },
  featureList: {
    marginBottom: spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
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
  planRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  planCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    alignItems: 'center',
  },
  planCardSelected: {
    borderColor: colors.accentPrimary,
    backgroundColor: colors.accentPrimary + '1A', // 10% opacity
  },
  savingsBadge: {
    backgroundColor: colors.accentPrimary,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    marginBottom: spacing.xs,
  },
  savingsText: {
    color: colors.textPrimary,
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  planName: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  planPrice: {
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
  timelineTitle: {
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
  legalText: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: fontSize.xs,
  },
});
