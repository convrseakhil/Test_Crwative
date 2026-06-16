import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types';
import { Colors, Typography, Spacing, Radii } from '../../theme';
import { useConnectionStore } from '../../store/connectionStore';
import { useUIStore } from '../../store/uiStore';
import { GlassCard } from '../../components/ui/GlassCard';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props) {
  const { status, unrealConnected, treadmillConnected, latencyMs, reconnectAttempts, sessionId, diagnostics } =
    useConnectionStore();
  const { isDevMode, toggleDevMode } = useUIStore();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.root} contentContainerStyle={styles.content}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>SETTINGS</Text>
          <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.closeBtnLabel}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Connection Status */}
        <Section title="CONNECTION">
          <Row label="Status" value={status.toUpperCase()} valueColor={
            status === 'connected' ? Colors.success :
            status === 'reconnecting' ? Colors.warning : Colors.error
          } />
          <Row label="Unreal Engine" value={unrealConnected ? 'CONNECTED' : 'OFFLINE'} valueColor={unrealConnected ? Colors.accent : Colors.textMuted} />
          <Row label="Treadmill" value={treadmillConnected ? 'CONNECTED' : 'OFFLINE'} valueColor={treadmillConnected ? Colors.primary : Colors.textMuted} />
          <Row label="Latency" value={`${latencyMs}ms`} />
          <Row label="Reconnects" value={String(reconnectAttempts)} />
          <Row label="Session ID" value={sessionId ? `${sessionId.slice(0, 12)}…` : '—'} />
        </Section>

        {/* Developer */}
        <Section title="DEVELOPER">
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Developer Mode</Text>
            <Switch
              value={isDevMode}
              onValueChange={toggleDevMode}
              trackColor={{ false: Colors.border, true: Colors.primaryDim }}
              thumbColor={isDevMode ? Colors.primary : Colors.textSecondary}
            />
          </View>
          {isDevMode && diagnostics && (
            <>
              <Row label="Server Version" value={diagnostics.serverVersion} />
              <Row label="Uptime" value={`${Math.floor(diagnostics.uptime / 60)}min`} />
              <Row label="Connected Clients" value={String(diagnostics.connectedClients)} />
              <Row label="Environment" value={diagnostics.environment.toUpperCase()} />
            </>
          )}
        </Section>

        {/* Build Info */}
        <Section title="BUILD">
          <Row label="App Version" value="1.0.0" />
          <Row label="Environment" value={process.env.NODE_ENV?.toUpperCase() ?? 'PRODUCTION'} />
          <Row label="Platform" value="iPad" />
        </Section>

      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <GlassCard elevated noPadding>
        {children}
      </GlassCard>
    </View>
  );
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  root: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: 60 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    color: Colors.text,
    fontSize: Typography.sizeXl,
    fontWeight: Typography.weightBold,
    letterSpacing: Typography.trackingWide,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnLabel: { color: Colors.textSecondary, fontSize: 16 },
  section: { gap: Spacing.sm },
  sectionTitle: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: Typography.weightSemibold,
    letterSpacing: Typography.trackingWide,
    paddingHorizontal: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeSm,
  },
  rowValue: {
    color: Colors.textMuted,
    fontSize: Typography.sizeXs,
    fontVariant: ['tabular-nums'],
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  switchLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeSm,
  },
});
