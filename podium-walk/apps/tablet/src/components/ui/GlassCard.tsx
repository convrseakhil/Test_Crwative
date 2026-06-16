import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { Colors, Radii } from '../../theme';

interface Props extends ViewProps {
  elevated?: boolean;
  noPadding?: boolean;
}

export function GlassCard({ elevated, noPadding, style, children, ...rest }: Props) {
  return (
    <View
      style={[
        styles.base,
        elevated && styles.elevated,
        noPadding && styles.noPadding,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: Colors.glass,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
  },
  elevated: {
    backgroundColor: Colors.backgroundElevated,
  },
  noPadding: {
    padding: 0,
  },
});
