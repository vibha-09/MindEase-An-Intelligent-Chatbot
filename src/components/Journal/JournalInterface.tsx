import React, { useState, useEffect } from 'react';
import { Plus, Search, Calendar, Smile, Frown, Meh } from 'lucide-react';
import { JournalEntry } from '../../types';
import { secureStorage } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import { generateJournalPrompts } from '../../services/aiService';
import JournalEntryCard from './JournalEntryCard';
import NewEntryModal from './NewEntryModal';

const JournalInterface: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [prompts, setPrompts] = useState<string[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    const loadEntries = async () => {
      if (user) {
        const savedEntries = await secureStorage.getJournalEntries(user.id);
        setEntries(savedEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      }
    };

    loadEntries();
  }, [user]);

  useEffect(() => {
    const loadPrompts = async () => {
      if (entries.length > 0) {
        const recentMoods = entries.slice(0, 5).map(e => e.mood);
        const avgMood = recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length;
        const recentContents = entries.slice(0, 3).map(e => e.content);
        
        const generatedPrompts = await generateJournalPrompts(avgMood, recentContents);
        setPrompts(generatedPrompts);
      } else {
        setPrompts([
          "What's one thing you're grateful for today?",
          "How are you feeling right now, and what might be contributing to that feeling?",
          "What would you tell a close friend who was going through what you're experiencing?"
        ]);
      }
    };
    
    loadPrompts();
  }, [entries]);

  const filteredEntries = entries.filter(entry =>
    entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.emotions.some(emotion => emotion.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const moodFilteredEntries = selectedMood 
    ? filteredEntries.filter(entry => {
        if (selectedMood === 1) return entry.mood <= 3; // Sad
        if (selectedMood === 2) return entry.mood >= 4 && entry.mood <= 7; // Neutral
        if (selectedMood === 3) return entry.mood >= 8; // Happy
        return true;
      })
    : filteredEntries;

  const handleNewEntry = (entry: JournalEntry) => {
    setEntries(prev => [entry, ...prev]);
    setShowNewEntry(false);
  };

  const getMoodStats = () => {
    if (entries.length === 0) return { avg: 0, trend: 'stable' };
    
    const recent = entries.slice(0, 7);
    const avg = recent.reduce((sum, entry) => sum + entry.mood, 0) / recent.length;
    
    if (recent.length < 2) return { avg, trend: 'stable' };
    
    const firstHalf = recent.slice(0, Math.ceil(recent.length / 2));
    const secondHalf = recent.slice(Math.ceil(recent.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, entry) => sum + entry.mood, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, entry) => sum + entry.mood, 0) / secondHalf.length;
    
    const trend = firstAvg > secondAvg + 0.5 ? 'improving' : 
                  firstAvg < secondAvg - 0.5 ? 'declining' : 'stable';
    
    return { avg, trend };
  };

  const stats = getMoodStats();

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-purple-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Journal</h2>
            <p className="text-gray-600">Reflect on your thoughts and emotions</p>
          </div>
          <button
            onClick={() => setShowNewEntry(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>New Entry</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Average Mood</p>
                <p className="text-2xl font-bold text-purple-900">
                  {stats.avg.toFixed(1)}/10
                </p>
              </div>
              <div className="text-purple-600">
                {stats.avg >= 7 ? <Smile className="w-8 h-8" /> :
                 stats.avg >= 4 ? <Meh className="w-8 h-8" /> :
                 <Frown className="w-8 h-8" />}
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Total Entries</p>
                <p className="text-2xl font-bold text-blue-900">{entries.length}</p>
              </div>
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Mood Trend</p>
                <p className="text-lg font-bold text-green-900 capitalize">{stats.trend}</p>
              </div>
              <div className="text-green-600">
                {stats.trend === 'improving' ? '📈' : 
                 stats.trend === 'declining' ? '📉' : '➡️'}
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search entries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setSelectedMood(selectedMood === 1 ? null : 1)}
              className={`px-3 py-2 rounded-lg transition-colors ${
                selectedMood === 1 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Frown className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedMood(selectedMood === 2 ? null : 2)}
              className={`px-3 py-2 rounded-lg transition-colors ${
                selectedMood === 2 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Meh className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedMood(selectedMood === 3 ? null : 3)}
              className={`px-3 py-2 rounded-lg transition-colors ${
                selectedMood === 3 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Smile className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Prompts Section */}
      {prompts.length > 0 && (
        <div className="px-6 py-4 bg-purple-25">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Writing Prompts</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {prompts.map((prompt, index) => (
              <div key={index} className="bg-white border border-purple-200 rounded-lg p-4 hover:border-purple-300 transition-colors cursor-pointer">
                <p className="text-sm text-gray-700">{prompt}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Entries */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {moodFilteredEntries.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No entries found</h3>
            <p className="text-gray-600 mb-6">
              {entries.length === 0 
                ? "Start your journaling journey by creating your first entry."
                : "Try adjusting your search or filters."
              }
            </p>
            <button
              onClick={() => setShowNewEntry(true)}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Create First Entry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {moodFilteredEntries.map((entry) => (
              <JournalEntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </div>

      {/* New Entry Modal */}
      <NewEntryModal
        isOpen={showNewEntry}
        onClose={() => setShowNewEntry(false)}
        onSave={handleNewEntry}
        prompts={prompts}
      />
    </div>
  );
};

export default JournalInterface;