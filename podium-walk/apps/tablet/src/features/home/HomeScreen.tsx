// ─────────────────────────────────────────────────────────
// PODIUM WALK — Home Screen (Primary Controller)
// ─────────────────────────────────────────────────────────

import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types';
import { Colors, Typography, Spacing, Radii } from '../../theme';
import { useConnectionStore } from '../../store/connectionStore';
import { useUIStore } from '../../store/uiStore';
import { LookAroundPad } from './components/LookAroundPad';
import { SpeedRing } from './components/SpeedRing';
import { StatusPill } from '../../components/ui/StatusPill';
import { useConnectionGuard } from '../../hooks/useConnectionGuard';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  useConnectionGuard();

  const status = useConnectionStore((s) => s.status);
  const unrealConnected = useConnectionStore((s) => s.unrealConnected);
  const treadmillConnected = useConnectionStore((s) => s.treadmillConnected);
  const latencyMs = useConnectionStore((s) => s.latencyMs);
  const openModal = useUIStore((s) => s.openModal);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.root}>

        {/* ── Top Bar ── */}
        <View style={styles.topBar}>
          <View style={styles.topLeft}>
            <Text style={styles.brand}>PODIUM WALK</Text>
            <StatusPill
              status={status}
              unrealConnected={unrealConnected}
              treadmillConnected={treadmillConnected}
            />
          </View>
          <View style={styles.topRight}>
            {status === 'connected' && (
              <Text style={styles.latency}>{latencyMs}ms</Text>
            )}
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Settings')}
            >
              <Text style={styles.iconBtnLabel}>⚙</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Main Layout ── */}
        <View style={styles.body}>

          {/* Look Around Zone */}
          <View style={styles.padZone}>
            <LookAroundPad />
          </View>

          {/* Right Panel */}
          <View style={styles.panel}>

            {/* Speed */}
            <View style={styles.panelSection}>
              <Text style={styles.sectionLabel}>SPEED</Text>
              <SpeedRing />
            </View>

            <View style={styles.divider} />

            {/* Navigation Buttons */}
            <View style={styles.navButtons}>
              <NavButton
                label="MAP"
                icon="◎"
                color={Colors.accent}
                onPress={() => navigation.navigate('Minimap')}
              />
              <NavButton
                label="JUMP TO"
                icon="◈"
                color={Colors.primary}
                onPress={() => navigation.navigate('Teleport')}
              />
            </View>

          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

function NavButton({
  label,
  icon,
  color,
  onPress,
}: {
  label: string;
  icon: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.navBtn, { borderColor: `${color}40` }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.navBtnIcon, { color }]}>{icon}</Text>
      <Text style={[styles.navBtnLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  root: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  brand: {
    color: Colors.text,
    fontSize: Typography.sizeSm,
    fontWeight: Typography.weightBold,
    letterSpacing: Typography.trackingWide * 2,
  },
  latency: {
    color: Colors.textMuted,
    fontSize: Typography.sizeXs,
    fontVariant: ['tabular-nums'],
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass,
  },
  iconBtnLabel: {
    color: Colors.textSecondary,
    fontSize: 18,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.md,
  },
  padZone: {
    flex: 1,
  },
  panel: {
    width: 160,
    gap: Spacing.md,
    alignItems: 'center',
  },
  panelSection: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.glass,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightSemibold,
    alignSelf: 'flex-start',
  },
  divider: {
    width: '100%',
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  navButtons: {
    width: '100%',
    gap: Spacing.sm,
  },
  navBtn: {
    width: '100%',
    height: 64,
    borderRadius: Radii.lg,
    borderWidth: 1,
    backgroundColor: Colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navBtnIcon: {
    fontSize: 20,
  },
  navBtnLabel: {
    fontSize: 10,
    fontWeight: Typography.weightSemibold,
    letterSpacing: Typography.trackingWide,
  },
});
