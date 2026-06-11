import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft } from 'lucide-react-native';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { Colors, Typography, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { GradientCard } from '../../components/common/GradientCard';
import { useAuthStore } from '../../stores/authStore';
import { useHealthStore } from '../../stores/healthStore';
import { useNutritionStore } from '../../stores/nutritionStore';
import { supabase } from '../../services/supabase';
import { MACRO_COLORS } from '../../constants/config';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 48 - 32;

type Period = '7d' | '30d' | '90d';

interface DailyPoint { date: string; value: number }

function MiniChart({ data, color, height = 60 }: { data: DailyPoint[]; color: string; height?: number }) {
  if (!data.length) return null;
  const max = Math.max(...data.map((d) => d.value), 1);
  const barWidth = Math.max((CHART_WIDTH - data.length * 2) / data.length, 4);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height, gap: 2 }}>
      {data.map((d, i) => (
        <View
          key={i}
          style={{
            width: barWidth,
            height: Math.max((d.value / max) * height, 2),
            backgroundColor: color,
            borderRadius: 2,
            opacity: 0.7 + (i / data.length) * 0.3,
          }}
        />
      ))}
    </View>
  );
}

export function AnalyticsScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const { weights, sleepEntries, workouts } = useHealthStore();
  const [period, setPeriod] = useState<Period>('30d');
  const [calorieData, setCalorieData] = useState<DailyPoint[]>([]);
  const [proteinData, setProteinData] = useState<DailyPoint[]>([]);

  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;

  useEffect(() => {
    if (!user) return;
    loadNutritionData();
  }, [user, period]);

  const loadNutritionData = async () => {
    if (!user) return;
    const from = format(subDays(new Date(), days), 'yyyy-MM-dd');
    const { data } = await supabase
      .from('food_entries')
      .select('date, calories, protein_g')
      .eq('user_id', user.id)
      .gte('date', from);

    const byDate: Record<string, { calories: number; protein: number }> = {};
    (data || []).forEach((e: any) => {
      if (!byDate[e.date]) byDate[e.date] = { calories: 0, protein: 0 };
      byDate[e.date].calories += e.calories;
      byDate[e.date].protein += e.protein_g;
    });

    const dateRange = eachDayOfInterval({ start: subDays(new Date(), days - 1), end: new Date() });
    setCalorieData(dateRange.map((d) => ({ date: format(d, 'yyyy-MM-dd'), value: byDate[format(d, 'yyyy-MM-dd')]?.calories || 0 })));
    setProteinData(dateRange.map((d) => ({ date: format(d, 'yyyy-MM-dd'), value: byDate[format(d, 'yyyy-MM-dd')]?.protein || 0 })));
  };

  const weightData: DailyPoint[] = weights.map((w) => ({ date: w.date, value: w.weight_kg }));
  const sleepData: DailyPoint[] = sleepEntries.map((s) => ({ date: s.date, value: s.duration_hours }));
  const workoutData: DailyPoint[] = eachDayOfInterval({
    start: subDays(new Date(), days - 1), end: new Date(),
  }).map((d) => ({
    date: format(d, 'yyyy-MM-dd'),
    value: workouts.filter((w) => w.date === format(d, 'yyyy-MM-dd'))
      .reduce((s, w) => s + w.duration_min, 0),
  }));

  const avgCalories = calorieData.filter((d) => d.value > 0).reduce((s, d) => s + d.value, 0) /
    Math.max(calorieData.filter((d) => d.value > 0).length, 1);
  const avgProtein = proteinData.filter((d) => d.value > 0).reduce((s, d) => s + d.value, 0) /
    Math.max(proteinData.filter((d) => d.value > 0).length, 1);
  const avgSleep = sleepData.length ?
    sleepData.reduce((s, d) => s + d.value, 0) / sleepData.length : 0;

  const weightTrend = weightData.length >= 2
    ? weightData[weightData.length - 1].value - weightData[0].value : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analytics</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.periodRow}>
        {(['7d', '30d', '90d'] as Period[]).map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.periodBtn, period === p && styles.periodBtnActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
              {p === '7d' ? '7 Days' : p === '30d' ? '30 Days' : '90 Days'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Summary Stats */}
        <View style={styles.summaryGrid}>
          {[
            { label: 'Avg Calories', value: `${Math.round(avgCalories)}`, unit: 'kcal', color: MACRO_COLORS.calories },
            { label: 'Avg Protein', value: `${Math.round(avgProtein)}`, unit: 'g', color: MACRO_COLORS.protein },
            { label: 'Avg Sleep', value: avgSleep.toFixed(1), unit: 'hrs', color: Colors.primaryLight },
            { label: 'Weight Change', value: `${weightTrend >= 0 ? '+' : ''}${weightTrend.toFixed(1)}`, unit: 'kg', color: weightTrend <= 0 ? Colors.success : Colors.warning },
          ].map((stat) => (
            <GradientCard key={stat.label} style={styles.summaryCard}>
              <Text style={[styles.summaryVal, { color: stat.color }]}>{stat.value}</Text>
              <Text style={styles.summaryUnit}>{stat.unit}</Text>
              <Text style={styles.summaryLabel}>{stat.label}</Text>
            </GradientCard>
          ))}
        </View>

        {/* Charts */}
        {[
          { title: '🔥 Calories', data: calorieData, color: MACRO_COLORS.calories, target: user?.daily_calorie_target || 1600, unit: 'kcal' },
          { title: '💪 Protein', data: proteinData, color: MACRO_COLORS.protein, target: user?.daily_protein_target || 120, unit: 'g' },
          { title: '⚖️ Weight', data: weightData, color: Colors.secondary, target: 0, unit: 'kg' },
          { title: '😴 Sleep', data: sleepData, color: Colors.primaryLight, target: 7.5, unit: 'hrs' },
          { title: '🏋️ Workouts', data: workoutData, color: Colors.warning, target: 30, unit: 'min' },
        ].map((chart) => (
          <GradientCard key={chart.title} style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>{chart.title}</Text>
              {chart.target > 0 && (
                <Text style={styles.chartTarget}>Target: {chart.target}{chart.unit}</Text>
              )}
            </View>
            <MiniChart data={chart.data} color={chart.color} />
            <View style={styles.chartFooter}>
              {chart.data.slice(-7).map((d) => (
                <Text key={d.date} style={styles.chartDate}>
                  {format(new Date(d.date), 'M/d')}
                </Text>
              ))}
            </View>
          </GradientCard>
        ))}

        {/* Adherence */}
        <GradientCard style={styles.adherenceCard}>
          <Text style={styles.chartTitle}>📋 Goal Adherence ({period})</Text>
          {[
            {
              label: 'Calorie Goal',
              pct: calorieData.filter((d) => Math.abs(d.value - (user?.daily_calorie_target || 1600)) < 200 && d.value > 0).length /
                Math.max(calorieData.filter((d) => d.value > 0).length, 1) * 100,
              color: MACRO_COLORS.calories,
            },
            {
              label: 'Protein Goal',
              pct: proteinData.filter((d) => d.value >= (user?.daily_protein_target || 120)).length /
                Math.max(proteinData.filter((d) => d.value > 0).length, 1) * 100,
              color: MACRO_COLORS.protein,
            },
            {
              label: 'Sleep Goal (7.5h+)',
              pct: sleepData.filter((d) => d.value >= 7.5).length / Math.max(sleepData.length, 1) * 100,
              color: Colors.primaryLight,
            },
          ].map((item) => (
            <View key={item.label} style={styles.adherenceRow}>
              <Text style={styles.adherenceLabel}>{item.label}</Text>
              <View style={styles.adherenceBar}>
                <View style={[styles.adherenceFill, { width: `${item.pct}%`, backgroundColor: item.color }]} />
              </View>
              <Text style={[styles.adherencePct, { color: item.color }]}>{Math.round(item.pct)}%</Text>
            </View>
          ))}
        </GradientCard>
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
  periodRow: {
    flexDirection: 'row', gap: Spacing.sm,
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
  },
  periodBtn: {
    flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder, alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
  },
  periodBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '22' },
  periodText: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  periodTextActive: { color: Colors.primaryLight },
  content: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: 48 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  summaryCard: { width: '47%', alignItems: 'center', gap: 2 },
  summaryVal: { fontSize: Typography.xxl, fontWeight: FontWeight.extrabold },
  summaryUnit: { fontSize: Typography.xs, color: Colors.textMuted },
  summaryLabel: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium, textAlign: 'center' },
  chartCard: { gap: Spacing.md },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chartTitle: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.text },
  chartTarget: { fontSize: Typography.xs, color: Colors.textMuted },
  chartFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  chartDate: { fontSize: 9, color: Colors.textMuted },
  adherenceCard: { gap: Spacing.md },
  adherenceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  adherenceLabel: { fontSize: Typography.xs, color: Colors.textSecondary, width: 110 },
  adherenceBar: {
    flex: 1, height: 8, backgroundColor: Colors.cardBorder,
    borderRadius: 4, overflow: 'hidden',
  },
  adherenceFill: { height: 8, borderRadius: 4 },
  adherencePct: { fontSize: Typography.xs, fontWeight: FontWeight.bold, width: 36, textAlign: 'right' },
});
