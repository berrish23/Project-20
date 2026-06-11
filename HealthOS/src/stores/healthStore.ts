import { create } from 'zustand';
import { supabase } from '../services/supabase';
import {
  WeightEntry, SleepEntry, WorkoutSession, PCOSEntry,
  BingeEntry, HabitEntry, BodyMeasurement, AIInsight,
  GamificationData
} from '../types';
import { format, subDays } from 'date-fns';

interface HealthState {
  weights: WeightEntry[];
  latestWeight: number | null;
  sleepEntries: SleepEntry[];
  workouts: WorkoutSession[];
  pcosEntries: PCOSEntry[];
  bingeEntries: BingeEntry[];
  habitEntries: HabitEntry[];
  measurements: BodyMeasurement[];
  insights: AIInsight[];
  gamification: GamificationData;
  steps: number;
  isLoading: boolean;

  fetchWeights: (userId: string, days?: number) => Promise<void>;
  logWeight: (userId: string, weight: number, notes?: string) => Promise<void>;
  fetchSleep: (userId: string, days?: number) => Promise<void>;
  logSleep: (userId: string, entry: Omit<SleepEntry, 'id' | 'user_id'>) => Promise<void>;
  fetchWorkouts: (userId: string, days?: number) => Promise<void>;
  logWorkout: (userId: string, session: Omit<WorkoutSession, 'id' | 'user_id'>) => Promise<void>;
  fetchPCOS: (userId: string) => Promise<void>;
  logPCOS: (userId: string, entry: Omit<PCOSEntry, 'id' | 'user_id'>) => Promise<void>;
  logBingeUrge: (userId: string, entry: Omit<BingeEntry, 'id' | 'user_id'>) => Promise<void>;
  fetchHabits: (userId: string) => Promise<void>;
  updateHabit: (userId: string, habit: Partial<HabitEntry>) => Promise<void>;
  fetchMeasurements: (userId: string) => Promise<void>;
  logMeasurement: (userId: string, m: Omit<BodyMeasurement, 'id' | 'user_id'>) => Promise<void>;
  fetchInsights: (userId: string) => Promise<void>;
  setSteps: (steps: number) => void;
  fetchGamification: (userId: string) => Promise<void>;
  addXP: (userId: string, xp: number) => Promise<void>;
}

const defaultGamification: GamificationData = {
  total_xp: 0,
  level: 1,
  current_streak: 0,
  longest_streak: 0,
  achievements: [],
  weekly_xp: 0,
};

export const useHealthStore = create<HealthState>((set, get) => ({
  weights: [],
  latestWeight: null,
  sleepEntries: [],
  workouts: [],
  pcosEntries: [],
  bingeEntries: [],
  habitEntries: [],
  measurements: [],
  insights: [],
  gamification: defaultGamification,
  steps: 0,
  isLoading: false,

  fetchWeights: async (userId, days = 30) => {
    const from = format(subDays(new Date(), days), 'yyyy-MM-dd');
    const { data } = await supabase
      .from('weight_entries')
      .select('*')
      .eq('user_id', userId)
      .gte('date', from)
      .order('date', { ascending: true });
    const entries = (data || []) as WeightEntry[];
    const latest = entries.length ? entries[entries.length - 1].weight_kg : null;
    set({ weights: entries, latestWeight: latest });
  },

  logWeight: async (userId, weight, notes) => {
    const date = format(new Date(), 'yyyy-MM-dd');
    const entry = {
      user_id: userId,
      date,
      weight_kg: weight,
      notes,
      logged_at: new Date().toISOString(),
    };
    const { data } = await supabase.from('weight_entries').upsert(entry, { onConflict: 'user_id,date' }).select().single();
    if (data) {
      const weights = get().weights.filter((w) => w.date !== date);
      set({ weights: [...weights, data as WeightEntry], latestWeight: weight });
    }
  },

  fetchSleep: async (userId, days = 14) => {
    const from = format(subDays(new Date(), days), 'yyyy-MM-dd');
    const { data } = await supabase
      .from('sleep_entries')
      .select('*')
      .eq('user_id', userId)
      .gte('date', from)
      .order('date', { ascending: true });
    set({ sleepEntries: (data || []) as SleepEntry[] });
  },

  logSleep: async (userId, entry) => {
    const { data } = await supabase
      .from('sleep_entries')
      .upsert({ user_id: userId, ...entry }, { onConflict: 'user_id,date' })
      .select()
      .single();
    if (data) {
      const entries = get().sleepEntries.filter((s) => s.date !== entry.date);
      set({ sleepEntries: [...entries, data as SleepEntry] });
    }
  },

  fetchWorkouts: async (userId, days = 30) => {
    const from = format(subDays(new Date(), days), 'yyyy-MM-dd');
    const { data } = await supabase
      .from('workout_sessions')
      .select('*')
      .eq('user_id', userId)
      .gte('date', from)
      .order('date', { ascending: false });
    set({ workouts: (data || []) as WorkoutSession[] });
  },

  logWorkout: async (userId, session) => {
    const { data } = await supabase
      .from('workout_sessions')
      .insert({ user_id: userId, ...session })
      .select()
      .single();
    if (data) set({ workouts: [data as WorkoutSession, ...get().workouts] });
  },

  fetchPCOS: async (userId) => {
    const from = format(subDays(new Date(), 90), 'yyyy-MM-dd');
    const { data } = await supabase
      .from('pcos_entries')
      .select('*')
      .eq('user_id', userId)
      .gte('date', from)
      .order('date', { ascending: false });
    set({ pcosEntries: (data || []) as PCOSEntry[] });
  },

  logPCOS: async (userId, entry) => {
    const { data } = await supabase
      .from('pcos_entries')
      .upsert({ user_id: userId, ...entry }, { onConflict: 'user_id,date' })
      .select()
      .single();
    if (data) {
      const entries = get().pcosEntries.filter((p) => p.date !== entry.date);
      set({ pcosEntries: [data as PCOSEntry, ...entries] });
    }
  },

  logBingeUrge: async (userId, entry) => {
    const { data } = await supabase
      .from('binge_entries')
      .insert({ user_id: userId, ...entry })
      .select()
      .single();
    if (data) set({ bingeEntries: [data as BingeEntry, ...get().bingeEntries] });
  },

  fetchHabits: async (userId) => {
    const from = format(subDays(new Date(), 7), 'yyyy-MM-dd');
    const { data } = await supabase
      .from('habit_entries')
      .select('*')
      .eq('user_id', userId)
      .gte('date', from)
      .order('date', { ascending: false });
    set({ habitEntries: (data || []) as HabitEntry[] });
  },

  updateHabit: async (userId, habit) => {
    const date = format(new Date(), 'yyyy-MM-dd');
    await supabase
      .from('habit_entries')
      .upsert({ user_id: userId, date, ...habit }, { onConflict: 'user_id,date' });
    await get().fetchHabits(userId);
  },

  fetchMeasurements: async (userId) => {
    const { data } = await supabase
      .from('body_measurements')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });
    set({ measurements: (data || []) as BodyMeasurement[] });
  },

  logMeasurement: async (userId, m) => {
    const { data } = await supabase
      .from('body_measurements')
      .insert({ user_id: userId, ...m })
      .select()
      .single();
    if (data) set({ measurements: [data as BodyMeasurement, ...get().measurements] });
  },

  fetchInsights: async (userId) => {
    const { data } = await supabase
      .from('ai_insights')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(10);
    set({ insights: (data || []) as AIInsight[] });
  },

  setSteps: (steps) => set({ steps }),

  fetchGamification: async (userId) => {
    const { data } = await supabase
      .from('gamification')
      .select('*')
      .eq('user_id', userId)
      .single();
    if (data) set({ gamification: data as GamificationData });
  },

  addXP: async (userId, xp) => {
    const current = get().gamification;
    const newXP = current.total_xp + xp;
    const level = calculateLevel(newXP);
    const updated = { ...current, total_xp: newXP, level, weekly_xp: current.weekly_xp + xp };
    await supabase
      .from('gamification')
      .upsert({ user_id: userId, ...updated }, { onConflict: 'user_id' });
    set({ gamification: updated });
  },
}));

function calculateLevel(xp: number): number {
  if (xp >= 5500) return 10;
  if (xp >= 4000) return 9;
  if (xp >= 3000) return 8;
  if (xp >= 2200) return 7;
  if (xp >= 1500) return 6;
  if (xp >= 1000) return 5;
  if (xp >= 600) return 4;
  if (xp >= 300) return 3;
  if (xp >= 100) return 2;
  return 1;
}
