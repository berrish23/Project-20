import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, FontWeight, BorderRadius } from '../../constants/theme';

interface Props {
  value: number;
  target: number;
  color: string;
  label?: string;
  showValues?: boolean;
  height?: number;
}

export function ProgressBar({ value, target, color, label, showValues = true, height = 8 }: Props) {
  const progress = Math.min(value / Math.max(target, 1), 1);
  const isOver = value > target;

  return (
    <View style={styles.container}>
      {(label || showValues) && (
        <View style={styles.header}>
          {label && <Text style={styles.label}>{label}</Text>}
          {showValues && (
            <Text style={[styles.values, isOver && { color: Colors.warning }]}>
              {Math.round(value)} / {Math.round(target)}
            </Text>
          )}
        </View>
      )}
      <View style={[styles.track, { height }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${Math.min(progress * 100, 100)}%`,
              backgroundColor: isOver ? Colors.warning : color,
              height,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  values: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  track: {
    backgroundColor: Colors.cardBorder,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: BorderRadius.full,
  },
});
