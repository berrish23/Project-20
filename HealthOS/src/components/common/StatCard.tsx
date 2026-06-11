import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Typography, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { GradientCard } from './GradientCard';

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  color?: string;
  style?: ViewStyle;
  trend?: number;
}

export function StatCard({ title, value, subtitle, icon, color, style, trend }: Props) {
  return (
    <GradientCard style={style} padding={Spacing.md}>
      <View style={styles.header}>
        {icon && <View style={[styles.iconWrap, { backgroundColor: (color || Colors.primary) + '22' }]}>{icon}</View>}
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={[styles.value, color ? { color } : null]}>{value}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {trend !== undefined && (
        <Text style={[styles.trend, { color: trend >= 0 ? Colors.success : Colors.error }]}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}
        </Text>
      )}
    </GradientCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  title: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: Typography.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  trend: {
    fontSize: Typography.sm,
    fontWeight: FontWeight.semibold,
    marginTop: 2,
  },
});
