import React, { useState, useEffect } from 'react';
import { MessageCircle, BookOpen, BarChart3, Brain, Heart, Settings, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { secureStorage } from '../../utils/storage';
import { JournalEntry, MoodEntry, CBTEntry, MeditationSession, CrisisAlert } from '../../types';
import { format, subDays } from 'date-fns';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    journalEntries: 0,
    moodEntries: 0,
    cbtEntries: 0,
    meditationSessions: 0,
    avgMood: 0,
    recentCrisis: false,
  });

  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      if (user) {
        const [journalEntries, moodEntries, cbtEntries, meditationSessions, crisisAlerts] = await Promise.all([
          secureStorage.getJournalEntries(user.id),
          secureStorage.getMoodEntries(user.id),
          secureStorage.getCBTEntries(user.id),
          secureStorage.getMeditationSessions(user.id),
          secureStorage.getCrisisAlerts(user.id)
        ]);

        // Calculate average mood from last 7 entries
        const recentMoods = moodEntries.slice(-7);
        const avgMood = recentMoods.length > 0 
          ? recentMoods.reduce((sum, entry) => sum + entry.mood, 0) / recentMoods.length 
          : 0;

        // Check for recent crisis alerts (last 24 hours)
        const yesterday = subDays(new Date(), 1);
        const recentCrisis = crisisAlerts.some(alert => new Date(alert.timestamp) >= yesterday);

        setStats({
          journalEntries: journalEntries.length,
          moodEntries: moodEntries.length,
          cbtEntries: cbtEntries.length,
          meditationSessions: meditationSessions.filter(s => s.completed).length,
          avgMood,
          recentCrisis,
        });

        // Combine recent activities
        const activities = [
          ...journalEntries.slice(-3).map(e => ({ type: 'journal', date: e.date, title: e.title })),
          ...moodEntries.slice(-3).map(e => ({ type: 'mood', date: e.date, mood: e.mood })),
          ...cbtEntries.slice(-3).map(e => ({ type: 'cbt', date: e.date, situation: e.situation })),
          ...meditationSessions.slice(-3).map(e => ({ type: 'meditation', date: e.date, duration: e.duration, meditationType: e.type })),
        ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

        setRecentActivity(activities);
      }
    };

    loadData();
  }, [user]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getMoodEmoji = (mood: number) => {
    if (mood <= 3) return '😔';
    if (mood <= 7) return '😐';
    return '😊';
  };

  const quickActions = [
    { icon: MessageCircle, label: 'Chat with AI', color: 'bg-blue-500', href: '/chat' },
    { icon: BookOpen, label: 'Write in Journal', color: 'bg-purple-500', href: '/journal' },
    { icon: BarChart3, label: 'Log Mood', color: 'bg-green-500', href: '/mood' },
    { icon: Brain, label: 'CBT Exercise', color: 'bg-orange-500', href: '/cbt' },
    { icon: Heart, label: 'Meditate', color: 'bg-pink-500', href: '/meditation' },
  ];

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {getGreeting()}, {user?.name}!
            </h1>
            <p className="text-gray-600 mt-1">
              How are you feeling today? I'm here to support your wellness journey.
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Today is</p>
            <p className="text-lg font-semibold text-gray-900">
              {format(new Date(), 'EEEE, MMMM do')}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {/* Crisis Alert */}
        {stats.recentCrisis && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <div>
                <h3 className="font-semibold text-red-800">Support Available</h3>
                <p className="text-red-700 text-sm">
                  I noticed you might be going through a difficult time. Remember that support is available 24/7.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {quickActions.map((action, index) => (
              <button
                key={index}
                className="flex flex-col items-center p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow group"
              >
                <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-900">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Progress</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Average Mood</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.avgMood > 0 ? stats.avgMood.toFixed(1) : '--'}/10
                  </p>
                </div>
                <div className="text-3xl">
                  {stats.avgMood > 0 ? getMoodEmoji(stats.avgMood) : '😐'}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Journal Entries</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.journalEntries}</p>
                </div>
                <BookOpen className="w-8 h-8 text-purple-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">CBT Exercises</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.cbtEntries}</p>
                </div>
                <Brain className="w-8 h-8 text-orange-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Meditation Sessions</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.meditationSessions}</p>
                </div>
                <Heart className="w-8 h-8 text-pink-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            {recentActivity.length > 0 ? (
              <div className="divide-y divide-gray-200">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="p-4 flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      activity.type === 'journal' ? 'bg-purple-100' :
                      activity.type === 'mood' ? 'bg-green-100' :
                      activity.type === 'cbt' ? 'bg-orange-100' :
                      'bg-pink-100'
                    }`}>
                      {activity.type === 'journal' && <BookOpen className="w-5 h-5 text-purple-600" />}
                      {activity.type === 'mood' && <BarChart3 className="w-5 h-5 text-green-600" />}
                      {activity.type === 'cbt' && <Brain className="w-5 h-5 text-orange-600" />}
                      {activity.type === 'meditation' && <Heart className="w-5 h-5 text-pink-600" />}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {activity.type === 'journal' && `Journal: ${activity.title}`}
                        {activity.type === 'mood' && `Mood logged: ${activity.mood}/10`}
                        {activity.type === 'cbt' && `CBT Exercise completed`}
                        {activity.type === 'meditation' && `${activity.duration}min ${activity.meditationType} meditation`}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(activity.date), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <div className="text-4xl mb-4">🌱</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Start Your Journey</h3>
                <p className="text-gray-600">
                  Begin by chatting with your AI companion or logging your mood.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Wellness Tips */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Daily Wellness Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-2">💧 Stay Hydrated</h3>
              <p className="text-blue-100 text-sm">
                Drinking enough water can improve your mood and energy levels throughout the day.
              </p>
            </div>
            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
              <h3 className="font-semibold mb-2">🌱 Practice Gratitude</h3>
              <p className="text-green-100 text-sm">
                Take a moment to appreciate three things you're grateful for today.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;