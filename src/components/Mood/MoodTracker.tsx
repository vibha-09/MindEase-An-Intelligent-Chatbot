import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, BarChart3, Plus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns';
import { MoodEntry } from '../../types';
import { secureStorage } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import MoodEntryModal from './MoodEntryModal';

const MoodTracker: React.FC = () => {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  const { user } = useAuth();

  useEffect(() => {
    const loadEntries = async () => {
      if (user) {
        const savedEntries = await secureStorage.getMoodEntries(user.id);
        setEntries(savedEntries.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
      }
    };

    loadEntries();
  }, [user]);

  const handleNewEntry = (entry: MoodEntry) => {
    setEntries(prev => [...prev, entry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    setShowNewEntry(false);
  };

  const getChartData = () => {
    const now = new Date();
    let startDate: Date;
    let dateFormat: string;

    switch (selectedPeriod) {
      case 'week':
        startDate = startOfWeek(now);
        dateFormat = 'EEE';
        break;
      case 'month':
        startDate = subDays(now, 30);
        dateFormat = 'MMM dd';
        break;
      case 'year':
        startDate = subDays(now, 365);
        dateFormat = 'MMM';
        break;
    }

    const filteredEntries = entries.filter(entry => 
      new Date(entry.date) >= startDate && new Date(entry.date) <= now
    );

    const groupedData = filteredEntries.reduce((acc, entry) => {
      const key = format(new Date(entry.date), dateFormat);
      if (!acc[key]) {
        acc[key] = { date: key, mood: [], energy: [], anxiety: [], sleep: [] };
      }
      acc[key].mood.push(entry.mood);
      acc[key].energy.push(entry.energy);
      acc[key].anxiety.push(entry.anxiety);
      acc[key].sleep.push(entry.sleep);
      return acc;
    }, {} as Record<string, any>);

    return Object.values(groupedData).map((group: any) => ({
      date: group.date,
      mood: group.mood.reduce((a: number, b: number) => a + b, 0) / group.mood.length,
      energy: group.energy.reduce((a: number, b: number) => a + b, 0) / group.energy.length,
      anxiety: group.anxiety.reduce((a: number, b: number) => a + b, 0) / group.anxiety.length,
      sleep: group.sleep.reduce((a: number, b: number) => a + b, 0) / group.sleep.length,
    }));
  };

  const getAverages = () => {
    if (entries.length === 0) return { mood: 0, energy: 0, anxiety: 0, sleep: 0 };
    
    const recent = entries.slice(-7); // Last 7 entries
    return {
      mood: recent.reduce((sum, entry) => sum + entry.mood, 0) / recent.length,
      energy: recent.reduce((sum, entry) => sum + entry.energy, 0) / recent.length,
      anxiety: recent.reduce((sum, entry) => sum + entry.anxiety, 0) / recent.length,
      sleep: recent.reduce((sum, entry) => sum + entry.sleep, 0) / recent.length,
    };
  };

  const chartData = getChartData();
  const averages = getAverages();

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-blue-50 to-white overflow-hidden">
      {/* Header - Fixed */}
      <div className="bg-white border-b border-gray-200 px-6 py-6 flex-shrink-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Mood Tracker</h2>
            <p className="text-gray-600">Monitor your emotional wellbeing over time</p>
          </div>
          <button
            onClick={() => setShowNewEntry(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Log Mood</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Mood</p>
                <p className="text-2xl font-bold">{averages.mood.toFixed(1)}/10</p>
              </div>
              <div className="text-3xl">😊</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Energy</p>
                <p className="text-2xl font-bold">{averages.energy.toFixed(1)}/10</p>
              </div>
              <div className="text-3xl">⚡</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm">Anxiety</p>
                <p className="text-2xl font-bold">{averages.anxiety.toFixed(1)}/10</p>
              </div>
              <div className="text-3xl">😰</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Sleep</p>
                <p className="text-2xl font-bold">{averages.sleep.toFixed(1)}/10</p>
              </div>
              <div className="text-3xl">😴</div>
            </div>
          </div>
        </div>

        {/* Period Selector */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {(['week', 'month', 'year'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                selectedPeriod === period
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Chart - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6">
          {chartData.length > 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Mood Trends</h3>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span>Mood</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>Energy</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span>Anxiety</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    <span>Sleep</span>
                  </div>
                </div>
              </div>
              
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 10]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="mood" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="energy" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="anxiety" stroke="#F59E0B" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="sleep" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Start Tracking Your Mood</h3>
              <p className="text-gray-600 mb-6">
                Log your daily mood, energy, anxiety, and sleep to see patterns over time.
              </p>
              <button
                onClick={() => setShowNewEntry(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Log Your First Entry
              </button>
            </div>
          )}
        </div>
      </div>

      {/* New Entry Modal */}
      <MoodEntryModal
        isOpen={showNewEntry}
        onClose={() => setShowNewEntry(false)}
        onSave={handleNewEntry}
      />
    </div>
  );
};

export default MoodTracker;