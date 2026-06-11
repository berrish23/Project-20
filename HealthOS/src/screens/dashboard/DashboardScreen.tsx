import React, { useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Flame, Droplets, Footprints, Moon, Dumbbell, TrendingUp,
  Brain, Zap, ChevronRight,
} from 'lucide-react-native';
import { format } from 'date-fns';
import { Colors, Typography, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { MacroRing } from '../../components/common/MacroRing';
import { ProgressBar } from '../../components/common/ProgressBar';
import { GradientCard } from '../../components/common/GradientCard';
import { StatCard } from '../../components/common/StatCard';
import { useAuthStore } from '../../stores/authStore';
import { useNutritionStore } from '../../stores/nutritionStore';
import { useHealthStore } from '../../stores/healthStore';
import { MACRO_COLORS as MC } from '../../constants/config';

export function DashboardScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const { todayStats, fetchTodayEntries } = useNutritionStore();
  const { weights, latestWeight, sleepEntries, workouts, steps, insights, fetchWeights, fetchSleep, fetchWorkouts, fetchInsights } = useHealthStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    await Promise.all([
      fetchTodayEntries(user.id),
      fetchWeights(user.id, 14),
      fetchSleep(user.id, 7),
      fetchWorkouts(user.id, 7),
      fetchInsights(user.id),
    ]);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const calorieTarget = user?.daily_calorie_target || 1600;
  const proteinTarget = user?.daily_protein_target || 120;
  const waterTarget = user?.daily_water_target_ml || 2500;
  const stepsTarget = user?.daily_step_target || 8000;
  const lastSleep = sleepEntries[sleepEntries.length - 1];
  const todayWorkout = workouts.find((w) => w.date === format(new Date(), 'yyyy-MM-dd'));
  const greeting = getGreeting();

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Header */}
        <LinearGradient colors={['#0A0A0F', '#12121A']} style={styles.header}>
          <SafeAreaView edges={['top']}>
            <View style={styles.headerContent}>
              <View>
                <Text style={styles.greeting}>{greeting}</Text>
                <Text style={styles.userName}>{user?.name?.split(' ')[0] || 'there'} 👋</Text>
                <Text style={styles.date}>{format(new Date(), 'EEEE, MMM d')}</Text>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('AICoach')} style={styles.coachBtn}>
                <LinearGradient colors={Colors.gradient.primary as [string, string]} style={styles.coachGradient}>
                  <Brain size={20} color={Colors.white} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.content}>
          {/* Calorie Ring + Macros */}
          <GradientCard style={styles.calorieCard}>
            <View style={styles.calorieHeader}>
              <Text style={styles.sectionTitle}>Today's Nutrition</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Nutrition')}>
                <Text style={styles.seeAll}>Log Food</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.calorieRow}>
              {/* Main Calorie Ring */}
              <View style={styles.mainRing}>
                <MacroRing
                  value={todayStats.calories}
                  target={calorieTarget}
                  color={MC.calories}
                  label="Calories"
                  unit="kcal"
                  size={110}
                />
              </View>

              <View style={styles.macroGrid}>
                <MacroRing value={todayStats.protein_g} target={proteinTarget} color={MC.protein} label="Protein" size={70} />
                <MacroRing value={todayStats.carbs_g} target={user?.daily_carb_target || 160} color={MC.carbs} label="Carbs" size={70} />
                <MacroRing value={todayStats.fat_g} target={user?.daily_fat_target || 55} color={MC.fat} label="Fat" size={70} />
                <MacroRing value={todayStats.fiber_g} target={25} color={MC.fiber} label="Fiber" size={70} />
              </View>
            </View>

            <View style={styles.progressSection}>
              <ProgressBar
                value={todayStats.calories}
                target={calorieTarget}
                color={MC.calories}
                label="Calories"
              />
              <ProgressBar
                value={todayStats.protein_g}
                target={proteinTarget}
                color={MC.protein}
                label="Protein"
              />
            </View>
          </GradientCard>

          {/* Quick Stats Row */}
          <View style={styles.statsRow}>
            <StatCard
              title="Water"
              value={`${(todayStats.water_ml / 1000).toFixed(1)}L`}
              subtitle={`of ${(waterTarget / 1000).toFixed(1)}L`}
              icon={<Droplets size={14} color={MC.water} />}
              color={MC.water}
              style={styles.statCard}
            />
            <StatCard
              title="Steps"
              value={steps.toLocaleString()}
              subtitle={`of ${stepsTarget.toLocaleString()}`}
              icon={<Footprints size={14} color={Colors.success} />}
              color={Colors.success}
              style={styles.statCard}
            />
            <StatCard
              title="Sleep"
              value={lastSleep ? `${lastSleep.duration_hours.toFixed(1)}h` : '--'}
              subtitle="last night"
              icon={<Moon size={14} color={Colors.primaryLight} />}
              color={Colors.primaryLight}
              style={styles.statCard}
            />
          </View>

          {/* Weight + Workout Row */}
          <View style={styles.statsRow}>
            <StatCard
              title="Weight"
              value={latestWeight ? `${latestWeight} kg` : '--'}
              subtitle="current"
              icon={<TrendingUp size={14} color={Colors.secondary} />}
              color={Colors.secondary}
              style={styles.statCard}
            />
            <StatCard
              title="Workout"
              value={todayWorkout ? '✓ Done' : 'Rest'}
              subtitle={todayWorkout ? `${todayWorkout.duration_min} min` : 'today'}
              icon={<Dumbbell size={14} color={Colors.warning} />}
              color={Colors.warning}
              style={styles.statCard}
            />
            <StatCard
              title="Streak"
              value="7 🔥"
              subtitle="days"
              icon={<Zap size={14} color={Colors.warning} />}
              color={Colors.warning}
              style={styles.statCard}
            />
          </View>

          {/* Water Quick Log */}
          <GradientCard style={styles.waterCard}>
            <View style={styles.waterHeader}>
              <Text style={styles.sectionTitle}>💧 Water</Text>
              <Text style={styles.waterAmount}>{(todayStats.water_ml / 1000).toFixed(1)} / {(waterTarget / 1000).toFixed(1)} L</Text>
            </View>
            <ProgressBar value={todayStats.water_ml} target={waterTarget} color={MC.water} showValues={false} height={10} />
            <View style={styles.waterBtns}>
              {[150, 250, 350, 500].map((ml) => (
                <TouchableOpacity
                  key={ml}
                  style={styles.waterBtn}
                  onPress={() => {
                    const { updateWater } = useNutritionStore.getState();
                    if (user) updateWater(user.id, ml);
                  }}
                >
                  <Text style={styles.waterBtnText}>+{ml}ml</Text>
                </TouchableOpacity>
              ))}
            </View>
          </GradientCard>

          {/* AI Insights */}
          {insights.length > 0 && (
            <View>
              <Text style={styles.sectionTitle}>✨ AI Insights</Text>
              {insights.slice(0, 2).map((insight) => (
                <GradientCard
                  key={insight.id}
                  style={styles.insightCard}
                  gradient={insight.is_positive
                    ? [Colors.success + '22', Colors.accent + '22']
                    : [Colors.warning + '22', Colors.error + '22']}
                >
                  <Text style={styles.insightTitle}>{insight.title}</Text>
                  <Text style={styles.insightBody}>{insight.body}</Text>
                </GradientCard>
              ))}
            </View>
          )}

          {/* Quick Actions */}
          <Text style={[styles.sectionTitle, { marginTop: Spacing.lg }]}>Quick Actions</Text>
          <View style={styles.quickActions}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={styles.quickAction}
                onPress={() => navigation.navigate(action.screen)}
              >
                <LinearGradient
                  colors={action.gradient as [string, string]}
                  style={styles.quickActionGradient}
                >
                  <Text style={styles.quickActionEmoji}>{action.emoji}</Text>
                </LinearGradient>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const QUICK_ACTIONS = [
  { label: 'Log Food', emoji: '🍽️', screen: 'FoodLog', gradient: ['#7C3AED', '#9333EA'] },
  { label: 'Workout', emoji: '💪', screen: 'Workout', gradient: ['#F59E0B', '#EF4444'] },
  { label: 'PCOS', emoji: '🌸', screen: 'PCOS', gradient: ['#EC4899', '#9333EA'] },
  { label: 'Recovery', emoji: '🤗', screen: 'Recovery', gradient: ['#10B981', '#06B6D4'] },
  { label: 'Sleep', emoji: '😴', screen: 'Sleep', gradient: ['#3B82F6', '#7C3AED'] },
  { label: 'Analytics', emoji: '📊', screen: 'Analytics', gradient: ['#06B6D4', '#10B981'] },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingBottom: Spacing.xl },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  greeting: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  userName: { fontSize: Typography.xxl, fontWeight: FontWeight.extrabold, color: Colors.text },
  date: { fontSize: Typography.sm, color: Colors.textMuted, marginTop: 2 },
  coachBtn: { marginTop: 4 },
  coachGradient: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  content: { padding: Spacing.xl, gap: Spacing.md },
  calorieCard: { gap: Spacing.md },
  calorieHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: Typography.md,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  seeAll: { fontSize: Typography.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
  calorieRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xl },
  mainRing: { alignItems: 'center' },
  macroGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'center',
  },
  progressSection: { gap: Spacing.sm },
  statsRow: { flexDirection: 'row', gap: Spacing.sm },
  statCard: { flex: 1 },
  waterCard: { gap: Spacing.md },
  waterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  waterAmount: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  waterBtns: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  waterBtn: {
    flex: 1,
    backgroundColor: Colors.accent + '22',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.accent + '44',
  },
  waterBtnText: { fontSize: Typography.xs, color: Colors.accent, fontWeight: FontWeight.semibold },
  insightCard: { marginBottom: Spacing.sm },
  insightTitle: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.text, marginBottom: 4 },
  insightBody: { fontSize: Typography.sm, color: Colors.textSecondary, lineHeight: 20 },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  quickAction: { width: '30%', alignItems: 'center', gap: 8 },
  quickActionGradient: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  quickActionEmoji: { fontSize: 24 },
  quickActionLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },
});
