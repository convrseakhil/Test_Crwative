import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  ActivityIndicator,
  View,
} from 'react-native';
import { Colors, Typography, Radii, Spacing } from '../../theme';

interface Props extends TouchableOpacityProps {
  label: string;
  loading?: boolean;
  variant?: 'primary' | 'accent' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

const BG: Record<string, string> = {
  primary: Colors.primaryDim,
  accent: Colors.accentDim,
  ghost: 'transparent',
  danger: Colors.errorDim,
};

const BORDER: Record<string, string> = {
  primary: Colors.borderActive,
  accent: Colors.accent,
  ghost: Colors.border,
  danger: Colors.error,
};

const LABEL: Record<string, string> = {
  primary: Colors.primary,
  accent: Colors.accent,
  ghost: Colors.text,
  danger: Colors.error,
};

export function PrimaryButton({
  label,
  loading,
  variant = 'primary',
  size = 'md',
  icon,
  style,
  disabled,
  ...rest
}: Props) {
  const height = size === 'lg' ? 64 : size === 'sm' ? 44 : 54;
  const fontSize = size === 'lg' ? Typography.sizeLg : size === 'sm' ? Typography.sizeSm : Typography.sizeMd;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        {
          height,
          backgroundColor: BG[variant],
          borderColor: BORDER[variant],
          opacity: disabled ? 0.4 : 1,
        },
        style,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={LABEL[variant]} />
      ) : (
        <View style={styles.inner}>
          {icon && <View style={styles.icon}>{icon}</View>}
          <Text style={[styles.label, { fontSize, color: LABEL[variant] }]}>
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  icon: {
    marginRight: 4,
  },
  label: {
    fontWeight: Typography.weightSemibold,
    letterSpacing: Typography.trackingWide,
    textTransform: 'uppercase',
  },
});
