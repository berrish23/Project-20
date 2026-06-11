import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, Send, Brain } from 'lucide-react-native';
import { format } from 'date-fns';
import { Colors, Typography, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { chatWithCoach } from '../../services/openai';
import { useAuthStore } from '../../stores/authStore';
import { useNutritionStore } from '../../stores/nutritionStore';
import { useHealthStore } from '../../stores/healthStore';
import type { ChatMessage } from '../../types';

const QUICK_PROMPTS = [
  "Why am I hungry today?",
  "How's my protein intake?",
  "PCOS-friendly snack ideas",
  "Help with a binge urge",
  "Analyze my sleep patterns",
  "Workout suggestion for today",
];

export function AICoachScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const { todayStats } = useNutritionStore();
  const { latestWeight, sleepEntries, steps, pcosEntries } = useHealthStore();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      role: 'assistant',
      content: `Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your HealthOS AI coach. I have access to your health data and can help with nutrition, workouts, PCOS, recovery, and more. What's on your mind?`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const listRef = useRef<FlatList>(null);

  const getUserContext = () => {
    const lastSleep = sleepEntries[sleepEntries.length - 1];
    const lastPcos = pcosEntries[0];
    return `
User: ${user?.name}, Age: ${user?.age || 'unknown'}
Goals: Calorie target ${user?.daily_calorie_target}kcal, Protein target ${user?.daily_protein_target}g
Has PCOS: ${user?.has_pcos ? 'Yes' : 'No'}
Today's nutrition: ${todayStats.calories}kcal, ${todayStats.protein_g}g protein, ${todayStats.carbs_g}g carbs, ${todayStats.fat_g}g fat
Water: ${(todayStats.water_ml / 1000).toFixed(1)}L
Steps: ${steps}
Current weight: ${latestWeight || 'not logged'}kg
Last sleep: ${lastSleep ? `${lastSleep.duration_hours.toFixed(1)}h (${lastSleep.quality_score ? `quality: ${lastSleep.quality_score}/10` : 'quality not rated'})` : 'not logged'}
${lastPcos ? `PCOS today: energy ${lastPcos.energy_level}/10, mood ${lastPcos.mood_score}/10, cravings ${lastPcos.craving_intensity}/10` : ''}
    `.trim();
  };

  const sendMessage = async (text: string = input) => {
    if (!text.trim() || isLoading) return;
    setInput('');

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const allMsgs = [...messages, userMsg];
      const reply = await chatWithCoach(allMsgs, getUserContext());
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I'm having trouble connecting right now. Please check your internet connection.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <LinearGradient colors={Colors.gradient.primary as [string, string]} style={styles.headerIcon}>
              <Brain size={18} color={Colors.white} />
            </LinearGradient>
            <View>
              <Text style={styles.headerTitle}>AI Coach</Text>
              <Text style={styles.headerSub}>Nutritionist · Fitness · PCOS</Text>
            </View>
          </View>
          <View style={{ width: 24 }} />
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          ListFooterComponent={
            isLoading ? (
              <View style={styles.typingIndicator}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.typingText}>Thinking...</Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
              {item.role === 'assistant' && (
                <LinearGradient colors={Colors.gradient.primary as [string, string]} style={styles.assistantAvatar}>
                  <Brain size={12} color={Colors.white} />
                </LinearGradient>
              )}
              <View style={[styles.bubbleContent, item.role === 'user' ? styles.userContent : styles.assistantContent]}>
                <Text style={[styles.bubbleText, item.role === 'user' && styles.userText]}>
                  {item.content}
                </Text>
                <Text style={styles.timestamp}>
                  {format(new Date(item.timestamp), 'HH:mm')}
                </Text>
              </View>
            </View>
          )}
        />

        {/* Quick prompts */}
        {messages.length <= 2 && (
          <View style={styles.quickPromptsWrap}>
            <FlatList
              data={QUICK_PROMPTS}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickPrompts}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.promptChip} onPress={() => sendMessage(item)}>
                  <Text style={styles.promptText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask your AI coach anything..."
            placeholderTextColor={Colors.textMuted}
            multiline
            returnKeyType="send"
            onSubmitEditing={() => sendMessage()}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || isLoading) && styles.sendBtnDisabled]}
            onPress={() => sendMessage()}
            disabled={!input.trim() || isLoading}
          >
            <LinearGradient
              colors={input.trim() ? Colors.gradient.primary as [string, string] : [Colors.textMuted, Colors.textMuted]}
              style={styles.sendGradient}
            >
              <Send size={18} color={Colors.white} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: Typography.md, fontWeight: FontWeight.bold, color: Colors.text },
  headerSub: { fontSize: Typography.xs, color: Colors.textSecondary },
  messageList: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  bubble: { flexDirection: 'row', marginBottom: Spacing.md, alignItems: 'flex-end' },
  userBubble: { justifyContent: 'flex-end' },
  assistantBubble: { justifyContent: 'flex-start', gap: Spacing.sm },
  assistantAvatar: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  bubbleContent: {
    maxWidth: '78%', borderRadius: BorderRadius.lg, padding: Spacing.md,
  },
  userContent: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  assistantContent: {
    backgroundColor: Colors.surfaceElevated,
    borderBottomLeftRadius: 4,
    borderWidth: 1, borderColor: Colors.cardBorder,
  },
  bubbleText: { fontSize: Typography.base, color: Colors.text, lineHeight: 22 },
  userText: { color: Colors.white },
  timestamp: { fontSize: 10, color: Colors.textMuted, marginTop: 4, alignSelf: 'flex-end' },
  typingIndicator: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  typingText: { fontSize: Typography.sm, color: Colors.textSecondary },
  quickPromptsWrap: { borderTopWidth: 1, borderTopColor: Colors.cardBorder },
  quickPrompts: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, gap: Spacing.sm },
  promptChip: {
    backgroundColor: Colors.primary + '22', borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderWidth: 1, borderColor: Colors.primary + '44',
  },
  promptText: { fontSize: Typography.sm, color: Colors.primaryLight },
  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderTopWidth: 1, borderTopColor: Colors.cardBorder, gap: Spacing.sm,
  },
  input: {
    flex: 1, backgroundColor: Colors.surfaceElevated, borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    fontSize: Typography.base, color: Colors.text, maxHeight: 100,
    borderWidth: 1, borderColor: Colors.cardBorder,
  },
  sendBtn: { borderRadius: 22 },
  sendBtnDisabled: { opacity: 0.5 },
  sendGradient: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
