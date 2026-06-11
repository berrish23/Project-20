import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, LogOut, Target, Scale, Droplets, Footprints, User } from 'lucide-react-native';
import { Colors, Typography, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { GradientCard } from '../../components/common/GradientCard';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAuthStore } from '../../stores/authStore';
import { useHealthStore } from '../../stores/healthStore';
import { LEVELS } from '../../constants/config';

export function ProfileScreen({ navigation }: any) {
  const { user, updateProfile, signOut } = useAuthStore();
  const { gamification } = useHealthStore();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    age: String(user?.age || ''),
    height_cm: String(user?.height_cm || ''),
    current_weight_kg: String(user?.current_weight_kg || ''),
    goal_weight_kg: String(user?.goal_weight_kg || ''),
    daily_calorie_target: String(user?.daily_calorie_target || 1600),
    daily_protein_target: String(user?.daily_protein_target || 120),
    daily_water_target_ml: String(user?.daily_water_target_ml || 2500),
    daily_step_target: String(user?.daily_step_target || 8000),
    has_pcos: user?.has_pcos || false,
  });

  const levelInfo = LEVELS.find((l) => l.level === gamification.level) || LEVELS[0];
  const nextLevel = LEVELS.find((l) => l.level === gamification.level + 1);
  const xpProgress = nextLevel
    ? ((gamification.total_xp - levelInfo.xp_required) / (nextLevel.xp_required - levelInfo.xp_required)) * 100
    : 100;

  const handleSave = async () => {
    await updateProfile({
      name: form.name,
      age: parseInt(form.age) || undefined,
      height_cm: parseInt(form.height_cm) || undefined,
      current_weight_kg: parseFloat(form.current_weight_kg) || undefined,
      goal_weight_kg: parseFloat(form.goal_weight_kg) || undefined,
      daily_calorie_target: parseInt(form.daily_calorie_target) || 1600,
      daily_protein_target: parseInt(form.daily_protein_target) || 120,
      daily_water_target_ml: parseInt(form.daily_water_target_ml) || 2500,
      daily_step_target: parseInt(form.daily_step_target) || 8000,
      has_pcos: form.has_pcos,
    });
    setEditing(false);
    Alert.alert('Saved ✓', 'Profile updated.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity onPress={() => setEditing(!editing)}>
          <Text style={styles.editBtn}>{editing ? 'Cancel' : 'Edit'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Avatar + Level */}
        <LinearGradient colors={Colors.gradient.primary as [string, string]} style={styles.avatarCard}>
          <View style={styles.avatar}>
            <User size={40} color={Colors.white} />
          </View>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>Level {gamification.level} · {levelInfo.name}</Text>
          </View>
          <View style={styles.xpBar}>
            <View style={[styles.xpFill, { width: `${xpProgress}%` }]} />
          </View>
          <Text style={styles.xpText}>
            {gamification.total_xp} XP {nextLevel ? `· ${nextLevel.xp_required - gamification.total_xp} to Level ${nextLevel.level}` : '· Max Level!'}
          </Text>
        </LinearGradient>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {[
            { label: 'Streak', value: `${gamification.current_streak}🔥` },
            { label: 'Weekly XP', value: `${gamification.weekly_xp}⚡` },
            { label: 'Best Streak', value: `${gamification.longest_streak}` },
          ].map((stat) => (
            <GradientCard key={stat.label} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </GradientCard>
          ))}
        </View>

        {/* Goals Section */}
        <GradientCard style={styles.goalsCard}>
          <Text style={styles.sectionTitle}>🎯 Daily Targets</Text>
          {[
            { label: 'Calories', key: 'daily_calorie_target', unit: 'kcal', icon: '🔥' },
            { label: 'Protein', key: 'daily_protein_target', unit: 'g', icon: '💪' },
            { label: 'Water', key: 'daily_water_target_ml', unit: 'ml', icon: '💧' },
            { label: 'Steps', key: 'daily_step_target', unit: 'steps', icon: '👟' },
          ].map((field) => (
            <View key={field.key} style={styles.fieldRow}>
              <Text style={styles.fieldIcon}>{field.icon}</Text>
              <Text style={styles.fieldLabel}>{field.label}</Text>
              {editing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={form[field.key as keyof typeof form] as string}
                  onChangeText={(v) => setForm({ ...form, [field.key]: v })}
                  keyboardType="numeric"
                />
              ) : (
                <Text style={styles.fieldValue}>{form[field.key as keyof typeof form]} {field.unit}</Text>
              )}
            </View>
          ))}
        </GradientCard>

        {/* Personal Info */}
        <GradientCard style={styles.goalsCard}>
          <Text style={styles.sectionTitle}>👤 Personal Info</Text>
          {[
            { label: 'Name', key: 'name', keyboardType: 'default' },
            { label: 'Age', key: 'age', keyboardType: 'numeric' },
            { label: 'Height (cm)', key: 'height_cm', keyboardType: 'numeric' },
            { label: 'Current Weight (kg)', key: 'current_weight_kg', keyboardType: 'decimal-pad' },
            { label: 'Goal Weight (kg)', key: 'goal_weight_kg', keyboardType: 'decimal-pad' },
          ].map((field) => (
            <View key={field.key} style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>{field.label}</Text>
              {editing ? (
                <TextInput
                  style={styles.fieldInput}
                  value={form[field.key as keyof typeof form] as string}
                  onChangeText={(v) => setForm({ ...form, [field.key]: v })}
                  keyboardType={field.keyboardType as any}
                />
              ) : (
                <Text style={styles.fieldValue}>{form[field.key as keyof typeof form] || '--'}</Text>
              )}
            </View>
          ))}

          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>PCOS Mode</Text>
            <Switch
              value={form.has_pcos}
              onValueChange={(v) => setForm({ ...form, has_pcos: v })}
              trackColor={{ false: Colors.cardBorder, true: Colors.primary }}
              disabled={!editing}
            />
          </View>
        </GradientCard>

        {editing && (
          <PrimaryButton title="Save Changes" onPress={handleSave} size="lg" />
        )}

        <TouchableOpacity style={styles.signOutBtn} onPress={() => Alert.alert('Sign Out', 'Are you sure?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign Out', style: 'destructive', onPress: signOut },
        ])}>
          <LogOut size={18} color={Colors.error} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.cardBorder,
  },
  headerTitle: { fontSize: Typography.lg, fontWeight: FontWeight.bold, color: Colors.text },
  editBtn: { fontSize: Typography.base, color: Colors.primary, fontWeight: FontWeight.semibold },
  content: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: 48 },
  avatarCard: {
    borderRadius: BorderRadius.xl, padding: Spacing.xl,
    alignItems: 'center', gap: Spacing.sm,
  },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  userName: { fontSize: Typography.xl, fontWeight: FontWeight.bold, color: Colors.white },
  userEmail: { fontSize: Typography.sm, color: 'rgba(255,255,255,0.7)' },
  levelBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md, paddingVertical: 4,
  },
  levelText: { fontSize: Typography.sm, color: Colors.white, fontWeight: FontWeight.semibold },
  xpBar: {
    width: '80%', height: 6, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3, overflow: 'hidden',
  },
  xpFill: { height: 6, backgroundColor: Colors.white, borderRadius: 3 },
  xpText: { fontSize: Typography.xs, color: 'rgba(255,255,255,0.7)' },
  statsRow: { flexDirection: 'row', gap: Spacing.sm },
  statCard: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: Typography.lg, fontWeight: FontWeight.bold, color: Colors.text },
  statLabel: { fontSize: Typography.xs, color: Colors.textSecondary },
  goalsCard: { gap: Spacing.md },
  sectionTitle: { fontSize: Typography.md, fontWeight: FontWeight.semibold, color: Colors.text },
  fieldRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.cardBorder,
  },
  fieldIcon: { fontSize: 16, marginRight: Spacing.sm },
  fieldLabel: { flex: 1, fontSize: Typography.base, color: Colors.textSecondary },
  fieldValue: { fontSize: Typography.base, color: Colors.text, fontWeight: FontWeight.medium },
  fieldInput: {
    backgroundColor: Colors.background, borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    fontSize: Typography.base, color: Colors.text,
    borderWidth: 1, borderColor: Colors.primary, minWidth: 80, textAlign: 'right',
  },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, paddingVertical: Spacing.lg,
  },
  signOutText: { fontSize: Typography.base, color: Colors.error, fontWeight: FontWeight.semibold },
});
