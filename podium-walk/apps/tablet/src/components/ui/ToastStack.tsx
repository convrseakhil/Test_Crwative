import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useUIStore } from '../../store/uiStore';
import { Colors, Typography, Radii, Spacing } from '../../theme';
import type { ToastMessage } from '../../types';

const TOAST_COLOR: Record<ToastMessage['type'], string> = {
  info: Colors.primary,
  success: Colors.success,
  warning: Colors.warning,
  error: Colors.error,
};

function Toast({ toast }: { toast: ToastMessage }) {
  const remove = useUIStore((s) => s.removeToast);
  const color = TOAST_COLOR[toast.type];

  return (
    <Animated.View
      entering={FadeInUp.springify()}
      exiting={FadeOutUp.duration(200)}
      style={[styles.toast, { borderLeftColor: color }]}
    >
      <View style={styles.toastContent}>
        <Text style={[styles.title, { color }]}>{toast.title}</Text>
        {toast.body && <Text style={styles.body}>{toast.body}</Text>}
      </View>
      <TouchableOpacity onPress={() => remove(toast.id)} style={styles.close}>
        <Text style={styles.closeLabel}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export function ToastStack() {
  const toasts = useUIStore((s) => s.toasts);
  return (
    <View style={styles.stack} pointerEvents="box-none">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    position: 'absolute',
    top: Spacing.lg,
    right: Spacing.lg,
    gap: Spacing.sm,
    zIndex: 9999,
    maxWidth: 340,
  },
  toast: {
    backgroundColor: Colors.backgroundElevated,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  toastContent: { flex: 1 },
  title: {
    fontSize: Typography.sizeSm,
    fontWeight: Typography.weightSemibold,
  },
  body: {
    color: Colors.textSecondary,
    fontSize: Typography.sizeXs,
    marginTop: 2,
  },
  close: { padding: 2 },
  closeLabel: { color: Colors.textMuted, fontSize: 12 },
});
