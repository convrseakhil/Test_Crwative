import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated } from 'react-native';
import { Colors, Typography } from '../../../theme';
import { useWalkerStore } from '../../../store/walkerStore';

const MAX_KMH = 6;
const SIZE = 96;
const STROKE = 5;
const RADIUS = (SIZE - STROKE * 2) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const PACE_COLOR: Record<string, string> = {
  idle: Colors.textMuted,
  slow: Colors.accent,
  walk: Colors.primary,
  fast: Colors.warning,
};

export function SpeedRing() {
  const { speedKmh, pace, distanceM } = useWalkerStore((s) => ({
    speedKmh: s.speedKmh,
    pace: s.pace,
    distanceM: s.distanceM,
  }));

  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pct = Math.min(speedKmh / MAX_KMH, 1);
    Animated.timing(progressAnim, {
      toValue: pct,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [speedKmh]);

  const color = PACE_COLOR[pace] ?? Colors.primary;
  const distKm = (distanceM / 1000).toFixed(2);

  return (
    <View style={styles.container}>
      <View style={styles.ring}>
        {/* SVG-equivalent using View arc — simplified representation */}
        <View style={[styles.ringTrack, { borderColor: Colors.border }]} />
        <View style={[styles.ringActive, { borderColor: color }]} />
      </View>
      <View style={styles.center}>
        <Text style={[styles.speed, { color }]}>{speedKmh.toFixed(1)}</Text>
        <Text style={styles.unit}>km/h</Text>
      </View>
      <Text style={styles.pace}>{pace.toUpperCase()}</Text>
      <Text style={styles.distance}>{distKm} km</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
  },
  ring: {
    width: SIZE,
    height: SIZE,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringTrack: {
    position: 'absolute',
    width: SIZE - STROKE,
    height: SIZE - STROKE,
    borderRadius: SIZE / 2,
    borderWidth: STROKE,
    borderColor: Colors.border,
  },
  ringActive: {
    position: 'absolute',
    width: SIZE - STROKE,
    height: SIZE - STROKE,
    borderRadius: SIZE / 2,
    borderWidth: STROKE,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    transform: [{ rotate: '-45deg' }],
  },
  center: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speed: {
    fontSize: Typography.sizeXl,
    fontWeight: Typography.weightBold,
    fontVariant: ['tabular-nums'],
  },
  unit: {
    color: Colors.textMuted,
    fontSize: Typography.sizeXs,
    letterSpacing: 1,
  },
  pace: {
    color: Colors.textMuted,
    fontSize: 10,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightSemibold,
  },
  distance: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeXs,
    fontVariant: ['tabular-nums'],
  },
});
