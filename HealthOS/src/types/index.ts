export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  age?: number;
  height_cm?: number;
  current_weight_kg?: number;
  goal_weight_kg?: number;
  activity_level?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  has_pcos?: boolean;
  dietary_restrictions?: string[];
  daily_calorie_target?: number;
  daily_protein_target?: number;
  daily_carb_target?: number;
  daily_fat_target?: number;
  daily_water_target_ml?: number;
  daily_step_target?: number;
  created_at: string;
}

export interface FoodEntry {
  id: string;
  user_id: string;
  date: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  food_name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g?: number;
  sugar_g?: number;
  sodium_mg?: number;
  logged_at: string;
  log_method: 'voice' | 'image' | 'text' | 'quick' | 'custom';
  custom_food_id?: string;
}

export interface CustomFood {
  id: string;
  user_id: string;
  name: string;
  calories_per_100g?: number;
  protein_per_100g?: number;
  carbs_per_100g?: number;
  fat_per_100g?: number;
  default_quantity: number;
  default_unit: string;
  frequency: number;
  last_used: string;
  is_meal: boolean;
  ingredients?: MealIngredient[];
}

export interface MealIngredient {
  food_name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface NutritionDay {
  date: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  water_ml: number;
  sugar_g: number;
  sodium_mg: number;
}

export interface WeightEntry {
  id: string;
  user_id: string;
  date: string;
  weight_kg: number;
  notes?: string;
  logged_at: string;
}

export interface WorkoutSession {
  id: string;
  user_id: string;
  date: string;
  type: 'strength' | 'cardio' | 'walking' | 'yoga' | 'other';
  name: string;
  duration_min: number;
  calories_burned?: number;
  notes?: string;
  exercises?: ExerciseSet[];
  started_at: string;
  ended_at?: string;
}

export interface ExerciseSet {
  id: string;
  exercise_name: string;
  sets: SetEntry[];
  notes?: string;
}

export interface SetEntry {
  set_number: number;
  reps?: number;
  weight_kg?: number;
  duration_sec?: number;
  distance_m?: number;
  is_pr?: boolean;
}

export interface SleepEntry {
  id: string;
  user_id: string;
  date: string;
  bedtime: string;
  wake_time: string;
  duration_hours: number;
  quality_score?: number;
  notes?: string;
}

export interface PCOSEntry {
  id: string;
  user_id: string;
  date: string;
  cycle_day?: number;
  symptoms: PCOSSymptom[];
  energy_level: number;
  mood_score: number;
  acne_severity: number;
  craving_intensity: number;
  bloating: boolean;
  notes?: string;
}

export type PCOSSymptom =
  | 'acne'
  | 'bloating'
  | 'fatigue'
  | 'headache'
  | 'cramps'
  | 'mood_swings'
  | 'brain_fog'
  | 'increased_appetite';

export interface BingeEntry {
  id: string;
  user_id: string;
  timestamp: string;
  trigger: string;
  hunger_level: number;
  mood: string;
  did_binge: boolean;
  intervention_used?: string;
  notes?: string;
}

export interface HabitEntry {
  id: string;
  user_id: string;
  date: string;
  protein_goal_met: boolean;
  water_goal_met: boolean;
  sleep_goal_met: boolean;
  steps_goal_met: boolean;
  workout_completed: boolean;
  medication_taken: boolean;
  no_binge: boolean;
}

export interface MedicationEntry {
  id: string;
  user_id: string;
  name: string;
  dosage: string;
  frequency: string;
  times: string[];
  is_active: boolean;
  notes?: string;
}

export interface MedicationLog {
  id: string;
  user_id: string;
  medication_id: string;
  date: string;
  scheduled_time: string;
  taken_at?: string;
  taken: boolean;
}

export interface BodyMeasurement {
  id: string;
  user_id: string;
  date: string;
  waist_cm?: number;
  hips_cm?: number;
  chest_cm?: number;
  left_arm_cm?: number;
  right_arm_cm?: number;
  left_thigh_cm?: number;
  right_thigh_cm?: number;
  body_fat_percent?: number;
  notes?: string;
}

export interface AIInsight {
  id: string;
  user_id: string;
  date: string;
  category: 'nutrition' | 'sleep' | 'fitness' | 'pcos' | 'behavior' | 'prediction';
  title: string;
  body: string;
  is_positive: boolean;
  action?: string;
}

export interface DailyStats {
  date: string;
  calories_consumed: number;
  calories_burned: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  water_ml: number;
  steps: number;
  sleep_hours: number;
  weight_kg?: number;
  workout_minutes: number;
  binge_urges: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface GamificationData {
  total_xp: number;
  level: number;
  current_streak: number;
  longest_streak: number;
  achievements: Achievement[];
  weekly_xp: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned_at?: string;
  progress?: number;
  total?: number;
}
