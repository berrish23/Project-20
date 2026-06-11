import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, Activity, Brain } from 'lucide-react-native';
import { format, subDays } from 'date-fns';
import { Colors, Typography, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { GradientCard } from '../../components/common/GradientCard';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAuthStore } from '../../stores/authStore';
import { useHealthStore } from '../../stores/healthStore';
import { getPCOSInsights } from '../../services/openai';
import type { PCOSSymptom } from '../../types';

const SYMPTOMS: { key: PCOSSymptom; label: string; emoji: string }[] = [
  { key: 'acne', label: 'Acne', emoji: '😔' },
  { key: 'bloating', label: 'Bloating', emoji: '🤰' },
  { key: 'fatigue', label: 'Fatigue', emoji: '😴' },
  { key: 'headache', label: 'Headache', emoji: '🤕' },
  { key: 'cramps', label: 'Cramps', emoji: '😣' },
  { key: 'mood_swings', label: 'Mood Swings', emoji: '🎭' },
  { key: 'brain_fog', label: 'Brain Fog', emoji: '🌫️' },
  { key: 'increased_appetite', label: 'Cravings', emoji: '🍕' },
];

function ScaleRow({ label, value, onChange, color }: any) {
  return (
    <View style={styles.scaleSection}>
      <View style={styles.scaleHeader}>
        <Text style={styles.scaleLabel}>{label}</Text>
        <Text style={[styles.scaleValue, { color }]}>{value}/10</Text>
      </View>
      <View style={styles.scaleRow}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <TouchableOpacity
            key={n}
            style={[
              styles.scaleBtn,
              value >= n && { backgroundColor: color },
            ]}
            onPress={() => onChange(n)}
          >
            <Text style={[styles.scaleNum, value >= n && { color: Colors.white }]}>{n}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export function PCOSScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const { pcosEntries, logPCOS } = useHealthStore();
  const [selectedSymptoms, setSelectedSymptoms] = useState<PCOSSymptom[]>([]);
  const [energy, setEnergy] = useState(5);
  const [mood, setMood] = useState(5);
  const [acne, setAcne] = useState(0);
  const [cravings, setCravings] = useState(5);
  const [cycleDay, setCycleDay] = useState<number | undefined>();
  const [insights, setInsights] = useState('');
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleSymptom = (s: PCOSSymptom) => {
    setSelectedSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleSave = async () => {
    if (!user) return;
    await logPCOS(user.id, {
      date: format(new Date(), 'yyyy-MM-dd'),
      cycle_day: cycleDay,
      symptoms: selectedSymptoms,
      energy_level: energy,
      mood_score: mood,
      acne_severity: acne,
      craving_intensity: cravings,
      bloating: selectedSymptoms.includes('bloating'),
    });
    setSaved(true);
    Alert.alert('Logged ✓', 'Your PCOS data has been saved.');
  };

  const loadInsights = async () => {
    if (pcosEntries.length < 3) {
      Alert.alert('Not enough data', 'Log at least 3 days to see AI insights.');
      return;
    }
    setLoadingInsights(true);
    const context = pcosEntries.slice(0, 14).map((e) =>
      `Date: ${e.date}, Energy: ${e.energy_level}, Mood: ${e.mood_score}, Cravings: ${e.craving_intensity}, Symptoms: ${e.symptoms.join(', ')}`
    ).join('\n');
    try {
      const text = await getPCOSInsights(context);
      setInsights(text);
    } finally {
      setLoadingInsights(false);
    }
  };

  const todayEntry = pcosEntries.find((e) => e.date === format(new Date(), 'yyyy-MM-dd'));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🌸 PCOS Tracker</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <LinearGradient colors={['#EC489922', '#9333EA22']} style={styles.pcosHeader}>
          <Text style={styles.pcosTitle}>Today's Check-In</Text>
          <Text style={styles.pcosDate}>{format(new Date(), 'EEEE, MMMM d')}</Text>
          {todayEntry && <Text style={styles.alreadyLogged}>✓ Already logged today</Text>}
        </LinearGradient>

        {/* Cycle Day */}
        <GradientCard style={styles.card}>
          <Text style={styles.cardTitle}>🗓️ Cycle Day</Text>
          <View style={styles.cycleDayRow}>
            {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
              <TouchableOpacity
                key={day}
                style={[styles.dayBtn, cycleDay === day && styles.dayBtnActive]}
                onPress={() => setCycleDay(day)}
              >
                <Text style={[styles.dayNum, cycleDay === day && styles.dayNumActive]}>{day}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </GradientCard>

        {/* Symptoms */}
        <GradientCard style={styles.card}>
          <Text style={styles.cardTitle}>⚡ Symptoms Today</Text>
          <View style={styles.symptomsGrid}>
            {SYMPTOMS.map((s) => (
              <TouchableOpacity
                key={s.key}
                style={[styles.symptomBtn, selectedSymptoms.includes(s.key) && styles.symptomBtnActive]}
                onPress={() => toggleSymptom(s.key)}
              >
                <Text style={styles.symptomEmoji}>{s.emoji}</Text>
                <Text style={[styles.symptomLabel, selectedSymptoms.includes(s.key) && styles.symptomLabelActive]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </GradientCard>

        {/* Scales */}
        <GradientCard style={styles.card}>
          <Text style={styles.cardTitle}>📊 How are you feeling?</Text>
          <ScaleRow label="Energy" value={energy} onChange={setEnergy} color={Colors.success} />
          <ScaleRow label="Mood" value={mood} onChange={setMood} color={Colors.primary} />
          <ScaleRow label="Cravings" value={cravings} onChange={setCravings} color={Colors.secondary} />
          <ScaleRow label="Acne Severity" value={acne} onChange={setAcne} color={Colors.warning} />
        </GradientCard>

        <PrimaryButton title={saved ? '✓ Logged' : 'Save Today\'s Log'} onPress={handleSave} size="lg" />

        {/* AI Insights */}
        <GradientCard style={styles.card} gradient={['#EC489922', '#9333EA22']}>
          <View style={styles.insightHeader}>
            <Brain size={20} color={Colors.secondary} />
            <Text style={styles.cardTitle}>AI Insights</Text>
          </View>
          {insights ? (
            <Text style={styles.insightText}>{insights}</Text>
          ) : (
            <Text style={styles.insightPlaceholder}>
              {pcosEntries.length < 3
                ? `Log ${3 - pcosEntries.length} more days to unlock AI pattern analysis`
                : 'Tap below to analyze your PCOS patterns'}
            </Text>
          )}
          <PrimaryButton
            title={loadingInsights ? 'Analyzing...' : 'Analyze My Patterns'}
            onPress={loadInsights}
            loading={loadingInsights}
            variant="secondary"
            size="sm"
          />
        </GradientCard>

        {/* History */}
        {pcosEntries.length > 0 && (
          <View>
            <Text style={styles.historyTitle}>Recent History</Text>
            {pcosEntries.slice(0, 7).map((entry) => (
              <GradientCard key={entry.id} style={styles.historyCard}>
                <View style={styles.historyRow}>
                  <Text style={styles.historyDate}>{format(new Date(entry.date), 'MMM d')}</Text>
                  <View style={styles.historyStats}>
                    <Text style={styles.historyStat}>⚡{entry.energy_level}</Text>
                    <Text style={styles.historyStat}>😊{entry.mood_score}</Text>
                    <Text style={styles.historyStat}>🍕{entry.craving_intensity}</Text>
                  </View>
                  {entry.symptoms.length > 0 && (
                    <Text style={styles.historySymptoms}>
                      {entry.symptoms.slice(0, 2).map((s) =>
                        SYMPTOMS.find((x) => x.key === s)?.emoji
                      ).join('')}
                    </Text>
                  )}
                </View>
              </GradientCard>
            ))}
          </View>
        )}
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
  content: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: 48 },
  pcosHeader: {
    borderRadius: BorderRadius.xl, padding: Spacing.xl,
    alignItems: 'center', gap: 4,
  },
  pcosTitle: { fontSize: Typography.xl, fontWeight: FontWeight.bold, color: Colors.text },
  pcosDate: { fontSize: Typography.sm, color: Colors.textSecondary },
  alreadyLogged: { fontSize: Typography.sm, color: Colors.success, marginTop: 4 },
  card: { gap: Spacing.md },
  cardTitle: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.text },
  cycleDayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dayBtn: {
    width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.cardBorder,
  },
  dayBtnActive: { backgroundColor: Colors.secondary, borderColor: Colors.secondary },
  dayNum: { fontSize: 11, color: Colors.textSecondary },
  dayNumActive: { color: Colors.white, fontWeight: FontWeight.bold },
  symptomsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  symptomBtn: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    backgroundColor: Colors.background, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder, alignItems: 'center',
    flexDirection: 'row', gap: 6,
  },
  symptomBtnActive: { backgroundColor: Colors.secondary + '22', borderColor: Colors.secondary },
  symptomEmoji: { fontSize: 16 },
  symptomLabel: { fontSize: Typography.sm, color: Colors.textSecondary },
  symptomLabelActive: { color: Colors.secondary, fontWeight: FontWeight.medium },
  scaleSection: { gap: Spacing.sm, marginBottom: Spacing.md },
  scaleHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  scaleLabel: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  scaleValue: { fontSize: Typography.sm, fontWeight: FontWeight.bold },
  scaleRow: { flexDirection: 'row', gap: 4 },
  scaleBtn: {
    flex: 1, paddingVertical: 6, borderRadius: 6,
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.cardBorder,
    alignItems: 'center',
  },
  scaleNum: { fontSize: 10, color: Colors.textSecondary },
  insightHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  insightText: { fontSize: Typography.base, color: Colors.text, lineHeight: 24 },
  insightPlaceholder: { fontSize: Typography.sm, color: Colors.textMuted, fontStyle: 'italic', lineHeight: 22 },
  historyTitle: { fontSize: Typography.md, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: Spacing.sm },
  historyCard: { marginBottom: Spacing.sm, padding: Spacing.md },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  historyDate: { fontSize: Typography.sm, color: Colors.textSecondary, width: 50 },
  historyStats: { flexDirection: 'row', gap: Spacing.md, flex: 1 },
  historyStat: { fontSize: Typography.sm, color: Colors.text },
  historySymptoms: { fontSize: Typography.base },
});
