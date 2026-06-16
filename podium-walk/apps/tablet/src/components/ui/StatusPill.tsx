import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Colors, Typography, Radii, Spacing } from '../../theme';
import type { ConnectionStatus } from '../../types';

interface Props {
  status: ConnectionStatus;
  unrealConnected?: boolean;
  treadmillConnected?: boolean;
}

const STATUS_COLOR: Record<ConnectionStatus, string> = {
  connected: Colors.success,
  disconnected: Colors.error,
  reconnecting: Colors.warning,
};

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  connected: 'LIVE',
  disconnected: 'OFFLINE',
  reconnecting: 'CONNECTING',
};

export function StatusPill({ status, unrealConnected, treadmillConnected }: Props) {
  const color = STATUS_COLOR[status];
  return (
    <View style={styles.row}>
      <View style={[styles.pill, { borderColor: color }]}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={[styles.label, { color }]}>{STATUS_LABEL[status]}</Text>
      </View>
      {unrealConnected !== undefined && (
        <View style={[styles.chip, { borderColor: unrealConnected ? Colors.accent : Colors.textMuted }]}>
          <Text style={[styles.chipLabel, { color: unrealConnected ? Colors.accent : Colors.textMuted }]}>
            UE5
          </Text>
        </View>
      )}
      {treadmillConnected !== undefined && (
        <View style={[styles.chip, { borderColor: treadmillConnected ? Colors.primary : Colors.textMuted }]}>
          <Text style={[styles.chipLabel, { color: treadmillConnected ? Colors.primary : Colors.textMuted }]}>
            TRDML
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radii.full,
    borderWidth: 1,
    backgroundColor: Colors.glass,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: Typography.sizeXs,
    fontWeight: Typography.weightSemibold,
    letterSpacing: Typography.trackingWide,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.sm,
    borderWidth: 1,
    backgroundColor: Colors.glass,
  },
  chipLabel: {
    fontSize: 10,
    fontWeight: Typography.weightSemibold,
    letterSpacing: 1,
  },
});
