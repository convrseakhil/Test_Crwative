// ─────────────────────────────────────────────────────────
// PODIUM WALK — Route Selection Screen
// Auto-presented at junctions
// ─────────────────────────────────────────────────────────

import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
} from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, RouteOption } from '../../types';
import { Colors, Typography, Spacing, Radii } from '../../theme';
import { useRouteStore } from '../../store/routeStore';
import { socketService } from '../../services/socket';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { GlassCard } from '../../components/ui/GlassCard';

type Props = NativeStackScreenProps<RootStackParamList, 'RouteSelection'>;

const DIRECTION_ICON: Record<RouteOption['direction'], string> = {
  left: '← LEFT',
  right: 'RIGHT →',
  straight: '↑ AHEAD',
};

export function RouteSelectionScreen({ navigation, route }: Props) {
  const { junctionId } = route.params;
  const junction = useRouteStore((s) => s.currentJunction);
  const junctionTimeoutAt = useRouteStore((s) => s.junctionTimeoutAt);
  const [selected, setSelected] = useState<RouteOption | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (!junctionTimeoutAt) return;
    const tick = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((junctionTimeoutAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(tick);
        navigation.goBack();
      }
    }, 500);
    return () => clearInterval(tick);
  }, [junctionTimeoutAt]);

  // Pulse animation for junction alert
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.04, { duration: 800 }), -1, true);
  }, []);
  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const handleConfirm = () => {
    if (!selected || !junction) return;
    setConfirming(true);
    socketService.sendRouteSelected(selected.routeId, junction.junctionId);
    setTimeout(() => navigation.goBack(), 600);
  };

  if (!junction) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No junction data.</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Animated.View entering={FadeIn.duration(300)} style={styles.root}>

        {/* Header */}
        <View style={styles.header}>
          <Animated.View style={pulseStyle}>
            <View style={styles.junctionBadge}>
              <Text style={styles.junctionBadgeLabel}>◈ JUNCTION AHEAD</Text>
            </View>
          </Animated.View>
          <Text style={styles.title}>CHOOSE YOUR PATH</Text>
          <Text style={styles.subtitle}>
            Select a route to continue your experience
          </Text>
          {timeLeft !== null && (
            <View style={styles.countdown}>
              <Text style={styles.countdownLabel}>AUTO-SELECT IN</Text>
              <Text style={[
                styles.countdownValue,
                timeLeft <= 5 && { color: Colors.warning },
              ]}>
                {timeLeft}s
              </Text>
            </View>
          )}
        </View>

        {/* Route Options */}
        <View style={styles.options}>
          {junction.routes.map((r, i) => (
            <Animated.View
              key={r.routeId}
              entering={FadeInDown.delay(i * 100).duration(300)}
              style={styles.optionWrapper}
            >
              <RouteCard
                option={r}
                selected={selected?.routeId === r.routeId}
                onPress={() => setSelected(r)}
              />
            </Animated.View>
          ))}
        </View>

        {/* Confirm */}
        <View style={styles.footer}>
          {selected ? (
            <GlassCard elevated style={styles.selection}>
              <View style={styles.selectionInfo}>
                <Text style={styles.selectionLabel}>SELECTED</Text>
                <Text style={styles.selectionName}>{selected.label}</Text>
              </View>
              <PrimaryButton
                label={confirming ? 'CONFIRMING…' : 'CONFIRM ROUTE'}
                variant="primary"
                size="lg"
                loading={confirming}
                onPress={handleConfirm}
                style={styles.confirmBtn}
              />
            </GlassCard>
          ) : (
            <Text style={styles.hintText}>Tap a path to select it</Text>
          )}
        </View>

      </Animated.View>
    </SafeAreaView>
  );
}

function RouteCard({
  option,
  selected,
  onPress,
}: {
  option: RouteOption;
  selected: boolean;
  onPress: () => void;
}) {
  const dirIcon = DIRECTION_ICON[option.direction];
  return (
    <TouchableOpacity
      style={[
        styles.card,
        selected && styles.cardSelected,
      ]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.cardTop}>
        <Text style={[styles.dirLabel, selected && { color: Colors.primary }]}>
          {dirIcon}
        </Text>
        {selected && (
          <View style={styles.selectedBadge}>
            <Text style={styles.selectedBadgeText}>✓</Text>
          </View>
        )}
      </View>
      <Text style={[styles.cardName, selected && { color: Colors.text }]}>
        {option.label}
      </Text>
      <Text style={styles.cardDesc} numberOfLines={2}>
        {option.description}
      </Text>
      <View style={styles.cardMeta}>
        <MetaChip label={`${(option.estimatedDistanceM / 1000).toFixed(2)}km`} />
        <MetaChip label={`~${Math.ceil(option.estimatedDurationSec / 60)}min`} />
      </View>
    </TouchableOpacity>
  );
}

function MetaChip({ label }: { label: string }) {
  return (
    <View style={styles.metaChip}>
      <Text style={styles.metaChipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  root: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.lg,
    justifyContent: 'center',
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  emptyText: { color: Colors.textSecondary, fontSize: Typography.sizeMd },
  backText: { color: Colors.primary, fontSize: Typography.sizeSm },

  header: { alignItems: 'center', gap: Spacing.sm },
  junctionBadge: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
    borderWidth: 1,
    borderColor: Colors.warning,
    backgroundColor: Colors.warningDim,
  },
  junctionBadgeLabel: {
    color: Colors.warning,
    fontSize: Typography.sizeXs,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightBold,
  },
  title: {
    color: Colors.text,
    fontSize: Typography.size2xl,
    fontWeight: Typography.weightBold,
    letterSpacing: Typography.trackingWide,
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeXs,
    letterSpacing: 1,
    textAlign: 'center',
  },
  countdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  countdownLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    letterSpacing: Typography.trackingWide,
  },
  countdownValue: {
    color: Colors.primary,
    fontSize: Typography.sizeLg,
    fontWeight: Typography.weightBold,
    fontVariant: ['tabular-nums'],
  },
  options: {
    flexDirection: 'row',
    gap: Spacing.md,
    justifyContent: 'center',
  },
  optionWrapper: { flex: 1, maxWidth: 320 },
  card: {
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
    gap: Spacing.sm,
    minHeight: 180,
  },
  cardSelected: {
    borderColor: Colors.borderActive,
    backgroundColor: Colors.primaryDim,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dirLabel: {
    color: Colors.textMuted,
    fontSize: Typography.sizeXs,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightBold,
  },
  selectedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBadgeText: {
    color: Colors.background,
    fontSize: 12,
    fontWeight: Typography.weightBold,
  },
  cardName: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeLg,
    fontWeight: Typography.weightBold,
  },
  cardDesc: {
    color: Colors.textMuted,
    fontSize: Typography.sizeXs,
    lineHeight: 18,
  },
  cardMeta: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  metaChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
    backgroundColor: Colors.backgroundElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metaChipText: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontVariant: ['tabular-nums'],
  },
  footer: { alignItems: 'center' },
  selection: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  selectionInfo: { flex: 1 },
  selectionLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    letterSpacing: Typography.trackingWide,
  },
  selectionName: {
    color: Colors.text,
    fontSize: Typography.sizeLg,
    fontWeight: Typography.weightBold,
  },
  confirmBtn: { flex: 1 },
  hintText: {
    color: Colors.textMuted,
    fontSize: Typography.sizeXs,
    letterSpacing: 1,
  },
});
