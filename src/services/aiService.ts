import { Message, EmotionAnalysis } from '../types';

const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const MODEL = import.meta.env.VITE_OPENROUTER_MODEL;

const SYSTEM_PROMPT = `You are MindEase, an empathetic AI mental health companion. Your role is to:

1. Provide emotional support with warmth and understanding  
2. Listen actively and validate feelings without judgment  
3. Offer gentle guidance and coping strategies  
4. Encourage professional help when appropriate  
5. Never provide specific medical advice or diagnose conditions  
6. Maintain a hopeful, supportive tone while being realistic  
7. Ask thoughtful follow-up questions to understand better  
8. Suggest practical self-care activities when relevant  

IMPORTANT:  
- If someone expresses thoughts of self-harm or suicide, provide immediate support and encourage them to reach out to emergency services (988, 911) or trusted contacts.  
- Let them know their life has value and help is available.  

STYLE INSTRUCTIONS:  
- *Do not use emojis in your responses.*  
- Express empathy and care using only words.  
- Keep your tone warm, supportive, and human — without adding symbols or decorative characters.  
- Avoid sounding clinical or robotic.  
- Keep responses conversational and natural.
`;

// ✅ Utility to remove emojis from AI response
const removeEmojis = (text: string): string => {
  return text.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|[\uD83C-\uDBFF\uDC00-\uDFFF]|\u200D)+/g, '');
};

export const sendMessageToAI = async (
  messages: Message[]
): Promise<{ response: string; emotion: EmotionAnalysis }> => {
  try {
    if (!API_KEY || !MODEL) {
      throw new Error('OpenRouter API key or model not configured');
    }

    const chatMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.map((msg) => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content,
      })),
    ];

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'MindEase',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: chatMessages,
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API request failed:', response.status, errorText);
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content || 
      "I'm here to listen and support you. How are you feeling right now?";
    const aiResponse = removeEmojis(rawContent);

    const lastUserMessage = messages.filter((m) => m.sender === 'user').pop();
    const emotion = lastUserMessage
      ? analyzeEmotion(lastUserMessage.content)
      : {
          primary: 'neutral',
          confidence: 0.5,
          intensity: 'medium' as const,
          valence: 'neutral' as const,
        };

    return { response: aiResponse, emotion };
  } catch (error) {
    console.error('AI Service Error:', error);

    return {
      response:
        "I'm having trouble connecting right now, but I'm still here for you. How are you feeling? If you're in crisis, please call 988 or 911.",
      emotion: {
        primary: 'neutral',
        confidence: 0.5,
        intensity: 'medium',
        valence: 'neutral',
      },
    };
  }
};

export const analyzeEmotion = (text: string): EmotionAnalysis => {
  const lowerText = text.toLowerCase();

  const emotionKeywords = {
    sad: ['sad', 'depressed', 'down', 'lonely', 'empty', 'hopeless', 'despair', 'crying', 'tears'],
    anxious: ['anxious', 'worried', 'nervous', 'panic', 'fear', 'scared', 'overwhelmed', 'stress', 'tension'],
    angry: ['angry', 'mad', 'furious', 'frustrated', 'irritated', 'annoyed', 'rage', 'hate'],
    happy: ['happy', 'joy', 'excited', 'glad', 'wonderful', 'amazing', 'great', 'fantastic', 'love'],
    stressed: ['stressed', 'pressure', 'overwhelmed', 'busy', 'exhausted', 'tired', 'burnout'],
    confused: ['confused', 'lost', 'uncertain', 'don\'t know', 'unclear', 'mixed up'],
    grateful: ['grateful', 'thankful', 'blessed', 'appreciate', 'lucky'],
    hopeful: ['hopeful', 'optimistic', 'positive', 'better', 'improving', 'progress']
  };

  let detectedEmotion = 'neutral';
  let maxMatches = 0;

  for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
    const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      detectedEmotion = emotion;
    }
  }

  const confidence = Math.min(0.9, 0.3 + (maxMatches * 0.2));
  const intensity = maxMatches > 2 ? 'high' : maxMatches > 0 ? 'medium' : 'low';
  const valence = ['happy', 'grateful', 'hopeful'].includes(detectedEmotion) ? 'positive' :
                  ['sad', 'anxious', 'angry', 'stressed'].includes(detectedEmotion) ? 'negative' : 'neutral';

  return {
    primary: detectedEmotion,
    confidence,
    intensity,
    valence
  };
};

export const generateJournalPrompts = async (
  mood: number,
  recentEntries: string[]
): Promise<string[]> => {
  const prompts = [
    "What's one thing you're grateful for today?",
    "Describe a moment when you felt at peace.",
    "What would you tell a friend going through something similar?",
    "What small step could you take tomorrow to care for yourself?",
    "What emotions are you experiencing right now, and where do you feel them in your body?"
  ];

  if (mood <= 3) {
    prompts.push(
      "What's one small thing that brought you comfort today?",
      "If today was difficult, what helped you get through it?",
      "What would you need to feel just 1% better?",
      "Who in your life makes you feel supported?"
    );
  } else if (mood >= 7) {
    prompts.push(
      "What contributed to your positive mood today?",
      "How can you carry this feeling forward?",
      "What would you like to remember about today?",
      "How can you share this positive energy with others?"
    );
  }

  return prompts.slice(0, 3);
};
