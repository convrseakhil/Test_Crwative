// ─────────────────────────────────────────────────────────
// Look-Around Touchpad — fills most of HomeScreen
// ─────────────────────────────────────────────────────────

import React, { useCallback, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  PanResponder,
  Animated,
} from 'react-native';
import { useLookAround } from '../../../hooks/useLookAround';
import { Colors, Typography, Radii } from '../../../theme';
import { useWalkerStore } from '../../../store/walkerStore';

export function LookAroundPad() {
  const { onTouchMove, onTouchEnd } = useLookAround();
  const rotation = useWalkerStore((s) => s.rotation);
  const indicatorAnim = useRef(new Animated.Value(0)).current;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      Animated.timing(indicatorAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    },
    onPanResponderMove: (_, g) => {
      onTouchMove(g.moveX, g.moveY);
    },
    onPanResponderRelease: () => {
      onTouchEnd();
      Animated.timing(indicatorAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    },
    onPanResponderTerminate: () => {
      onTouchEnd();
    },
  });

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      {/* Background grid lines — decorative */}
      <View style={styles.grid}>
        {[...Array(5)].map((_, i) => (
          <View key={`h${i}`} style={[styles.gridLine, styles.gridLineH, { top: `${i * 25}%` }]} />
        ))}
        {[...Array(5)].map((_, i) => (
          <View key={`v${i}`} style={[styles.gridLine, styles.gridLineV, { left: `${i * 25}%` }]} />
        ))}
      </View>

      {/* Corner crosshair */}
      <View style={styles.crosshair}>
        <View style={styles.crosshairH} />
        <View style={styles.crosshairV} />
      </View>

      {/* Touch hint */}
      <Animated.View
        style={[
          styles.hint,
          { opacity: Animated.subtract(1, indicatorAnim) },
        ]}
      >
        <Text style={styles.hintText}>DRAG TO LOOK AROUND</Text>
        <View style={styles.hintArrows}>
          <Text style={styles.arrow}>←  ↑  ↓  →</Text>
        </View>
      </Animated.View>

      {/* Rotation overlay while dragging */}
      <Animated.View style={[styles.liveReadout, { opacity: indicatorAnim }]}>
        <Text style={styles.readoutLabel}>YAW</Text>
        <Text style={styles.readoutValue}>{Math.round(rotation.yaw)}°</Text>
        <Text style={[styles.readoutLabel, { marginTop: 8 }]}>PITCH</Text>
        <Text style={styles.readoutValue}>{Math.round(rotation.pitch)}°</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: Colors.border,
  },
  gridLineH: {
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  gridLineV: {
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
  },
  crosshair: {
    position: 'absolute',
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crosshairH: {
    position: 'absolute',
    width: 32,
    height: 1,
    backgroundColor: Colors.primary,
    opacity: 0.6,
  },
  crosshairV: {
    position: 'absolute',
    width: 1,
    height: 32,
    backgroundColor: Colors.primary,
    opacity: 0.6,
  },
  hint: {
    alignItems: 'center',
    gap: 8,
  },
  hintText: {
    color: Colors.textMuted,
    fontSize: Typography.sizeXs,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightSemibold,
  },
  hintArrows: { marginTop: 4 },
  arrow: {
    color: Colors.textMuted,
    fontSize: 18,
    letterSpacing: 8,
  },
  liveReadout: {
    position: 'absolute',
    top: 16,
    left: 16,
    alignItems: 'flex-start',
  },
  readoutLabel: {
    color: Colors.textMuted,
    fontSize: 9,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightSemibold,
  },
  readoutValue: {
    color: Colors.primary,
    fontSize: Typography.sizeLg,
    fontWeight: Typography.weightBold,
    fontVariant: ['tabular-nums'],
  },
});
