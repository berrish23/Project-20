import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { FoodEntry, CustomFood, NutritionDay } from '../types';
import { format } from 'date-fns';

interface NutritionState {
  todayEntries: FoodEntry[];
  customFoods: CustomFood[];
  todayStats: NutritionDay;
  isLoading: boolean;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  fetchTodayEntries: (userId: string) => Promise<void>;
  fetchCustomFoods: (userId: string) => Promise<void>;
  addFoodEntry: (entry: Omit<FoodEntry, 'id'>) => Promise<void>;
  removeFoodEntry: (id: string) => Promise<void>;
  saveCustomFood: (food: Omit<CustomFood, 'id'>) => Promise<void>;
  updateWater: (userId: string, ml: number) => Promise<void>;
  getEntriesForDate: (userId: string, date: string) => Promise<FoodEntry[]>;
}

const emptyStats = (): NutritionDay => ({
  date: format(new Date(), 'yyyy-MM-dd'),
  calories: 0,
  protein_g: 0,
  carbs_g: 0,
  fat_g: 0,
  fiber_g: 0,
  water_ml: 0,
  sugar_g: 0,
  sodium_mg: 0,
});

export const useNutritionStore = create<NutritionState>((set, get) => ({
  todayEntries: [],
  customFoods: [],
  todayStats: emptyStats(),
  isLoading: false,
  selectedDate: format(new Date(), 'yyyy-MM-dd'),

  setSelectedDate: (date) => set({ selectedDate: date }),

  fetchTodayEntries: async (userId) => {
    const date = get().selectedDate;
    set({ isLoading: true });
    const { data } = await supabase
      .from('food_entries')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .order('logged_at', { ascending: true });

    const entries = (data || []) as FoodEntry[];
    const stats = entries.reduce(
      (acc, e) => ({
        ...acc,
        calories: acc.calories + e.calories,
        protein_g: acc.protein_g + e.protein_g,
        carbs_g: acc.carbs_g + e.carbs_g,
        fat_g: acc.fat_g + e.fat_g,
        fiber_g: acc.fiber_g + (e.fiber_g || 0),
      }),
      emptyStats()
    );

    const { data: waterData } = await supabase
      .from('water_logs')
      .select('amount_ml')
      .eq('user_id', userId)
      .eq('date', date);

    stats.water_ml = (waterData || []).reduce((sum: number, w: any) => sum + w.amount_ml, 0);
    stats.date = date;

    set({ todayEntries: entries, todayStats: stats, isLoading: false });
  },

  fetchCustomFoods: async (userId) => {
    const { data } = await supabase
      .from('custom_foods')
      .select('*')
      .eq('user_id', userId)
      .order('frequency', { ascending: false });
    set({ customFoods: (data || []) as CustomFood[] });
  },

  addFoodEntry: async (entry) => {
    const { data } = await supabase.from('food_entries').insert(entry).select().single();
    if (data) {
      const entries = [...get().todayEntries, data as FoodEntry];
      const stats = get().todayStats;
      set({
        todayEntries: entries,
        todayStats: {
          ...stats,
          calories: stats.calories + data.calories,
          protein_g: stats.protein_g + data.protein_g,
          carbs_g: stats.carbs_g + data.carbs_g,
          fat_g: stats.fat_g + data.fat_g,
          fiber_g: stats.fiber_g + (data.fiber_g || 0),
        },
      });
    }
  },

  removeFoodEntry: async (id) => {
    const entry = get().todayEntries.find((e) => e.id === id);
    await supabase.from('food_entries').delete().eq('id', id);
    if (entry) {
      const stats = get().todayStats;
      set({
        todayEntries: get().todayEntries.filter((e) => e.id !== id),
        todayStats: {
          ...stats,
          calories: stats.calories - entry.calories,
          protein_g: stats.protein_g - entry.protein_g,
          carbs_g: stats.carbs_g - entry.carbs_g,
          fat_g: stats.fat_g - entry.fat_g,
          fiber_g: stats.fiber_g - (entry.fiber_g || 0),
        },
      });
    }
  },

  saveCustomFood: async (food) => {
    const existing = get().customFoods.find((f) => f.name.toLowerCase() === food.name.toLowerCase());
    if (existing) {
      await supabase
        .from('custom_foods')
        .update({ frequency: existing.frequency + 1, last_used: new Date().toISOString() })
        .eq('id', existing.id);
    } else {
      const { data } = await supabase.from('custom_foods').insert(food).select().single();
      if (data) set({ customFoods: [...get().customFoods, data as CustomFood] });
    }
  },

  updateWater: async (userId, ml) => {
    const date = get().selectedDate;
    await supabase.from('water_logs').insert({
      user_id: userId,
      date,
      amount_ml: ml,
      logged_at: new Date().toISOString(),
    });
    const stats = get().todayStats;
    set({ todayStats: { ...stats, water_ml: stats.water_ml + ml } });
  },

  getEntriesForDate: async (userId, date) => {
    const { data } = await supabase
      .from('food_entries')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date);
    return (data || []) as FoodEntry[];
  },
}));
