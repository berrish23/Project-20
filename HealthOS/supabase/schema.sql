-- HealthOS Database Schema

-- Profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  age INTEGER,
  height_cm REAL,
  current_weight_kg REAL,
  goal_weight_kg REAL,
  activity_level TEXT DEFAULT 'moderate',
  has_pcos BOOLEAN DEFAULT false,
  dietary_restrictions TEXT[],
  daily_calorie_target INTEGER DEFAULT 1600,
  daily_protein_target INTEGER DEFAULT 120,
  daily_carb_target INTEGER DEFAULT 160,
  daily_fat_target INTEGER DEFAULT 55,
  daily_water_target_ml INTEGER DEFAULT 2500,
  daily_step_target INTEGER DEFAULT 8000,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Food Entries
CREATE TABLE food_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner','snack')),
  food_name TEXT NOT NULL,
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  calories REAL NOT NULL DEFAULT 0,
  protein_g REAL NOT NULL DEFAULT 0,
  carbs_g REAL NOT NULL DEFAULT 0,
  fat_g REAL NOT NULL DEFAULT 0,
  fiber_g REAL DEFAULT 0,
  sugar_g REAL DEFAULT 0,
  sodium_mg REAL DEFAULT 0,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  log_method TEXT DEFAULT 'text',
  custom_food_id UUID
);

CREATE INDEX idx_food_entries_user_date ON food_entries(user_id, date);

-- Custom Foods (Health Memory)
CREATE TABLE custom_foods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  calories_per_100g REAL,
  protein_per_100g REAL,
  carbs_per_100g REAL,
  fat_per_100g REAL,
  default_quantity REAL DEFAULT 100,
  default_unit TEXT DEFAULT 'grams',
  frequency INTEGER DEFAULT 1,
  last_used TIMESTAMPTZ DEFAULT NOW(),
  is_meal BOOLEAN DEFAULT false,
  ingredients JSONB
);

CREATE INDEX idx_custom_foods_user ON custom_foods(user_id, frequency DESC);

-- Water Logs
CREATE TABLE water_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  amount_ml INTEGER NOT NULL,
  logged_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_water_logs_user_date ON water_logs(user_id, date);

-- Weight Entries
CREATE TABLE weight_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  weight_kg REAL NOT NULL,
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE INDEX idx_weight_entries_user_date ON weight_entries(user_id, date);

-- Sleep Entries
CREATE TABLE sleep_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  bedtime TEXT,
  wake_time TEXT,
  duration_hours REAL NOT NULL,
  quality_score INTEGER CHECK (quality_score BETWEEN 1 AND 10),
  notes TEXT,
  UNIQUE(user_id, date)
);

CREATE INDEX idx_sleep_entries_user_date ON sleep_entries(user_id, date);

-- Workout Sessions
CREATE TABLE workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  duration_min INTEGER NOT NULL,
  calories_burned INTEGER,
  notes TEXT,
  exercises JSONB,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

CREATE INDEX idx_workout_sessions_user_date ON workout_sessions(user_id, date);

-- PCOS Entries
CREATE TABLE pcos_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  cycle_day INTEGER,
  symptoms TEXT[],
  energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 10),
  mood_score INTEGER CHECK (mood_score BETWEEN 1 AND 10),
  acne_severity INTEGER CHECK (acne_severity BETWEEN 0 AND 10),
  craving_intensity INTEGER CHECK (craving_intensity BETWEEN 1 AND 10),
  bloating BOOLEAN DEFAULT false,
  notes TEXT,
  UNIQUE(user_id, date)
);

CREATE INDEX idx_pcos_entries_user_date ON pcos_entries(user_id, date);

-- Binge Entries (Recovery Tracking)
CREATE TABLE binge_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  trigger TEXT,
  hunger_level INTEGER CHECK (hunger_level BETWEEN 1 AND 10),
  mood TEXT,
  did_binge BOOLEAN DEFAULT false,
  intervention_used TEXT,
  notes TEXT
);

CREATE INDEX idx_binge_entries_user ON binge_entries(user_id);

-- Habit Entries
CREATE TABLE habit_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  protein_goal_met BOOLEAN DEFAULT false,
  water_goal_met BOOLEAN DEFAULT false,
  sleep_goal_met BOOLEAN DEFAULT false,
  steps_goal_met BOOLEAN DEFAULT false,
  workout_completed BOOLEAN DEFAULT false,
  medication_taken BOOLEAN DEFAULT false,
  no_binge BOOLEAN DEFAULT true,
  UNIQUE(user_id, date)
);

CREATE INDEX idx_habit_entries_user_date ON habit_entries(user_id, date);

-- Medications
CREATE TABLE medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  times TEXT[],
  is_active BOOLEAN DEFAULT true,
  notes TEXT
);

-- Medication Logs
CREATE TABLE medication_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  medication_id UUID NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  scheduled_time TEXT,
  taken_at TIMESTAMPTZ,
  taken BOOLEAN DEFAULT false
);

CREATE INDEX idx_medication_logs_user_date ON medication_logs(user_id, date);

-- Body Measurements
CREATE TABLE body_measurements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  waist_cm REAL,
  hips_cm REAL,
  chest_cm REAL,
  left_arm_cm REAL,
  right_arm_cm REAL,
  left_thigh_cm REAL,
  right_thigh_cm REAL,
  body_fat_percent REAL,
  notes TEXT
);

CREATE INDEX idx_body_measurements_user_date ON body_measurements(user_id, date);

-- AI Insights
CREATE TABLE ai_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE DEFAULT CURRENT_DATE,
  category TEXT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  is_positive BOOLEAN DEFAULT true,
  action TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_insights_user_date ON ai_insights(user_id, date DESC);

-- Gamification
CREATE TABLE gamification (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  total_xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  achievements JSONB DEFAULT '[]',
  weekly_xp INTEGER DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE sleep_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pcos_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE binge_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE body_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamification ENABLE ROW LEVEL SECURITY;

-- Generic RLS policy helper
DO $$
DECLARE
  t TEXT;
  tables TEXT[] := ARRAY[
    'profiles','food_entries','custom_foods','water_logs','weight_entries',
    'sleep_entries','workout_sessions','pcos_entries','binge_entries',
    'habit_entries','medications','medication_logs','body_measurements',
    'ai_insights','gamification'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('CREATE POLICY "Users access own data" ON %I USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid())', t);
  END LOOP;
  EXECUTE 'CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (id = auth.uid())';
END $$;
