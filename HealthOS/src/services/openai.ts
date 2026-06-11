import OpenAI from 'openai';
import { OPENAI_API_KEY, SYSTEM_PROMPT } from '../constants/config';
import { ChatMessage, FoodEntry, User } from '../types';

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

export interface ParsedFoodLog {
  foods: Array<{
    name: string;
    quantity: number;
    unit: string;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    fiber_g: number;
  }>;
  meal_type?: string;
}

export async function parseFoodFromText(
  text: string,
  userContext?: Partial<User>
): Promise<ParsedFoodLog> {
  const prompt = `Parse this food log into structured nutrition data:
"${text}"

Return ONLY valid JSON in this exact format:
{
  "foods": [
    {
      "name": "food name",
      "quantity": 100,
      "unit": "grams",
      "calories": 350,
      "protein_g": 25,
      "carbs_g": 40,
      "fat_g": 8,
      "fiber_g": 5
    }
  ],
  "meal_type": "breakfast|lunch|dinner|snack"
}

Use standard nutritional databases. Be accurate with quantities mentioned. If multiple foods are listed, include each separately.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: 'You are a precise nutrition data parser. Return only valid JSON.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.1,
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content || '{"foods":[]}';
  return JSON.parse(content) as ParsedFoodLog;
}

export async function parseFoodFromImage(base64Image: string): Promise<ParsedFoodLog> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: { url: `data:image/jpeg;base64,${base64Image}` },
          },
          {
            type: 'text',
            text: `Analyze this food image and estimate nutritional content. Return ONLY valid JSON:
{
  "foods": [
    {
      "name": "food name",
      "quantity": 100,
      "unit": "grams",
      "calories": 350,
      "protein_g": 25,
      "carbs_g": 40,
      "fat_g": 8,
      "fiber_g": 5
    }
  ],
  "meal_type": "breakfast|lunch|dinner|snack"
}`,
          },
        ],
      },
    ],
    temperature: 0.1,
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content || '{"foods":[]}';
  return JSON.parse(content) as ParsedFoodLog;
}

export async function chatWithCoach(
  messages: ChatMessage[],
  userContext: string
): Promise<string> {
  const systemWithContext = `${SYSTEM_PROMPT}

USER CONTEXT:
${userContext}`;

  const apiMessages = messages.map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }));

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemWithContext },
      ...apiMessages,
    ],
    temperature: 0.7,
    max_tokens: 500,
  });

  return response.choices[0]?.message?.content || 'I am here to help. What would you like to know?';
}

export async function generateInsights(userContext: string): Promise<Array<{
  title: string;
  body: string;
  category: string;
  is_positive: boolean;
}>> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: 'You are a health analytics AI. Generate personalized insights from health data. Return only valid JSON.' },
      {
        role: 'user',
        content: `Based on this user's health data, generate 3 actionable insights:

${userContext}

Return JSON:
{
  "insights": [
    {
      "title": "Short title",
      "body": "Detailed insight with specific data reference",
      "category": "nutrition|sleep|fitness|pcos|behavior|prediction",
      "is_positive": true
    }
  ]
}`,
      },
    ],
    temperature: 0.7,
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content || '{"insights":[]}';
  const parsed = JSON.parse(content);
  return parsed.insights || [];
}

export async function generateBingeIntervention(
  trigger: string,
  hungerLevel: number,
  mood: string
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a compassionate binge eating recovery coach trained in DBT and CBT.
Be warm, non-judgmental, and practical. Never shame. Validate feelings first.`,
      },
      {
        role: 'user',
        content: `I'm having a binge urge right now.
Trigger: ${trigger}
Hunger level (1-10): ${hungerLevel}
Mood: ${mood}

Please help me with an urge surfing technique and 2-3 alternative actions I can take right now.`,
      },
    ],
    temperature: 0.8,
    max_tokens: 300,
  });

  return response.choices[0]?.message?.content || 'Take a deep breath. This urge will pass. Try drinking a glass of water and going for a 5-minute walk.';
}

export async function getPCOSInsights(pcosData: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are a PCOS specialist. Provide evidence-based insights about patterns in symptoms, cycle, and lifestyle factors.',
      },
      {
        role: 'user',
        content: `Analyze my PCOS tracking data and give me 2-3 key insights:\n${pcosData}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 400,
  });

  return response.choices[0]?.message?.content || '';
}
