import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, Dimensions, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Colors, Typography, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { useAuthStore } from '../../stores/authStore';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '🧠',
    title: 'Your AI Health OS',
    subtitle: 'One app. Every health goal. AI does the heavy lifting.',
    gradient: ['#7C3AED', '#5B21B6'],
  },
  {
    id: '2',
    emoji: '🎙️',
    title: 'Just Speak It',
    subtitle: '"Had oatmeal, 2 rotis, and walked 8k steps." Done. AI handles the rest.',
    gradient: ['#EC4899', '#9333EA'],
  },
  {
    id: '3',
    emoji: '🩺',
    title: 'PCOS-Aware AI',
    subtitle: 'Tracks your cycle, symptoms, cravings, and energy. Gives PCOS-specific guidance.',
    gradient: ['#06B6D4', '#7C3AED'],
  },
  {
    id: '4',
    emoji: '💪',
    title: 'Your Recovery Partner',
    subtitle: 'Binge urges happen. Tap for immediate support — no judgment, just tools.',
    gradient: ['#10B981', '#06B6D4'],
  },
];

type Screen = 'slides' | 'auth' | 'profile';

export function OnboardingScreen() {
  const [screen, setScreen] = useState<Screen>('slides');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const flatRef = useRef<FlatList>(null);
  const { signIn, signUp, isLoading } = useAuthStore();

  const handleAuth = async () => {
    setError('');
    try {
      if (isSignUp) {
        if (!name.trim()) { setError('Please enter your name'); return; }
        await signUp(email, password, name);
      } else {
        await signIn(email, password);
      }
    } catch (e: any) {
      setError(e.message || 'Something went wrong');
    }
  };

  if (screen === 'auth') {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <LinearGradient colors={['#0A0A0F', '#12121A']} style={styles.flex}>
          <ScrollView contentContainerStyle={styles.authContainer} keyboardShouldPersistTaps="handled">
            <Text style={styles.authLogo}>HealthOS</Text>
            <Text style={styles.authTitle}>{isSignUp ? 'Create Account' : 'Welcome Back'}</Text>
            <Text style={styles.authSubtitle}>
              {isSignUp ? 'Start your health transformation' : 'Continue your journey'}
            </Text>

            {isSignUp && (
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor={Colors.textMuted}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            )}
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={Colors.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={Colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <PrimaryButton
              title={isSignUp ? 'Create Account' : 'Sign In'}
              onPress={handleAuth}
              loading={isLoading}
              style={styles.authBtn}
            />

            <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)} style={styles.switchBtn}>
              <Text style={styles.switchText}>
                {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                <Text style={{ color: Colors.primary }}>{isSignUp ? 'Sign In' : 'Create one'}</Text>
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </LinearGradient>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.flex}>
      <StatusBar style="light" />
      <FlatList
        ref={flatRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setActiveIndex(idx);
        }}
        renderItem={({ item }) => (
          <LinearGradient colors={item.gradient as [string, string]} style={[styles.slide, { width }]}>
            <Text style={styles.slideEmoji}>{item.emoji}</Text>
            <Text style={styles.slideTitle}>{item.title}</Text>
            <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
          </LinearGradient>
        )}
        keyExtractor={(item) => item.id}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
          ))}
        </View>

        {activeIndex === SLIDES.length - 1 ? (
          <PrimaryButton title="Get Started" onPress={() => setScreen('auth')} style={styles.ctaBtn} size="lg" />
        ) : (
          <View style={styles.navRow}>
            <TouchableOpacity onPress={() => setScreen('auth')}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.nextBtn}
              onPress={() => {
                flatRef.current?.scrollToIndex({ index: activeIndex + 1 });
                setActiveIndex(activeIndex + 1);
              }}
            >
              <LinearGradient colors={Colors.gradient.primary as [string, string]} style={styles.nextGradient}>
                <Text style={styles.nextText}>Next →</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  slideEmoji: { fontSize: 80, marginBottom: 30 },
  slideTitle: {
    fontSize: Typography.xxxl,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: 16,
  },
  slideSubtitle: {
    fontSize: Typography.md,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 26,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 48,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  dots: { flexDirection: 'row', gap: 8, marginBottom: 32 },
  dot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  dotActive: { width: 24, backgroundColor: Colors.white },
  ctaBtn: { width: '100%' },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  skipText: { color: 'rgba(255,255,255,0.6)', fontSize: Typography.base },
  nextBtn: { borderRadius: BorderRadius.md, overflow: 'hidden' },
  nextGradient: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: BorderRadius.md,
  },
  nextText: { color: Colors.white, fontWeight: FontWeight.semibold, fontSize: Typography.base },
  authContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: 80,
    paddingBottom: 40,
  },
  authLogo: {
    fontSize: Typography.xxl,
    fontWeight: FontWeight.extrabold,
    color: Colors.primary,
    marginBottom: 32,
  },
  authTitle: {
    fontSize: Typography.xxxl,
    fontWeight: FontWeight.extrabold,
    color: Colors.text,
    marginBottom: 8,
  },
  authSubtitle: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    marginBottom: 36,
  },
  input: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    fontSize: Typography.base,
    color: Colors.text,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  error: {
    color: Colors.error,
    fontSize: Typography.sm,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  authBtn: { marginTop: 8, width: '100%' },
  switchBtn: { marginTop: Spacing.xl, alignItems: 'center' },
  switchText: { color: Colors.textSecondary, fontSize: Typography.base },
});
