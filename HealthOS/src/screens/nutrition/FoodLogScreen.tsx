import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { Mic, Camera, Type, ChevronLeft, Trash2, Plus, Check } from 'lucide-react-native';
import { format } from 'date-fns';
import { Colors, Typography, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { GradientCard } from '../../components/common/GradientCard';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { ProgressBar } from '../../components/common/ProgressBar';
import { useAuthStore } from '../../stores/authStore';
import { useNutritionStore } from '../../stores/nutritionStore';
import { parseFoodFromText, parseFoodFromImage, ParsedFoodLog } from '../../services/openai';
import { MACRO_COLORS } from '../../constants/config';
import type { FoodEntry } from '../../types';

type LogMode = 'select' | 'text' | 'voice' | 'image' | 'review';

export function FoodLogScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const { todayStats, todayEntries, addFoodEntry, removeFoodEntry, customFoods } = useNutritionStore();
  const [mode, setMode] = useState<LogMode>('select');
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedFoods, setParsedFoods] = useState<ParsedFoodLog['foods']>([]);
  const [mealType, setMealType] = useState<FoodEntry['meal_type']>('breakfast');
  const [isRecording, setIsRecording] = useState(false);
  const [activeMeal, setActiveMeal] = useState<FoodEntry['meal_type']>('breakfast');

  const processText = async (input: string) => {
    if (!input.trim()) return;
    setIsProcessing(true);
    try {
      const result = await parseFoodFromText(input);
      setParsedFoods(result.foods);
      if (result.meal_type) setMealType(result.meal_type as FoodEntry['meal_type']);
      setMode('review');
    } catch {
      Alert.alert('Error', 'Could not parse your food. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const processImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed'); return; }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setIsProcessing(true);
      try {
        const parsed = await parseFoodFromImage(result.assets[0].base64);
        setParsedFoods(parsed.foods);
        setMode('review');
      } catch {
        Alert.alert('Error', 'Could not analyze the image.');
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const confirmLog = async () => {
    if (!user) return;
    const date = format(new Date(), 'yyyy-MM-dd');
    for (const food of parsedFoods) {
      await addFoodEntry({
        user_id: user.id,
        date,
        meal_type: mealType,
        food_name: food.name,
        quantity: food.quantity,
        unit: food.unit,
        calories: food.calories,
        protein_g: food.protein_g,
        carbs_g: food.carbs_g,
        fat_g: food.fat_g,
        fiber_g: food.fiber_g,
        logged_at: new Date().toISOString(),
        log_method: mode === 'image' ? 'image' : 'text',
      });
    }
    setParsedFoods([]);
    setText('');
    setMode('select');
    Alert.alert('Logged! ✓', `${parsedFoods.length} food${parsedFoods.length > 1 ? 's' : ''} added.`);
  };

  const calTarget = user?.daily_calorie_target || 1600;
  const proteinTarget = user?.daily_protein_target || 120;

  const getMealEntries = (meal: FoodEntry['meal_type']) =>
    todayEntries.filter((e) => e.meal_type === meal);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Food Log</Text>
          <Text style={styles.headerDate}>{format(new Date(), 'MMM d')}</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Daily Summary */}
          <GradientCard style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryVal, { color: MACRO_COLORS.calories }]}>{Math.round(todayStats.calories)}</Text>
                <Text style={styles.summaryLabel}>kcal</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryVal, { color: MACRO_COLORS.protein }]}>{Math.round(todayStats.protein_g)}g</Text>
                <Text style={styles.summaryLabel}>protein</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryVal, { color: MACRO_COLORS.carbs }]}>{Math.round(todayStats.carbs_g)}g</Text>
                <Text style={styles.summaryLabel}>carbs</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryVal, { color: MACRO_COLORS.fat }]}>{Math.round(todayStats.fat_g)}g</Text>
                <Text style={styles.summaryLabel}>fat</Text>
              </View>
            </View>
            <ProgressBar value={todayStats.calories} target={calTarget} color={MACRO_COLORS.calories} label="Calories" />
            <ProgressBar value={todayStats.protein_g} target={proteinTarget} color={MACRO_COLORS.protein} label="Protein" />
          </GradientCard>

          {/* Log Mode Selector */}
          {mode === 'select' && (
            <View style={styles.modeGrid}>
              <TouchableOpacity style={styles.modeCard} onPress={() => setMode('text')}>
                <LinearGradient colors={['#7C3AED', '#9333EA']} style={styles.modeGradient}>
                  <Type size={28} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.modeTitle}>Type</Text>
                <Text style={styles.modeSub}>Natural language</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modeCard} onPress={() => setMode('voice')}>
                <LinearGradient colors={['#EC4899', '#F43F5E']} style={styles.modeGradient}>
                  <Mic size={28} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.modeTitle}>Voice</Text>
                <Text style={styles.modeSub}>Speak your meal</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modeCard} onPress={processImage}>
                <LinearGradient colors={['#F59E0B', '#EF4444']} style={styles.modeGradient}>
                  {isProcessing ? <ActivityIndicator color={Colors.white} /> : <Camera size={28} color={Colors.white} />}
                </LinearGradient>
                <Text style={styles.modeTitle}>Photo</Text>
                <Text style={styles.modeSub}>AI estimates macros</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Text Input Mode */}
          {mode === 'text' && (
            <GradientCard style={styles.inputCard}>
              <Text style={styles.inputLabel}>Describe what you ate:</Text>
              <Text style={styles.inputHint}>e.g. "Breakfast was 40g oats, 1 scoop whey, banana"</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Type your meal here..."
                placeholderTextColor={Colors.textMuted}
                value={text}
                onChangeText={setText}
                multiline
                autoFocus
              />

              {/* Quick suggestions */}
              {customFoods.length > 0 && (
                <View>
                  <Text style={styles.suggestLabel}>Recent meals:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {customFoods.slice(0, 5).map((f) => (
                      <TouchableOpacity
                        key={f.id}
                        style={styles.suggestionChip}
                        onPress={() => setText(f.name)}
                      >
                        <Text style={styles.suggestionText}>{f.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              <View style={styles.inputActions}>
                <PrimaryButton title="Cancel" onPress={() => setMode('select')} variant="ghost" size="sm" style={styles.flex1} />
                <PrimaryButton title="Analyze" onPress={() => processText(text)} loading={isProcessing} size="sm" style={styles.flex2} />
              </View>
            </GradientCard>
          )}

          {/* Voice Mode */}
          {mode === 'voice' && (
            <GradientCard style={styles.inputCard}>
              <Text style={styles.inputLabel}>Voice Logging</Text>
              <Text style={styles.inputHint}>Tap the mic and speak your meal naturally</Text>
              <View style={styles.voiceHint}>
                <Text style={styles.voiceHintText}>
                  💡 "Lunch was 2 rotis with 120g chickpeas and a cup of chai with no sugar"
                </Text>
              </View>
              <TextInput
                style={styles.textInput}
                placeholder="Or type here after speaking..."
                placeholderTextColor={Colors.textMuted}
                value={text}
                onChangeText={setText}
                multiline
              />
              <View style={styles.inputActions}>
                <PrimaryButton title="Cancel" onPress={() => setMode('select')} variant="ghost" size="sm" style={styles.flex1} />
                <PrimaryButton title="Analyze" onPress={() => processText(text)} loading={isProcessing} size="sm" style={styles.flex2} />
              </View>
            </GradientCard>
          )}

          {/* Review parsed foods */}
          {mode === 'review' && (
            <GradientCard style={styles.reviewCard}>
              <Text style={styles.reviewTitle}>Review & Confirm</Text>

              <View style={styles.mealTypeRow}>
                {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((mt) => (
                  <TouchableOpacity
                    key={mt}
                    style={[styles.mealTypeBtn, mealType === mt && styles.mealTypeBtnActive]}
                    onPress={() => setMealType(mt)}
                  >
                    <Text style={[styles.mealTypeTxt, mealType === mt && styles.mealTypeTxtActive]}>
                      {mt.charAt(0).toUpperCase() + mt.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {parsedFoods.map((food, i) => (
                <View key={i} style={styles.parsedFood}>
                  <View style={styles.parsedFoodInfo}>
                    <Text style={styles.parsedFoodName}>{food.name}</Text>
                    <Text style={styles.parsedFoodQty}>{food.quantity} {food.unit}</Text>
                  </View>
                  <View style={styles.parsedFoodMacros}>
                    <Text style={[styles.macroChip, { color: MACRO_COLORS.calories }]}>{food.calories} kcal</Text>
                    <Text style={[styles.macroChip, { color: MACRO_COLORS.protein }]}>{food.protein_g}g P</Text>
                    <Text style={[styles.macroChip, { color: MACRO_COLORS.carbs }]}>{food.carbs_g}g C</Text>
                    <Text style={[styles.macroChip, { color: MACRO_COLORS.fat }]}>{food.fat_g}g F</Text>
                  </View>
                  <TouchableOpacity onPress={() => setParsedFoods(parsedFoods.filter((_, j) => j !== i))}>
                    <Trash2 size={16} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              ))}

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={[styles.totalVal, { color: MACRO_COLORS.calories }]}>
                  {parsedFoods.reduce((s, f) => s + f.calories, 0)} kcal
                </Text>
                <Text style={[styles.totalVal, { color: MACRO_COLORS.protein }]}>
                  {parsedFoods.reduce((s, f) => s + f.protein_g, 0).toFixed(0)}g P
                </Text>
              </View>

              <View style={styles.inputActions}>
                <PrimaryButton title="Edit" onPress={() => setMode('text')} variant="secondary" size="sm" style={styles.flex1} />
                <PrimaryButton title="Confirm Log ✓" onPress={confirmLog} size="sm" style={styles.flex2} />
              </View>
            </GradientCard>
          )}

          {/* Meals List */}
          <Text style={styles.mealsTitle}>Today's Meals</Text>
          {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((meal) => {
            const entries = getMealEntries(meal);
            const mealCals = entries.reduce((s, e) => s + e.calories, 0);
            const emoji = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '🍎' }[meal];
            return (
              <GradientCard key={meal} style={styles.mealSection}>
                <TouchableOpacity
                  style={styles.mealHeader}
                  onPress={() => {
                    setActiveMeal(meal);
                    setMealType(meal);
                    setMode('text');
                  }}
                >
                  <Text style={styles.mealEmoji}>{emoji}</Text>
                  <View style={styles.flex1}>
                    <Text style={styles.mealName}>{meal.charAt(0).toUpperCase() + meal.slice(1)}</Text>
                    <Text style={styles.mealCals}>{mealCals} kcal</Text>
                  </View>
                  <Plus size={20} color={Colors.primary} />
                </TouchableOpacity>
                {entries.map((entry) => (
                  <View key={entry.id} style={styles.entryRow}>
                    <View style={styles.flex1}>
                      <Text style={styles.entryName}>{entry.food_name}</Text>
                      <Text style={styles.entryDetail}>{entry.quantity} {entry.unit} · {entry.calories} kcal · {entry.protein_g}g P</Text>
                    </View>
                    <TouchableOpacity onPress={() => removeFoodEntry(entry.id)}>
                      <Trash2 size={14} color={Colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                ))}
              </GradientCard>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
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
  headerDate: { fontSize: Typography.sm, color: Colors.textSecondary },
  summaryCard: { margin: Spacing.xl, marginBottom: Spacing.md, gap: Spacing.sm },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: Spacing.sm },
  summaryItem: { alignItems: 'center' },
  summaryVal: { fontSize: Typography.xl, fontWeight: FontWeight.bold },
  summaryLabel: { fontSize: Typography.xs, color: Colors.textMuted },
  modeGrid: { flexDirection: 'row', gap: Spacing.md, paddingHorizontal: Spacing.xl, marginVertical: Spacing.md },
  modeCard: {
    flex: 1, alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, borderWidth: 1, borderColor: Colors.cardBorder,
  },
  modeGradient: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  modeTitle: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.text },
  modeSub: { fontSize: Typography.xs, color: Colors.textSecondary, textAlign: 'center' },
  inputCard: { margin: Spacing.xl, gap: Spacing.md },
  inputLabel: { fontSize: Typography.md, fontWeight: FontWeight.semibold, color: Colors.text },
  inputHint: { fontSize: Typography.sm, color: Colors.textSecondary, fontStyle: 'italic' },
  textInput: {
    backgroundColor: Colors.background, borderRadius: BorderRadius.md,
    padding: Spacing.lg, fontSize: Typography.base, color: Colors.text,
    minHeight: 100, textAlignVertical: 'top',
    borderWidth: 1, borderColor: Colors.cardBorder,
  },
  voiceHint: {
    backgroundColor: Colors.primary + '22', borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  voiceHintText: { fontSize: Typography.sm, color: Colors.primaryLight, lineHeight: 20 },
  suggestLabel: { fontSize: Typography.xs, color: Colors.textMuted, marginBottom: Spacing.sm },
  suggestionChip: {
    backgroundColor: Colors.primary + '22', borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.primary + '44',
  },
  suggestionText: { fontSize: Typography.sm, color: Colors.primaryLight },
  inputActions: { flexDirection: 'row', gap: Spacing.sm },
  flex1: { flex: 1 },
  flex2: { flex: 2 },
  reviewCard: { margin: Spacing.xl, gap: Spacing.md },
  reviewTitle: { fontSize: Typography.lg, fontWeight: FontWeight.bold, color: Colors.text },
  mealTypeRow: { flexDirection: 'row', gap: Spacing.sm },
  mealTypeBtn: {
    flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder, alignItems: 'center',
  },
  mealTypeBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '22' },
  mealTypeTxt: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  mealTypeTxtActive: { color: Colors.primary },
  parsedFood: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: Colors.cardBorder,
  },
  parsedFoodInfo: { flex: 1 },
  parsedFoodName: { fontSize: Typography.base, fontWeight: FontWeight.medium, color: Colors.text },
  parsedFoodQty: { fontSize: Typography.xs, color: Colors.textSecondary },
  parsedFoodMacros: { flexDirection: 'row', gap: 6, marginRight: Spacing.sm },
  macroChip: { fontSize: 11, fontWeight: FontWeight.semibold },
  totalRow: {
    flexDirection: 'row', gap: Spacing.md, paddingTop: Spacing.sm,
    justifyContent: 'flex-end', alignItems: 'center',
  },
  totalLabel: { fontSize: Typography.sm, color: Colors.textSecondary, flex: 1 },
  totalVal: { fontSize: Typography.sm, fontWeight: FontWeight.bold },
  mealsTitle: {
    fontSize: Typography.md, fontWeight: FontWeight.bold, color: Colors.text,
    paddingHorizontal: Spacing.xl, marginTop: Spacing.md, marginBottom: Spacing.sm,
  },
  mealSection: { marginHorizontal: Spacing.xl, marginBottom: Spacing.sm, gap: 0 },
  mealHeader: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  mealEmoji: { fontSize: 20 },
  mealName: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.text },
  mealCals: { fontSize: Typography.xs, color: Colors.textSecondary },
  entryRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1, borderTopColor: Colors.cardBorder,
  },
  entryName: { fontSize: Typography.sm, fontWeight: FontWeight.medium, color: Colors.text },
  entryDetail: { fontSize: Typography.xs, color: Colors.textSecondary },
});
