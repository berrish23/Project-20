import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, FontWeight, BorderRadius, Spacing } from '../../constants/theme';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function PrimaryButton({ title, onPress, loading, disabled, style, variant = 'primary', size = 'md' }: Props) {
  const heights = { sm: 40, md: 52, lg: 60 };
  const fontSizes = { sm: Typography.sm, md: Typography.base, lg: Typography.md };

  if (variant === 'ghost') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        style={[styles.ghost, { height: heights[size] }, style]}
        activeOpacity={0.7}
      >
        <Text style={[styles.ghostText, { fontSize: fontSizes[size] }]}>{title}</Text>
      </TouchableOpacity>
    );
  }

  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        style={[styles.secondary, { height: heights[size] }, style]}
        activeOpacity={0.7}
      >
        {loading ? (
          <ActivityIndicator color={Colors.primary} />
        ) : (
          <Text style={[styles.secondaryText, { fontSize: fontSizes[size] }]}>{title}</Text>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || loading} style={[{ borderRadius: BorderRadius.md }, style]} activeOpacity={0.8}>
      <LinearGradient
        colors={disabled ? [Colors.textMuted, Colors.textMuted] : Colors.gradient.primary as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.gradient, { height: heights[size] }]}
      >
        {loading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={[styles.text, { fontSize: fontSizes[size] }]}>{title}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  gradient: {
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  text: {
    color: Colors.white,
    fontWeight: FontWeight.semibold,
  },
  secondary: {
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  secondaryText: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  ghost: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  ghostText: {
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
});
