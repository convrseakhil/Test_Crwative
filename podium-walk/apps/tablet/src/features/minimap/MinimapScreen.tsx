// ─────────────────────────────────────────────────────────
// PODIUM WALK — Minimap Screen
// ─────────────────────────────────────────────────────────

import React, { useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  PanResponder,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types';
import { Colors, Typography, Spacing, Radii } from '../../theme';
import { useWalkerStore } from '../../store/walkerStore';
import { useUIStore } from '../../store/uiStore';
import { GlassCard } from '../../components/ui/GlassCard';

type Props = NativeStackScreenProps<RootStackParamList, 'Minimap'>;

const { width: SW, height: SH } = Dimensions.get('window');
const MAP_W = SW - Spacing.lg * 2;
const MAP_H = SH - 180;

// World bounds in metres (configure to your development footprint)
const WORLD_W = 800;
const WORLD_H = 600;

function worldToMap(
  wx: number,
  wy: number,
  zoom: number,
  offsetX: number,
  offsetY: number
) {
  return {
    x: (wx / WORLD_W) * MAP_W * zoom + offsetX,
    y: (wy / WORLD_H) * MAP_H * zoom + offsetY,
  };
}

// Placeholder hotspots — populated from server in production
const DEMO_HOTSPOTS = [
  { id: 'h1', label: 'Entrance Plaza', wx: 100, wy: 100, color: Colors.primary },
  { id: 'h2', label: 'Waterfall Plaza', wx: 300, wy: 200, color: Colors.accent },
  { id: 'h3', label: 'Retail Boulevard', wx: 500, wy: 150, color: Colors.warning },
  { id: 'h4', label: 'Garden Walk', wx: 400, wy: 400, color: Colors.success },
  { id: 'h5', label: 'Rooftop Terrace', wx: 650, wy: 300, color: Colors.primary },
];

export function MinimapScreen({ navigation }: Props) {
  const position = useWalkerStore((s) => s.position);
  const rotation = useWalkerStore((s) => s.rotation);
  const viewport = useUIStore((s) => s.mapViewport);
  const setViewport = useUIStore((s) => s.setMapViewport);

  const lastPan = useRef<{ x: number; y: number } | null>(null);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (_, g) => {
      lastPan.current = { x: g.moveX, y: g.moveY };
    },
    onPanResponderMove: (_, g) => {
      if (!lastPan.current) return;
      const dx = g.moveX - lastPan.current.x;
      const dy = g.moveY - lastPan.current.y;
      lastPan.current = { x: g.moveX, y: g.moveY };
      setViewport({
        offsetX: viewport.offsetX + dx,
        offsetY: viewport.offsetY + dy,
      });
    },
    onPanResponderRelease: () => { lastPan.current = null; },
  });

  const playerMapPos = worldToMap(
    position.x,
    position.y,
    viewport.zoom,
    viewport.offsetX,
    viewport.offsetY
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.root}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>MINIMAP</Text>
            <Text style={styles.subtitle}>Current Route Overview</Text>
          </View>
          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={() => setViewport({ zoom: Math.min(viewport.zoom + 0.25, 3) })}
            >
              <Text style={styles.zoomLabel}>+</Text>
            </TouchableOpacity>
            <Text style={styles.zoomValue}>{(viewport.zoom * 100).toFixed(0)}%</Text>
            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={() => setViewport({ zoom: Math.max(viewport.zoom - 0.25, 0.5) })}
            >
              <Text style={styles.zoomLabel}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.closeBtnLabel}>✕  CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Map Canvas */}
        <View style={styles.mapContainer} {...panResponder.panHandlers}>

          {/* Route line (simplified) */}
          <View style={styles.routeLine} />

          {/* Hotspots */}
          {DEMO_HOTSPOTS.map((h) => {
            const mp = worldToMap(h.wx, h.wy, viewport.zoom, viewport.offsetX, viewport.offsetY);
            return (
              <View key={h.id} style={[styles.hotspot, { left: mp.x - 8, top: mp.y - 8 }]}>
                <View style={[styles.hotspotDot, { backgroundColor: h.color }]} />
                <Text style={[styles.hotspotLabel, { color: h.color }]}>{h.label}</Text>
              </View>
            );
          })}

          {/* Player position */}
          <View
            style={[
              styles.player,
              {
                left: playerMapPos.x - 12,
                top: playerMapPos.y - 12,
                transform: [{ rotate: `${rotation.yaw}deg` }],
              },
            ]}
          >
            <View style={styles.playerDot} />
            <View style={styles.playerArrow} />
          </View>

          {/* Grid overlay */}
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {[...Array(8)].map((_, i) => (
              <View key={i} style={[styles.mapGridH, { top: `${i * 12.5}%` }]} />
            ))}
          </View>
        </View>

        {/* Legend */}
        <GlassCard style={styles.legend}>
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
            <Text style={styles.legendLabel}>You are here</Text>
            <View style={[styles.legendDot, { backgroundColor: Colors.accent, marginLeft: 16 }]} />
            <Text style={styles.legendLabel}>Points of interest</Text>
            <View style={[styles.legendDot, { backgroundColor: Colors.warning, marginLeft: 16 }]} />
            <Text style={styles.legendLabel}>Junctions</Text>
          </View>
        </GlassCard>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  root: { flex: 1, padding: Spacing.lg, gap: Spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: Colors.text,
    fontSize: Typography.sizeXl,
    fontWeight: Typography.weightBold,
    letterSpacing: Typography.trackingWide,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeXs,
    letterSpacing: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  zoomBtn: {
    width: 36,
    height: 36,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomLabel: { color: Colors.text, fontSize: 18, lineHeight: 20 },
  zoomValue: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeXs,
    width: 40,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  closeBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
    marginLeft: Spacing.sm,
  },
  closeBtnLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeXs,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightSemibold,
  },
  mapContainer: {
    flex: 1,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.backgroundElevated,
    overflow: 'hidden',
    position: 'relative',
  },
  routeLine: {
    position: 'absolute',
    top: '30%',
    left: '5%',
    right: '5%',
    height: 2,
    backgroundColor: Colors.primaryDim,
  },
  hotspot: {
    position: 'absolute',
    alignItems: 'center',
  },
  hotspotDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  hotspotLabel: {
    fontSize: 9,
    fontWeight: Typography.weightSemibold,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  player: {
    position: 'absolute',
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  playerArrow: {
    position: 'absolute',
    top: 0,
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: Colors.primary,
  },
  mapGridH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  legend: {
    paddingVertical: Spacing.sm,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeXs,
  },
});
