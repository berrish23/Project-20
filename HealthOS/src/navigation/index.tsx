import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator } from 'react-native';
import {
  LayoutDashboard, UtensilsCrossed, Dumbbell, Brain, User,
} from 'lucide-react-native';
import { Colors } from '../constants/theme';
import { supabase } from '../services/supabase';
import { useAuthStore } from '../stores/authStore';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { FoodLogScreen } from '../screens/nutrition/FoodLogScreen';
import { WorkoutScreen } from '../screens/workout/WorkoutScreen';
import { AICoachScreen } from '../screens/coach/AICoachScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { RecoveryScreen } from '../screens/recovery/RecoveryScreen';
import { PCOSScreen } from '../screens/pcos/PCOSScreen';
import { AnalyticsScreen } from '../screens/analytics/AnalyticsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();
const RootStack = createStackNavigator();

const NAV_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.background,
    card: Colors.surface,
    text: Colors.text,
    border: Colors.cardBorder,
    primary: Colors.primary,
    notification: Colors.secondary,
  },
};

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.cardBorder,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Home"
        component={DashboardScreen}
        options={{ tabBarIcon: ({ color }) => <LayoutDashboard size={22} color={color} />, tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Nutrition"
        component={FoodLogScreen}
        options={{ tabBarIcon: ({ color }) => <UtensilsCrossed size={22} color={color} />, tabBarLabel: 'Nutrition' }}
      />
      <Tab.Screen
        name="Workout"
        component={WorkoutScreen}
        options={{ tabBarIcon: ({ color }) => <Dumbbell size={22} color={color} />, tabBarLabel: 'Workout' }}
      />
      <Tab.Screen
        name="AICoach"
        component={AICoachScreen}
        options={{ tabBarIcon: ({ color }) => <Brain size={22} color={color} />, tabBarLabel: 'AI Coach' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ color }) => <User size={22} color={color} />, tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

function MainStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="PCOS" component={PCOSScreen} />
      <Stack.Screen name="Recovery" component={RecoveryScreen} />
      <Stack.Screen name="Analytics" component={AnalyticsScreen} />
      <Stack.Screen name="FoodLog" component={FoodLogScreen} />
    </Stack.Navigator>
  );
}

export function AppNavigator() {
  const { isAuthenticated, setSession, fetchProfile } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) fetchProfile(session.user.id);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) fetchProfile(session.user.id);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={NAV_THEME}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <RootStack.Screen name="Main" component={MainStackNavigator} />
        ) : (
          <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
