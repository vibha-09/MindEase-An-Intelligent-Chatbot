import { encrypt, decrypt } from './encryption';
import { User, JournalEntry, MoodEntry, CBTEntry, MeditationSession, CrisisAlert, Message } from '../types';

const STORAGE_KEYS = {
  USER: 'mindease_user',
  JOURNAL_ENTRIES: 'mindease_journal_entries',
  MOOD_ENTRIES: 'mindease_mood_entries',
  CBT_ENTRIES: 'mindease_cbt_entries',
  MEDITATION_SESSIONS: 'mindease_meditation_sessions',
  CRISIS_ALERTS: 'mindease_crisis_alerts',
  CHAT_HISTORY: 'mindease_chat_history',
};

export const secureStorage = {
  setUser: async (user: User) => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, encrypt(user));
    } catch (error) {
      console.error('Error saving user:', error);
    }
  },

  getUser: (): User | null => {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEYS.USER);
      return encrypted ? decrypt(encrypted) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  setJournalEntries: (entries: JournalEntry[]) => {
    localStorage.setItem(STORAGE_KEYS.JOURNAL_ENTRIES, encrypt(entries));
  },

  getJournalEntries: async (userId?: string): Promise<JournalEntry[]> => {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEYS.JOURNAL_ENTRIES);
      return encrypted ? decrypt(encrypted) : [];
    } catch (error) {
      console.error('Error getting journal entries:', error);
      return [];
    }
  },

  addJournalEntry: async (entry: JournalEntry) => {
    try {
      const entries = await secureStorage.getJournalEntries();
      entries.push(entry);
      secureStorage.setJournalEntries(entries);
    } catch (error) {
      console.error('Error adding journal entry:', error);
    }
  },

  setMoodEntries: (entries: MoodEntry[]) => {
    localStorage.setItem(STORAGE_KEYS.MOOD_ENTRIES, encrypt(entries));
  },

  getMoodEntries: async (userId?: string): Promise<MoodEntry[]> => {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEYS.MOOD_ENTRIES);
      return encrypted ? decrypt(encrypted) : [];
    } catch (error) {
      console.error('Error getting mood entries:', error);
      return [];
    }
  },

  addMoodEntry: async (entry: MoodEntry) => {
    try {
      const entries = await secureStorage.getMoodEntries();
      entries.push(entry);
      secureStorage.setMoodEntries(entries);
    } catch (error) {
      console.error('Error adding mood entry:', error);
    }
  },

  setCBTEntries: (entries: CBTEntry[]) => {
    localStorage.setItem(STORAGE_KEYS.CBT_ENTRIES, encrypt(entries));
  },

  getCBTEntries: async (userId?: string): Promise<CBTEntry[]> => {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEYS.CBT_ENTRIES);
      return encrypted ? decrypt(encrypted) : [];
    } catch (error) {
      console.error('Error getting CBT entries:', error);
      return [];
    }
  },

  addCBTEntry: async (entry: CBTEntry) => {
    try {
      const entries = await secureStorage.getCBTEntries();
      entries.push(entry);
      secureStorage.setCBTEntries(entries);
    } catch (error) {
      console.error('Error adding CBT entry:', error);
    }
  },

  setMeditationSessions: (sessions: MeditationSession[]) => {
    localStorage.setItem(STORAGE_KEYS.MEDITATION_SESSIONS, encrypt(sessions));
  },

  getMeditationSessions: async (userId?: string): Promise<MeditationSession[]> => {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEYS.MEDITATION_SESSIONS);
      return encrypted ? decrypt(encrypted) : [];
    } catch (error) {
      console.error('Error getting meditation sessions:', error);
      return [];
    }
  },

  addMeditationSession: async (session: MeditationSession) => {
    try {
      const sessions = await secureStorage.getMeditationSessions();
      sessions.push(session);
      secureStorage.setMeditationSessions(sessions);
    } catch (error) {
      console.error('Error adding meditation session:', error);
    }
  },

  setCrisisAlerts: (alerts: CrisisAlert[]) => {
    localStorage.setItem(STORAGE_KEYS.CRISIS_ALERTS, encrypt(alerts));
  },

  getCrisisAlerts: async (userId?: string): Promise<CrisisAlert[]> => {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEYS.CRISIS_ALERTS);
      return encrypted ? decrypt(encrypted) : [];
    } catch (error) {
      console.error('Error getting crisis alerts:', error);
      return [];
    }
  },

  addCrisisAlert: async (alert: CrisisAlert) => {
    try {
      const alerts = await secureStorage.getCrisisAlerts();
      alerts.push(alert);
      secureStorage.setCrisisAlerts(alerts);
    } catch (error) {
      console.error('Error adding crisis alert:', error);
    }
  },

  setChatHistory: async (messages: Message[], userId?: string) => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, encrypt(messages));
    } catch (error) {
      console.error('Error saving chat history:', error);
    }
  },

  getChatHistory: async (userId?: string): Promise<Message[]> => {
    try {
      const encrypted = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
      return encrypted ? decrypt(encrypted) : [];
    } catch (error) {
      console.error('Error getting chat history:', error);
      return [];
    }
  },

  clearAllData: async (userId?: string) => {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      // Also clear auth data
      localStorage.removeItem('user_auth');
      localStorage.removeItem('user_email');
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  },

  exportData: async (userId?: string) => {
    try {
      const data = {
        user: secureStorage.getUser(),
        journalEntries: await secureStorage.getJournalEntries(),
        moodEntries: await secureStorage.getMoodEntries(),
        cbtEntries: await secureStorage.getCBTEntries(),
        meditationSessions: await secureStorage.getMeditationSessions(),
        crisisAlerts: await secureStorage.getCrisisAlerts(),
        chatHistory: await secureStorage.getChatHistory(),
        exportedAt: new Date().toISOString()
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mindease_data_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  }
};