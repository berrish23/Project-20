import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, Plus, Trash2, Check, Dumbbell, Footprints, Activity } from 'lucide-react-native';
import { format } from 'date-fns';
import { Colors, Typography, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { GradientCard } from '../../components/common/GradientCard';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAuthStore } from '../../stores/authStore';
import { useHealthStore } from '../../stores/healthStore';
import type { WorkoutSession, ExerciseSet, SetEntry } from '../../types';

type WorkoutType = 'strength' | 'cardio' | 'walking' | 'yoga' | 'other';

const WORKOUT_TEMPLATES = [
  { name: 'Upper Body Push', exercises: ['Bench Press', 'Shoulder Press', 'Tricep Dips', 'Push Ups'] },
  { name: 'Upper Body Pull', exercises: ['Pull Ups', 'Rows', 'Bicep Curls', 'Face Pulls'] },
  { name: 'Lower Body', exercises: ['Squats', 'Romanian Deadlift', 'Lunges', 'Glute Bridges'] },
  { name: 'Full Body', exercises: ['Deadlift', 'Bench Press', 'Squats', 'Pull Ups'] },
];

function ExerciseRow({ exercise, onUpdate, onRemove }: {
  exercise: ExerciseSet;
  onUpdate: (updated: ExerciseSet) => void;
  onRemove: () => void;
}) {
  const addSet = () => {
    const lastSet = exercise.sets[exercise.sets.length - 1];
    onUpdate({
      ...exercise,
      sets: [...exercise.sets, {
        set_number: exercise.sets.length + 1,
        reps: lastSet?.reps || 10,
        weight_kg: lastSet?.weight_kg || 0,
      }],
    });
  };

  return (
    <View style={styles.exerciseCard}>
      <View style={styles.exerciseHeader}>
        <Text style={styles.exerciseName}>{exercise.exercise_name}</Text>
        <TouchableOpacity onPress={onRemove}>
          <Trash2 size={16} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.setHeader}>
        <Text style={styles.setHeaderText}>Set</Text>
        <Text style={styles.setHeaderText}>Reps</Text>
        <Text style={styles.setHeaderText}>Weight (kg)</Text>
        <Text style={styles.setHeaderText}>✓</Text>
      </View>

      {exercise.sets.map((set, i) => (
        <View key={i} style={styles.setRow}>
          <Text style={styles.setNum}>{set.set_number}</Text>
          <TextInput
            style={styles.setInput}
            value={String(set.reps || '')}
            onChangeText={(v) => {
              const sets = [...exercise.sets];
              sets[i] = { ...sets[i], reps: parseInt(v) || 0 };
              onUpdate({ ...exercise, sets });
            }}
            keyboardType="numeric"
            placeholder="10"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.setInput}
            value={String(set.weight_kg || '')}
            onChangeText={(v) => {
              const sets = [...exercise.sets];
              sets[i] = { ...sets[i], weight_kg: parseFloat(v) || 0 };
              onUpdate({ ...exercise, sets });
            }}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={Colors.textMuted}
          />
          <TouchableOpacity
            style={[styles.setCheck, set.is_pr && styles.setCheckPR]}
            onPress={() => {
              const sets = [...exercise.sets];
              sets[i] = { ...sets[i], is_pr: !sets[i].is_pr };
              onUpdate({ ...exercise, sets });
            }}
          >
            <Check size={14} color={set.is_pr ? Colors.white : Colors.textMuted} />
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity style={styles.addSetBtn} onPress={addSet}>
        <Plus size={14} color={Colors.primary} />
        <Text style={styles.addSetText}>Add Set</Text>
      </TouchableOpacity>
    </View>
  );
}

export function WorkoutScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const { workouts, logWorkout } = useHealthStore();
  const [workoutType, setWorkoutType] = useState<WorkoutType>('strength');
  const [workoutName, setWorkoutName] = useState('');
  const [duration, setDuration] = useState('45');
  const [exercises, setExercises] = useState<ExerciseSet[]>([]);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const startWorkout = (name: string) => {
    setWorkoutName(name);
    setIsActive(true);
  };

  const addExercise = (name: string = newExerciseName) => {
    if (!name.trim()) return;
    setExercises([...exercises, {
      id: Date.now().toString(),
      exercise_name: name,
      sets: [{ set_number: 1, reps: 10, weight_kg: 0 }],
    }]);
    setNewExerciseName('');
  };

  const loadTemplate = (template: typeof WORKOUT_TEMPLATES[0]) => {
    setWorkoutName(template.name);
    setExercises(template.exercises.map((name) => ({
      id: Date.now().toString() + name,
      exercise_name: name,
      sets: [
        { set_number: 1, reps: 10, weight_kg: 0 },
        { set_number: 2, reps: 10, weight_kg: 0 },
        { set_number: 3, reps: 10, weight_kg: 0 },
      ],
    })));
    setIsActive(true);
  };

  const saveWorkout = async () => {
    if (!user || !workoutName) { Alert.alert('Please add a workout name'); return; }
    setIsSaving(true);
    try {
      await logWorkout(user.id, {
        date: format(new Date(), 'yyyy-MM-dd'),
        type: workoutType,
        name: workoutName,
        duration_min: parseInt(duration) || 45,
        exercises,
        started_at: new Date().toISOString(),
        ended_at: new Date().toISOString(),
      });
      Alert.alert('Workout Saved! 💪', `${workoutName} logged successfully.`);
      setIsActive(false);
      setExercises([]);
      setWorkoutName('');
    } finally {
      setIsSaving(false);
    }
  };

  if (isActive) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { setIsActive(false); setExercises([]); }}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <TextInput
            style={styles.workoutNameInput}
            value={workoutName}
            onChangeText={setWorkoutName}
            placeholder="Workout name..."
            placeholderTextColor={Colors.textMuted}
          />
          <TouchableOpacity onPress={saveWorkout}>
            <Check size={24} color={Colors.success} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {exercises.map((ex) => (
            <ExerciseRow
              key={ex.id}
              exercise={ex}
              onUpdate={(updated) => setExercises(exercises.map((e) => e.id === updated.id ? updated : e))}
              onRemove={() => setExercises(exercises.filter((e) => e.id !== ex.id))}
            />
          ))}

          <GradientCard style={styles.addExerciseCard}>
            <TextInput
              style={styles.exerciseInput}
              value={newExerciseName}
              onChangeText={setNewExerciseName}
              placeholder="Exercise name (e.g. Squats)"
              placeholderTextColor={Colors.textMuted}
              onSubmitEditing={() => addExercise()}
              returnKeyType="done"
            />
            <PrimaryButton title="+ Add Exercise" onPress={() => addExercise()} size="sm" />
          </GradientCard>

          <View style={styles.durationRow}>
            <Text style={styles.durationLabel}>Duration (min):</Text>
            <TextInput
              style={styles.durationInput}
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
            />
          </View>

          <PrimaryButton title="Save Workout 💪" onPress={saveWorkout} loading={isSaving} size="lg" />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Workouts</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Type Selector */}
        <View style={styles.typeRow}>
          {([
            { type: 'strength', icon: Dumbbell, label: 'Strength' },
            { type: 'cardio', icon: Activity, label: 'Cardio' },
            { type: 'walking', icon: Footprints, label: 'Walking' },
          ] as const).map(({ type, icon: Icon, label }) => (
            <TouchableOpacity
              key={type}
              style={[styles.typeBtn, workoutType === type && styles.typeBtnActive]}
              onPress={() => setWorkoutType(type)}
            >
              <Icon size={18} color={workoutType === type ? Colors.primary : Colors.textSecondary} />
              <Text style={[styles.typeText, workoutType === type && styles.typeTextActive]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Start */}
        <GradientCard style={styles.quickStart}>
          <Text style={styles.sectionTitle}>Quick Start</Text>
          <TextInput
            style={styles.quickInput}
            value={workoutName}
            onChangeText={setWorkoutName}
            placeholder="Workout name..."
            placeholderTextColor={Colors.textMuted}
          />
          <PrimaryButton title="Start Empty Workout" onPress={() => startWorkout(workoutName || 'My Workout')} />
        </GradientCard>

        {/* Templates */}
        <Text style={styles.sectionTitle}>Templates</Text>
        {WORKOUT_TEMPLATES.map((t) => (
          <TouchableOpacity key={t.name} style={styles.templateCard} onPress={() => loadTemplate(t)}>
            <View style={styles.templateLeft}>
              <Text style={styles.templateName}>{t.name}</Text>
              <Text style={styles.templateExercises}>{t.exercises.join(' · ')}</Text>
            </View>
            <LinearGradient colors={Colors.gradient.primary as [string, string]} style={styles.templatePlay}>
              <Text style={styles.templatePlayText}>▶</Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}

        {/* Recent */}
        {workouts.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Recent Workouts</Text>
            {workouts.slice(0, 5).map((w) => (
              <GradientCard key={w.id} style={styles.recentCard}>
                <View style={styles.recentRow}>
                  <View>
                    <Text style={styles.recentName}>{w.name}</Text>
                    <Text style={styles.recentDate}>{format(new Date(w.date), 'MMM d')} · {w.duration_min} min</Text>
                  </View>
                  {w.exercises && (
                    <Text style={styles.recentSets}>
                      {w.exercises.reduce((s, e) => s + e.sets.length, 0)} sets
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
  workoutNameInput: {
    flex: 1, marginHorizontal: Spacing.md,
    fontSize: Typography.lg, fontWeight: FontWeight.bold, color: Colors.text,
    textAlign: 'center',
  },
  content: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: 48 },
  typeRow: { flexDirection: 'row', gap: Spacing.sm },
  typeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder, backgroundColor: Colors.surfaceElevated,
  },
  typeBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '22' },
  typeText: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  typeTextActive: { color: Colors.primaryLight },
  quickStart: { gap: Spacing.md },
  sectionTitle: { fontSize: Typography.md, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 4 },
  quickInput: {
    backgroundColor: Colors.background, borderRadius: BorderRadius.md,
    padding: Spacing.md, fontSize: Typography.base, color: Colors.text,
    borderWidth: 1, borderColor: Colors.cardBorder,
  },
  templateCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, borderWidth: 1, borderColor: Colors.cardBorder, marginBottom: Spacing.sm,
  },
  templateLeft: { flex: 1 },
  templateName: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.text },
  templateExercises: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2 },
  templatePlay: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  templatePlayText: { color: Colors.white, fontSize: Typography.sm },
  exerciseCard: {
    backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, borderWidth: 1, borderColor: Colors.cardBorder, gap: Spacing.sm,
  },
  exerciseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  exerciseName: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.text },
  setHeader: { flexDirection: 'row', paddingBottom: 4 },
  setHeaderText: { flex: 1, fontSize: Typography.xs, color: Colors.textMuted, textAlign: 'center' },
  setRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  setNum: { flex: 1, fontSize: Typography.sm, color: Colors.textSecondary, textAlign: 'center' },
  setInput: {
    flex: 1, backgroundColor: Colors.background, borderRadius: 8,
    padding: 8, fontSize: Typography.sm, color: Colors.text, textAlign: 'center',
    borderWidth: 1, borderColor: Colors.cardBorder, marginHorizontal: 4,
  },
  setCheck: {
    width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.cardBorder, backgroundColor: Colors.background,
  },
  setCheckPR: { backgroundColor: Colors.success, borderColor: Colors.success },
  addSetBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    justifyContent: 'center', paddingVertical: Spacing.sm,
  },
  addSetText: { fontSize: Typography.sm, color: Colors.primary, fontWeight: FontWeight.medium },
  addExerciseCard: { gap: Spacing.sm },
  exerciseInput: {
    backgroundColor: Colors.background, borderRadius: BorderRadius.md,
    padding: Spacing.md, fontSize: Typography.base, color: Colors.text,
    borderWidth: 1, borderColor: Colors.cardBorder,
  },
  durationRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  durationLabel: { fontSize: Typography.base, color: Colors.textSecondary },
  durationInput: {
    backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.md,
    padding: Spacing.md, fontSize: Typography.base, color: Colors.text,
    width: 80, textAlign: 'center', borderWidth: 1, borderColor: Colors.cardBorder,
  },
  recentCard: { marginBottom: Spacing.sm },
  recentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  recentName: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.text },
  recentDate: { fontSize: Typography.xs, color: Colors.textSecondary },
  recentSets: { fontSize: Typography.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
});
