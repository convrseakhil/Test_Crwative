// ─────────────────────────────────────────────────────────
// PODIUM WALK — Teleport Screen
// ─────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, Hotspot } from '../../types';
import { Colors, Typography, Spacing, Radii, Shadows } from '../../theme';
import { useHotspotStore } from '../../store/hotspotStore';
import { socketService } from '../../services/socket';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { GlassCard } from '../../components/ui/GlassCard';

type Props = NativeStackScreenProps<RootStackParamList, 'Teleport'>;

const CATEGORY_COLORS: Record<string, string> = {
  plaza: Colors.primary,
  retail: Colors.accent,
  garden: Colors.success,
  entrance: Colors.warning,
  amenity: Colors.textSecondary,
  residential: Colors.primary,
  rooftop: Colors.accent,
};

// Demo hotspots — populated from server in production
const DEMO_HOTSPOTS: Hotspot[] = [
  {
    id: 'entrance-plaza',
    name: 'Entrance Plaza',
    description: 'The grand arrival experience. Sweeping views of the development.',
    thumbnailUrl: '',
    category: 'entrance',
    position: { x: 100, y: 0, z: 100 },
  },
  {
    id: 'waterfall-plaza',
    name: 'Waterfall Plaza',
    description: 'A centrepiece water feature surrounded by curated landscaping.',
    thumbnailUrl: '',
    category: 'plaza',
    position: { x: 300, y: 0, z: 200 },
  },
  {
    id: 'retail-boulevard',
    name: 'Retail Boulevard',
    description: 'Premium retail and dining along a tree-lined promenade.',
    thumbnailUrl: '',
    category: 'retail',
    position: { x: 500, y: 0, z: 150 },
  },
  {
    id: 'garden-walk',
    name: 'Garden Walk',
    description: 'Peaceful garden corridors designed for wellness and reflection.',
    thumbnailUrl: '',
    category: 'garden',
    position: { x: 400, y: 0, z: 400 },
  },
  {
    id: 'rooftop-terrace',
    name: 'Rooftop Terrace',
    description: 'Panoramic city and harbour views from the highest point.',
    thumbnailUrl: '',
    category: 'rooftop',
    position: { x: 650, y: 60, z: 300 },
  },
];

export function TeleportScreen({ navigation }: Props) {
  const { teleportStatus, setHotspots } = useHotspotStore((s) => ({
    teleportStatus: s.teleportStatus,
    setHotspots: s.setHotspots,
  }));

  const [selected, setSelected] = useState<Hotspot | null>(null);
  const [confirming, setConfirming] = useState(false);

  const hotspots =
    useHotspotStore((s) => s.hotspots).length > 0
      ? useHotspotStore((s) => s.hotspots)
      : DEMO_HOTSPOTS;

  const handleConfirm = () => {
    if (!selected) return;
    setConfirming(true);
    socketService.sendTeleport(selected.id);
    setTimeout(() => {
      setConfirming(false);
      navigation.goBack();
    }, 1200);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.root}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>JUMP TO</Text>
            <Text style={styles.subtitle}>Select a destination to teleport instantly</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.closeBtnLabel}>✕  CLOSE</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.body}>

          {/* Hotspot Grid */}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
          >
            {hotspots.map((h) => (
              <HotspotCard
                key={h.id}
                hotspot={h}
                selected={selected?.id === h.id}
                onPress={() => setSelected(h)}
              />
            ))}
          </ScrollView>

          {/* Preview + Confirm Panel */}
          {selected && (
            <Animated.View entering={FadeIn.duration(200)} style={styles.preview}>
              <GlassCard elevated style={styles.previewCard}>
                <View style={styles.previewThumb}>
                  <Text style={styles.previewThumbPlaceholder}>
                    {selected.name[0]}
                  </Text>
                </View>
                <Text style={styles.previewName}>{selected.name}</Text>
                <Text style={styles.previewCategory}>
                  {selected.category.toUpperCase()}
                </Text>
                <Text style={styles.previewDesc}>{selected.description}</Text>

                <View style={styles.previewCoords}>
                  <CoordChip label="X" value={selected.position.x} />
                  <CoordChip label="Y" value={selected.position.y} />
                  <CoordChip label="Z" value={selected.position.z} />
                </View>

                <PrimaryButton
                  label={confirming ? 'TELEPORTING…' : 'CONFIRM TELEPORT'}
                  variant="primary"
                  size="lg"
                  loading={confirming}
                  onPress={handleConfirm}
                  style={styles.confirmBtn}
                />
              </GlassCard>
            </Animated.View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

function HotspotCard({
  hotspot,
  selected,
  onPress,
}: {
  hotspot: Hotspot;
  selected: boolean;
  onPress: () => void;
}) {
  const color = CATEGORY_COLORS[hotspot.category] ?? Colors.primary;
  return (
    <TouchableOpacity
      style={[
        styles.card,
        selected && { borderColor: color, backgroundColor: `${color}10` },
      ]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.cardThumb, { backgroundColor: `${color}20` }]}>
        <Text style={[styles.cardThumbText, { color }]}>
          {hotspot.name[0]}
        </Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={[styles.cardName, selected && { color }]} numberOfLines={1}>
          {hotspot.name}
        </Text>
        <Text
          style={[styles.cardCategory, { color }]}
        >
          {hotspot.category.toUpperCase()}
        </Text>
      </View>
      {selected && (
        <Animated.View entering={ZoomIn.duration(150)} style={[styles.selectedMark, { backgroundColor: color }]}>
          <Text style={styles.selectedMarkText}>✓</Text>
        </Animated.View>
      )}
    </TouchableOpacity>
  );
}

function CoordChip({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.coordChip}>
      <Text style={styles.coordLabel}>{label}</Text>
      <Text style={styles.coordValue}>{value.toFixed(0)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  root: { flex: 1, padding: Spacing.lg, gap: Spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
    marginTop: 2,
  },
  closeBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
  },
  closeBtnLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeXs,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightSemibold,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.md,
  },
  scroll: { flex: 1 },
  grid: {
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
  },
  cardThumb: {
    width: 52,
    height: 52,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardThumbText: {
    fontSize: Typography.sizeXl,
    fontWeight: Typography.weightBold,
  },
  cardBody: { flex: 1 },
  cardName: {
    color: Colors.text,
    fontSize: Typography.sizeMd,
    fontWeight: Typography.weightSemibold,
  },
  cardCategory: {
    fontSize: 10,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightSemibold,
    marginTop: 2,
  },
  selectedMark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedMarkText: {
    color: Colors.background,
    fontSize: 12,
    fontWeight: Typography.weightBold,
  },
  preview: {
    width: 280,
  },
  previewCard: {
    gap: Spacing.sm,
  },
  previewThumb: {
    width: '100%',
    height: 120,
    borderRadius: Radii.md,
    backgroundColor: Colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewThumbPlaceholder: {
    fontSize: 48,
    color: Colors.textMuted,
    fontWeight: Typography.weightBold,
  },
  previewName: {
    color: Colors.text,
    fontSize: Typography.sizeLg,
    fontWeight: Typography.weightBold,
  },
  previewCategory: {
    color: Colors.primary,
    fontSize: 10,
    letterSpacing: Typography.trackingWide,
    fontWeight: Typography.weightSemibold,
  },
  previewDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeXs,
    lineHeight: 18,
    marginTop: Spacing.xs,
  },
  previewCoords: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  coordChip: {
    flex: 1,
    backgroundColor: Colors.backgroundElevated,
    borderRadius: Radii.sm,
    padding: Spacing.xs,
    alignItems: 'center',
  },
  coordLabel: {
    color: Colors.textMuted,
    fontSize: 9,
    letterSpacing: 1,
  },
  coordValue: {
    color: Colors.primary,
    fontSize: Typography.sizeXs,
    fontWeight: Typography.weightBold,
    fontVariant: ['tabular-nums'],
  },
  confirmBtn: {
    marginTop: Spacing.md,
  },
});
