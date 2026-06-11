import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { User } from '../types';

interface AuthState {
  user: User | null;
  session: any;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setSession: (session: any) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  fetchProfile: (userId: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  isLoading: false,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setSession: (session) => set({ session }),

  signIn: async (email, password) => {
    set({ isLoading: true });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      set({ session: data.session });
      if (data.user) await get().fetchProfile(data.user.id);
    } finally {
      set({ isLoading: false });
    }
  },

  signUp: async (email, password, name) => {
    set({ isLoading: true });
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      if (data.user) {
        await supabase.from('profiles').insert({
          id: data.user.id,
          email,
          name,
          daily_calorie_target: 1600,
          daily_protein_target: 120,
          daily_carb_target: 160,
          daily_fat_target: 55,
          daily_water_target_ml: 2500,
          daily_step_target: 8000,
          created_at: new Date().toISOString(),
        });
        await get().fetchProfile(data.user.id);
      }
    } finally {
      set({ isLoading: false });
    }
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null, isAuthenticated: false });
  },

  fetchProfile: async (userId) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) set({ user: data as User, isAuthenticated: true });
  },

  updateProfile: async (updates) => {
    const { user } = get();
    if (!user) return;
    await supabase.from('profiles').update(updates).eq('id', user.id);
    set({ user: { ...user, ...updates } });
  },
}));
