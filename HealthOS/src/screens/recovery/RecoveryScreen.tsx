import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, Heart, Wind, PenLine, Footprints, Timer } from 'lucide-react-native';
import { Colors, Typography, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { GradientCard } from '../../components/common/GradientCard';
import { PrimaryButton } from '../../components/common/PrimaryButton';
import { generateBingeIntervention } from '../../services/openai';
import { useAuthStore } from '../../stores/authStore';
import { useHealthStore } from '../../stores/healthStore';

type Step = 'main' | 'check_in' | 'intervention' | 'journal';

const MOOD_OPTIONS = ['Anxious', 'Lonely', 'Bored', 'Stressed', 'Sad', 'Angry', 'Numb', 'Overwhelmed'];
const TRIGGER_OPTIONS = [
  'Stress/Anxiety', 'Boredom', 'Social situation', 'Negative emotions',
  'Food restriction earlier', 'Tiredness', 'Habit/routine', 'Celebration',
];

export function RecoveryScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const { logBingeUrge } = useHealthStore();
  const [step, setStep] = useState<Step>('main');
  const [hunger, setHunger] = useState(5);
  const [mood, setMood] = useState('');
  const [trigger, setTrigger] = useState('');
  const [intervention, setIntervention] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [journalText, setJournalText] = useState('');
  const [walkTimer, setWalkTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  const handleBingeUrge = async () => {
    if (!mood || !trigger) {
      Alert.alert('Please select your mood and trigger');
      return;
    }
    setIsLoading(true);
    try {
      const text = await generateBingeIntervention(trigger, hunger, mood);
      setIntervention(text);
      setStep('intervention');

      if (user) {
        await logBingeUrge(user.id, {
          timestamp: new Date().toISOString(),
          trigger,
          hunger_level: hunger,
          mood,
          did_binge: false,
          intervention_used: 'ai_coaching',
        });
      }
    } catch {
      Alert.alert('Error', 'Could not get intervention. Check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const startWalkTimer = () => {
    setWalkTimer(300);
    setTimerActive(true);
    const interval = setInterval(() => {
      setWalkTimer((t) => {
        if (t <= 1) {
          clearInterval(interval);
          setTimerActive(false);
          Alert.alert('Great job! 🎉', 'You completed the 5-minute walk challenge. How do you feel now?');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  if (step === 'main') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Recovery Support</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <LinearGradient colors={['#7C3AED33', '#EC489933']} style={styles.welcomeCard}>
            <Text style={styles.welcomeEmoji}>🤗</Text>
            <Text style={styles.welcomeTitle}>You're Not Alone</Text>
            <Text style={styles.welcomeText}>
              This is a safe, judgment-free space. Whatever you're feeling right now is valid.
              Let me help you through this moment.
            </Text>
          </LinearGradient>

          <Text style={styles.sectionTitle}>How can I help you right now?</Text>

          <TouchableOpacity style={styles.urgentBtn} onPress={() => setStep('check_in')}>
            <LinearGradient colors={['#EC4899', '#9333EA']} style={styles.urgentGradient}>
              <Heart size={24} color={Colors.white} />
              <View>
                <Text style={styles.urgentTitle}>I'm having a binge urge</Text>
                <Text style={styles.urgentSub}>Get immediate AI support</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.toolsGrid}>
            {TOOLS.map((tool) => (
              <TouchableOpacity
                key={tool.id}
                style={styles.toolCard}
                onPress={() => {
                  if (tool.id === 'walk') startWalkTimer();
                  else if (tool.id === 'journal') setStep('journal');
                  else if (tool.id === 'breathe') Alert.alert('Breathe', 'Breathe in for 4 counts, hold 4, out for 6. Repeat 5 times.');
                }}
              >
                <LinearGradient colors={tool.gradient as [string, string]} style={styles.toolIcon}>
                  <tool.Icon size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.toolTitle}>{tool.title}</Text>
                <Text style={styles.toolSub}>{tool.sub}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {timerActive && (
            <GradientCard style={styles.timerCard} gradient={['#10B98133', '#06B6D433']}>
              <Text style={styles.timerEmoji}>🚶‍♀️</Text>
              <Text style={styles.timerValue}>{Math.floor(walkTimer / 60)}:{String(walkTimer % 60).padStart(2, '0')}</Text>
              <Text style={styles.timerLabel}>Walk challenge in progress...</Text>
            </GradientCard>
          )}

          <GradientCard style={styles.affirmCard} gradient={['#7C3AED22', '#06B6D422']}>
            <Text style={styles.affirmTitle}>Remember</Text>
            <Text style={styles.affirmText}>
              "One urge does not define you. One meal does not define you.
              Recovery is not linear, and every moment you choose support is a win."
            </Text>
          </GradientCard>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (step === 'check_in') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep('main')}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Check In</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <GradientCard style={styles.checkCard}>
            <Text style={styles.checkQuestion}>How hungry are you right now?</Text>
            <View style={styles.scaleRow}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[styles.scaleBtn, hunger === n && styles.scaleBtnActive]}
                  onPress={() => setHunger(n)}
                >
                  <Text style={[styles.scaleNum, hunger === n && styles.scaleNumActive]}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.scaleHint}>1 = Not hungry · 10 = Extremely hungry</Text>
          </GradientCard>

          <GradientCard style={styles.checkCard}>
            <Text style={styles.checkQuestion}>What are you feeling right now?</Text>
            <View style={styles.optionsGrid}>
              {MOOD_OPTIONS.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.optionBtn, mood === m && styles.optionBtnActive]}
                  onPress={() => setMood(m)}
                >
                  <Text style={[styles.optionText, mood === m && styles.optionTextActive]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </GradientCard>

          <GradientCard style={styles.checkCard}>
            <Text style={styles.checkQuestion}>What triggered this urge?</Text>
            <View style={styles.optionsGrid}>
              {TRIGGER_OPTIONS.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.optionBtn, trigger === t && styles.optionBtnActive]}
                  onPress={() => setTrigger(t)}
                >
                  <Text style={[styles.optionText, trigger === t && styles.optionTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </GradientCard>

          <PrimaryButton
            title="Get Support Now"
            onPress={handleBingeUrge}
            loading={isLoading}
            style={styles.supportBtn}
            size="lg"
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (step === 'intervention') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep('main')}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Your AI Coach</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <GradientCard style={styles.interventionCard} gradient={['#7C3AED22', '#EC489922']}>
            <View style={styles.coachRow}>
              <LinearGradient colors={Colors.gradient.primary as [string, string]} style={styles.coachAvatar}>
                <Text style={{ fontSize: 18 }}>🧠</Text>
              </LinearGradient>
              <Text style={styles.coachName}>Your AI Coach</Text>
            </View>
            <Text style={styles.interventionText}>{intervention}</Text>
          </GradientCard>

          <Text style={styles.sectionTitle}>Try one of these now:</Text>
          <View style={styles.toolsGrid}>
            {TOOLS.map((tool) => (
              <TouchableOpacity
                key={tool.id}
                style={styles.toolCard}
                onPress={() => {
                  if (tool.id === 'walk') { startWalkTimer(); setStep('main'); }
                  else if (tool.id === 'journal') setStep('journal');
                }}
              >
                <LinearGradient colors={tool.gradient as [string, string]} style={styles.toolIcon}>
                  <tool.Icon size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.toolTitle}>{tool.title}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <PrimaryButton
            title="I'm feeling better ✓"
            onPress={() => setStep('main')}
            style={styles.supportBtn}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Journal
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setStep('main')}>
          <ChevronLeft size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Journal</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <GradientCard style={styles.journalCard}>
          <Text style={styles.checkQuestion}>Write what's on your mind...</Text>
          <Text style={styles.journalHint}>No judgment. No saving to anyone. Just let it out.</Text>
          <TextInput
            style={styles.journalInput}
            value={journalText}
            onChangeText={setJournalText}
            placeholder="Start writing..."
            placeholderTextColor={Colors.textMuted}
            multiline
            autoFocus
          />
        </GradientCard>
        <PrimaryButton title="Done ✓" onPress={() => setStep('main')} style={styles.supportBtn} />
      </ScrollView>
    </SafeAreaView>
  );
}

const TOOLS = [
  { id: 'breathe', title: 'Breathe', sub: '4-4-6 technique', Icon: Wind, gradient: ['#7C3AED', '#5B21B6'] },
  { id: 'walk', title: '5-min Walk', sub: 'Reset your nervous system', Icon: Footprints, gradient: ['#10B981', '#06B6D4'] },
  { id: 'journal', title: 'Journal', sub: 'Write it out', Icon: PenLine, gradient: ['#F59E0B', '#EF4444'] },
  { id: 'delay', title: '20-min Delay', sub: 'Urge surfing timer', Icon: Timer, gradient: ['#EC4899', '#9333EA'] },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.cardBorder,
  },
  headerTitle: { fontSize: Typography.lg, fontWeight: FontWeight.bold, color: Colors.text },
  content: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: 48 },
  welcomeCard: {
    borderRadius: BorderRadius.xl, padding: Spacing.xl,
    alignItems: 'center', gap: Spacing.md,
  },
  welcomeEmoji: { fontSize: 48 },
  welcomeTitle: { fontSize: Typography.xl, fontWeight: FontWeight.bold, color: Colors.text },
  welcomeText: {
    fontSize: Typography.base, color: Colors.textSecondary,
    textAlign: 'center', lineHeight: 24,
  },
  sectionTitle: { fontSize: Typography.md, fontWeight: FontWeight.bold, color: Colors.text, marginTop: Spacing.sm },
  urgentBtn: { borderRadius: BorderRadius.lg, overflow: 'hidden' },
  urgentGradient: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.lg,
    padding: Spacing.xl,
  },
  urgentTitle: { fontSize: Typography.md, fontWeight: FontWeight.bold, color: Colors.white },
  urgentSub: { fontSize: Typography.sm, color: 'rgba(255,255,255,0.7)' },
  toolsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  toolCard: {
    width: '47%', backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg, padding: Spacing.lg,
    gap: Spacing.sm, borderWidth: 1, borderColor: Colors.cardBorder,
  },
  toolIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  toolTitle: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.text },
  toolSub: { fontSize: Typography.xs, color: Colors.textSecondary },
  timerCard: { alignItems: 'center', gap: Spacing.sm },
  timerEmoji: { fontSize: 40 },
  timerValue: { fontSize: Typography.display, fontWeight: FontWeight.extrabold, color: Colors.success },
  timerLabel: { fontSize: Typography.sm, color: Colors.textSecondary },
  affirmCard: { gap: Spacing.sm },
  affirmTitle: { fontSize: Typography.base, fontWeight: FontWeight.bold, color: Colors.primaryLight },
  affirmText: {
    fontSize: Typography.sm, color: Colors.textSecondary,
    lineHeight: 22, fontStyle: 'italic',
  },
  checkCard: { gap: Spacing.md },
  checkQuestion: { fontSize: Typography.md, fontWeight: FontWeight.semibold, color: Colors.text },
  scaleRow: { flexDirection: 'row', gap: Spacing.xs },
  scaleBtn: {
    flex: 1, paddingVertical: Spacing.sm,
    backgroundColor: Colors.background, borderRadius: BorderRadius.sm,
    alignItems: 'center', borderWidth: 1, borderColor: Colors.cardBorder,
  },
  scaleBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  scaleNum: { fontSize: Typography.sm, color: Colors.textSecondary },
  scaleNumActive: { color: Colors.white, fontWeight: FontWeight.bold },
  scaleHint: { fontSize: Typography.xs, color: Colors.textMuted, textAlign: 'center' },
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  optionBtn: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    backgroundColor: Colors.background, borderRadius: BorderRadius.full,
    borderWidth: 1, borderColor: Colors.cardBorder,
  },
  optionBtnActive: { backgroundColor: Colors.primary + '33', borderColor: Colors.primary },
  optionText: { fontSize: Typography.sm, color: Colors.textSecondary },
  optionTextActive: { color: Colors.primaryLight, fontWeight: FontWeight.medium },
  supportBtn: { marginTop: Spacing.md },
  interventionCard: { gap: Spacing.md },
  coachRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  coachAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  coachName: { fontSize: Typography.base, fontWeight: FontWeight.semibold, color: Colors.primaryLight },
  interventionText: { fontSize: Typography.base, color: Colors.text, lineHeight: 24 },
  journalCard: { gap: Spacing.sm },
  journalHint: { fontSize: Typography.sm, color: Colors.textMuted, fontStyle: 'italic' },
  journalInput: {
    minHeight: 200, textAlignVertical: 'top',
    fontSize: Typography.base, color: Colors.text,
    backgroundColor: Colors.background, borderRadius: BorderRadius.md,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.cardBorder,
  },
});
