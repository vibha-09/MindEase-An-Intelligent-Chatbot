import React, { useState } from 'react';
import { X } from 'lucide-react';
import { MoodEntry } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { secureStorage } from '../../utils/storage';

interface MoodEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: MoodEntry) => void;
}

const MoodEntryModal: React.FC<MoodEntryModalProps> = ({ isOpen, onClose, onSave }) => {
  const [mood, setMood] = useState(5);
  const [energy, setEnergy] = useState(5);
  const [anxiety, setAnxiety] = useState(5);
  const [sleep, setSleep] = useState(5);
  const [notes, setNotes] = useState('');
  const { user } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const entry: MoodEntry = {
      id: crypto.randomUUID(),
      userId: user.id,
      date: new Date().toISOString(),
      mood,
      energy,
      anxiety,
      sleep,
      notes: notes.trim() || undefined,
    };

    secureStorage.addMoodEntry(entry);
    onSave(entry);
    resetForm();
  };

  const resetForm = () => {
    setMood(5);
    setEnergy(5);
    setAnxiety(5);
    setSleep(5);
    setNotes('');
    onClose();
  };

  const getSliderColor = (value: number, type: 'mood' | 'energy' | 'anxiety' | 'sleep') => {
    switch (type) {
      case 'mood':
      case 'energy':
      case 'sleep':
        return value <= 3 ? 'text-red-500' : value <= 7 ? 'text-yellow-500' : 'text-green-500';
      case 'anxiety':
        return value <= 3 ? 'text-green-500' : value <= 7 ? 'text-yellow-500' : 'text-red-500';
    }
  };

  const getEmoji = (value: number, type: 'mood' | 'energy' | 'anxiety' | 'sleep') => {
    switch (type) {
      case 'mood':
        if (value <= 2) return '😢';
        if (value <= 4) return '😔';
        if (value <= 6) return '😐';
        if (value <= 8) return '🙂';
        return '😄';
      case 'energy':
        if (value <= 2) return '😴';
        if (value <= 4) return '😑';
        if (value <= 6) return '🙂';
        if (value <= 8) return '😊';
        return '⚡';
      case 'anxiety':
        if (value <= 2) return '😌';
        if (value <= 4) return '😐';
        if (value <= 6) return '😬';
        if (value <= 8) return '😰';
        return '😱';
      case 'sleep':
        if (value <= 2) return '😵';
        if (value <= 4) return '😴';
        if (value <= 6) return '😐';
        if (value <= 8) return '🙂';
        return '😄';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Log Your Mood</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-1">How are you feeling right now?</p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col justify-between"
        >
          <div className="space-y-6">
            {/* Mood */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">Overall Mood</label>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{getEmoji(mood, 'mood')}</span>
                  <span className={`font-medium ${getSliderColor(mood, 'mood')}`}>{mood}/10</span>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={mood}
                onChange={(e) => setMood(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Very Low</span>
                <span>Very High</span>
              </div>
            </div>

            {/* Energy */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">Energy Level</label>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{getEmoji(energy, 'energy')}</span>
                  <span className={`font-medium ${getSliderColor(energy, 'energy')}`}>
                    {energy}/10
                  </span>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={energy}
                onChange={(e) => setEnergy(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Exhausted</span>
                <span>Energized</span>
              </div>
            </div>

            {/* Anxiety */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">Anxiety Level</label>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{getEmoji(anxiety, 'anxiety')}</span>
                  <span className={`font-medium ${getSliderColor(anxiety, 'anxiety')}`}>
                    {anxiety}/10
                  </span>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={anxiety}
                onChange={(e) => setAnxiety(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Very Calm</span>
                <span>Very Anxious</span>
              </div>
            </div>

            {/* Sleep */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">Sleep Quality</label>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{getEmoji(sleep, 'sleep')}</span>
                  <span className={`font-medium ${getSliderColor(sleep, 'sleep')}`}>
                    {sleep}/10
                  </span>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={sleep}
                onChange={(e) => setSleep(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Poor</span>
                <span>Excellent</span>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What's contributing to how you feel today?"
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
          </div>

          {/* Sticky Buttons */}
          <div className="sticky bottom-0 bg-white pt-4 border-t border-gray-200 mt-4 -mx-6 px-6 pb-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MoodEntryModal;
