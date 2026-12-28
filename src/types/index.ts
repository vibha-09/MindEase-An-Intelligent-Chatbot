export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  emergencyContact?: EmergencyContact;
}

export interface EmergencyContact {
  name: string;
  phone: string;
  email?: string;
  relationship: string;
}

export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: string;
  emotion?: EmotionAnalysis;
}

export interface EmotionAnalysis {
  primary: string;
  confidence: number;
  intensity: 'low' | 'medium' | 'high';
  valence: 'positive' | 'negative' | 'neutral';
}

export interface JournalEntry {
  id: string;
  userId: string;
  date: string;
  mood: number; // 1-10 scale
  title: string;
  content: string;
  emotions: string[];
  gratitude?: string[];
  challenges?: string[];
  insights?: string;
}

export interface MoodEntry {
  id: string;
  userId: string;
  date: string;
  mood: number; // 1-10 scale
  energy: number; // 1-10 scale
  anxiety: number; // 1-10 scale
  sleep: number; // 1-10 scale
  notes?: string;
}

export interface CBTEntry {
  id: string;
  userId: string;
  date: string;
  situation: string;
  thoughts: string;
  feelings: string;
  behaviors: string;
  evidence: string;
  alternativeThoughts: string;
}

export interface MeditationSession {
  id: string;
  userId: string;
  date: string;
  duration: number; // in minutes
  type: 'breathing' | 'mindfulness' | 'body-scan' | 'loving-kindness';
  completed: boolean;
}

export interface CrisisAlert {
  id: string;
  userId: string;
  timestamp: string;
  triggers: string[];
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  contacted: boolean;
}