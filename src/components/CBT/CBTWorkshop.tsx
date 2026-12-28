import React, { useState, useEffect } from 'react';
import { Plus, Brain, CheckCircle, AlertCircle } from 'lucide-react';
import { CBTEntry } from '../../types';
import { secureStorage } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';
import CBTEntryModal from './CBTEntryModal';
import CBTEntryCard from './CBTEntryCard';

const CBTWorkshop: React.FC = () => {
  const [entries, setEntries] = useState<CBTEntry[]>([]);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { user } = useAuth();

  useEffect(() => {
    const loadEntries = async () => {
      if (user) {
        const savedEntries = await secureStorage.getCBTEntries(user.id);
        setEntries(savedEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      }
    };

    loadEntries();
  }, [user]);

  const handleNewEntry = (entry: CBTEntry) => {
    setEntries(prev => [entry, ...prev]);
    setShowNewEntry(false);
  };

  const cognitiveDistortions = [
    {
      name: 'All-or-Nothing Thinking',
      description: 'Seeing things in black and white categories',
      example: '"I\'m a complete failure" instead of recognizing partial success'
    },
    {
      name: 'Overgeneralization',
      description: 'Drawing broad conclusions from single events',
      example: '"I always mess up" after one mistake'
    },
    {
      name: 'Mental Filter',
      description: 'Focusing only on negative details',
      example: 'Dwelling on one criticism while ignoring praise'
    },
    {
      name: 'Fortune Telling',
      description: 'Predicting negative outcomes without evidence',
      example: '"This will definitely go wrong"'
    },
    {
      name: 'Mind Reading',
      description: 'Assuming you know what others are thinking',
      example: '"They think I\'m stupid"'
    },
    {
      name: 'Catastrophizing',
      description: 'Expecting the worst possible outcome',
      example: 'Turning minor problems into disasters'
    }
  ];

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-orange-50 to-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">CBT Workshop</h2>
            <p className="text-gray-600">Challenge negative thoughts with cognitive behavioral techniques</p>
          </div>
          <button
            onClick={() => setShowNewEntry(true)}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>New Exercise</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">Total Exercises</p>
                <p className="text-2xl font-bold text-orange-900">{entries.length}</p>
              </div>
              <Brain className="w-8 h-8 text-orange-600" />
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">This Week</p>
                <p className="text-2xl font-bold text-green-900">
                  {entries.filter(e => {
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return new Date(e.date) >= weekAgo;
                  }).length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Progress</p>
                <p className="text-lg font-bold text-blue-900">Growing</p>
              </div>
              <div className="text-blue-600">📈</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Cognitive Distortions Guide */}
        <div className="px-6 py-4 bg-orange-25">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Common Cognitive Distortions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cognitiveDistortions.map((distortion, index) => (
              <div key={index} className="bg-white border border-orange-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-orange-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">{distortion.name}</h4>
                    <p className="text-sm text-gray-600 mb-2">{distortion.description}</p>
                    <p className="text-xs text-gray-500 italic">"{distortion.example}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Entries */}
        <div className="px-6 py-4">
          {entries.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🧠</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Start Your CBT Journey</h3>
              <p className="text-gray-600 mb-6">
                Use cognitive behavioral techniques to identify and challenge negative thought patterns.
              </p>
              <button
                onClick={() => setShowNewEntry(true)}
                className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors"
              >
                Create First Exercise
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {entries.map((entry) => (
                <CBTEntryCard key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New Entry Modal */}
      <CBTEntryModal
        isOpen={showNewEntry}
        onClose={() => setShowNewEntry(false)}
        onSave={handleNewEntry}
      />
    </div>
  );
};

export default CBTWorkshop;