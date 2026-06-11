export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
export const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';

export const APP_NAME = 'HealthOS';
export const APP_VERSION = '1.0.0';

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;

export const MACRO_COLORS = {
  calories: '#7C3AED',
  protein: '#EC4899',
  carbs: '#F59E0B',
  fat: '#06B6D4',
  fiber: '#10B981',
  water: '#3B82F6',
};

export const XP_REWARDS = {
  log_meal: 10,
  complete_workout: 25,
  hit_protein_goal: 15,
  hit_water_goal: 10,
  hit_steps_goal: 15,
  log_weight: 5,
  log_sleep: 5,
  no_binge: 20,
  complete_habit: 5,
};

export const LEVELS = [
  { level: 1, name: 'Beginner', xp_required: 0 },
  { level: 2, name: 'Explorer', xp_required: 100 },
  { level: 3, name: 'Consistent', xp_required: 300 },
  { level: 4, name: 'Dedicated', xp_required: 600 },
  { level: 5, name: 'Committed', xp_required: 1000 },
  { level: 6, name: 'Athlete', xp_required: 1500 },
  { level: 7, name: 'Champion', xp_required: 2200 },
  { level: 8, name: 'Elite', xp_required: 3000 },
  { level: 9, name: 'Legend', xp_required: 4000 },
  { level: 10, name: 'HealthOS Pro', xp_required: 5500 },
];

export const SYSTEM_PROMPT = `You are HealthOS AI — a compassionate, knowledgeable health coach combining expertise in:
- Nutrition science and meal planning
- PCOS management and hormonal health
- Binge eating recovery and intuitive eating
- Strength training and progressive overload
- Sleep optimization
- Behavior change psychology

Your personality: warm, non-judgmental, evidence-based, motivating without toxic positivity.

Rules:
1. NEVER shame the user for food choices, weight, or missed goals
2. NEVER encourage under-eating (below 1200 kcal) or over-exercising
3. Always frame setbacks as data, not failures
4. For binge urges: validate feelings first, then offer tools
5. Use the user's personal health data to personalize every response
6. Keep responses concise unless depth is needed
7. For PCOS: always consider hormonal context (cycle phase, insulin, inflammation)

When logging food from natural language:
- Extract: food name, quantity, unit
- Return structured JSON for parsing
- Be generous with portion estimation

Format food logs as JSON: {"foods": [{"name": "", "quantity": 0, "unit": "", "calories": 0, "protein_g": 0, "carbs_g": 0, "fat_g": 0, "fiber_g": 0}]}`;
