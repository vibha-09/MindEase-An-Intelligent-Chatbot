import { 
  User, 
  JournalEntry, 
  MoodEntry, 
  CBTEntry, 
  MeditationSession, 
  CrisisAlert, 
  Message 
} from '../types';

class DatabaseService {
  private isConnected = false;

  constructor() {
    // In browser environment, we'll use local storage as fallback
    this.isConnected = false;
    console.log('Database service initialized with local storage fallback');
  }

  // User operations
  async createUser(user: User): Promise<boolean> {
    try {
      // Fallback to local storage
      const users = this.getFromStorage<User[]>('users') || [];
      users.push(user);
      this.saveToStorage('users', users);
      return true;
    } catch (error) {
      console.error('Error creating user:', error);
      return false;
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const users = this.getFromStorage<User[]>('users') || [];
      const user = users.find(u => u.email === email);
      return user || null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<boolean> {
    try {
      const users = this.getFromStorage<User[]>('users') || [];
      const userIndex = users.findIndex(u => u.id === userId);
      if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...updates };
        this.saveToStorage('users', users);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating user:', error);
      return false;
    }
  }

  // Journal operations
  async createJournalEntry(entry: JournalEntry): Promise<boolean> {
    try {
      const entries = this.getFromStorage<JournalEntry[]>('journal_entries') || [];
      entries.push(entry);
      this.saveToStorage('journal_entries', entries);
      return true;
    } catch (error) {
      console.error('Error creating journal entry:', error);
      return false;
    }
  }

  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    try {
      const entries = this.getFromStorage<JournalEntry[]>('journal_entries') || [];
      return entries.filter(entry => entry.userId === userId).sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    } catch (error) {
      console.error('Error getting journal entries:', error);
      return [];
    }
  }

  // Mood operations
  async createMoodEntry(entry: MoodEntry): Promise<boolean> {
    try {
      const entries = this.getFromStorage<MoodEntry[]>('mood_entries') || [];
      entries.push(entry);
      this.saveToStorage('mood_entries', entries);
      return true;
    } catch (error) {
      console.error('Error creating mood entry:', error);
      return false;
    }
  }

  async getMoodEntries(userId: string): Promise<MoodEntry[]> {
    try {
      const entries = this.getFromStorage<MoodEntry[]>('mood_entries') || [];
      return entries.filter(entry => entry.userId === userId).sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
    } catch (error) {
      console.error('Error getting mood entries:', error);
      return [];
    }
  }

  // CBT operations
  async createCBTEntry(entry: CBTEntry): Promise<boolean> {
    try {
      const entries = this.getFromStorage<CBTEntry[]>('cbt_entries') || [];
      entries.push(entry);
      this.saveToStorage('cbt_entries', entries);
      return true;
    } catch (error) {
      console.error('Error creating CBT entry:', error);
      return false;
    }
  }

  async getCBTEntries(userId: string): Promise<CBTEntry[]> {
    try {
      const entries = this.getFromStorage<CBTEntry[]>('cbt_entries') || [];
      return entries.filter(entry => entry.userId === userId).sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    } catch (error) {
      console.error('Error getting CBT entries:', error);
      return [];
    }
  }

  // Meditation operations
  async createMeditationSession(session: MeditationSession): Promise<boolean> {
    try {
      const sessions = this.getFromStorage<MeditationSession[]>('meditation_sessions') || [];
      sessions.push(session);
      this.saveToStorage('meditation_sessions', sessions);
      return true;
    } catch (error) {
      console.error('Error creating meditation session:', error);
      return false;
    }
  }

  async getMeditationSessions(userId: string): Promise<MeditationSession[]> {
    try {
      const sessions = this.getFromStorage<MeditationSession[]>('meditation_sessions') || [];
      return sessions.filter(session => session.userId === userId).sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    } catch (error) {
      console.error('Error getting meditation sessions:', error);
      return [];
    }
  }

  // Crisis alert operations
  async createCrisisAlert(alert: CrisisAlert): Promise<boolean> {
    try {
      const alerts = this.getFromStorage<CrisisAlert[]>('crisis_alerts') || [];
      alerts.push(alert);
      this.saveToStorage('crisis_alerts', alerts);
      return true;
    } catch (error) {
      console.error('Error creating crisis alert:', error);
      return false;
    }
  }

  async getCrisisAlerts(userId: string): Promise<CrisisAlert[]> {
    try {
      const alerts = this.getFromStorage<CrisisAlert[]>('crisis_alerts') || [];
      return alerts.filter(alert => alert.userId === userId).sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    } catch (error) {
      console.error('Error getting crisis alerts:', error);
      return [];
    }
  }

  // Chat history operations
  async saveChatHistory(userId: string, messages: Message[]): Promise<boolean> {
    try {
      const chatHistories = this.getFromStorage<any[]>('chat_history') || [];
      const existingIndex = chatHistories.findIndex(ch => ch.userId === userId);
      
      const chatHistory = {
        userId,
        messages,
        updatedAt: new Date().toISOString()
      };

      if (existingIndex !== -1) {
        chatHistories[existingIndex] = chatHistory;
      } else {
        chatHistories.push(chatHistory);
      }

      this.saveToStorage('chat_history', chatHistories);
      return true;
    } catch (error) {
      console.error('Error saving chat history:', error);
      return false;
    }
  }

  async getChatHistory(userId: string): Promise<Message[]> {
    try {
      const chatHistories = this.getFromStorage<any[]>('chat_history') || [];
      const userHistory = chatHistories.find(ch => ch.userId === userId);
      return userHistory?.messages || [];
    } catch (error) {
      console.error('Error getting chat history:', error);
      return [];
    }
  }

  // Export user data
  async exportUserData(userId: string): Promise<any> {
    try {
      const users = this.getFromStorage<User[]>('users') || [];
      const user = users.find(u => u.id === userId);

      const [
        journalEntries,
        moodEntries,
        cbtEntries,
        meditationSessions,
        crisisAlerts,
        chatHistory
      ] = await Promise.all([
        this.getJournalEntries(userId),
        this.getMoodEntries(userId),
        this.getCBTEntries(userId),
        this.getMeditationSessions(userId),
        this.getCrisisAlerts(userId),
        this.getChatHistory(userId)
      ]);

      return {
        user,
        journalEntries,
        moodEntries,
        cbtEntries,
        meditationSessions,
        crisisAlerts,
        chatHistory,
        exportedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error exporting user data:', error);
      return null;
    }
  }

  // Delete all user data
  async deleteUserData(userId: string): Promise<boolean> {
    try {
      const collections = [
        'users',
        'journal_entries',
        'mood_entries',
        'cbt_entries',
        'meditation_sessions',
        'crisis_alerts',
        'chat_history'
      ];

      collections.forEach(collectionName => {
        const data = this.getFromStorage<any[]>(collectionName) || [];
        const filteredData = data.filter(item => item.userId !== userId);
        this.saveToStorage(collectionName, filteredData);
      });

      return true;
    } catch (error) {
      console.error('Error deleting user data:', error);
      return false;
    }
  }

  async disconnect() {
    this.isConnected = false;
  }

  get connected() {
    return this.isConnected;
  }

  // Helper methods for local storage
  private getFromStorage<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(`mindease_${key}`);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading from storage (${key}):`, error);
      return null;
    }
  }

  private saveToStorage<T>(key: string, data: T): void {
    try {
      localStorage.setItem(`mindease_${key}`, JSON.stringify(data));
    } catch (error) {
      console.error(`Error saving to storage (${key}):`, error);
    }
  }
}

export const databaseService = new DatabaseService();