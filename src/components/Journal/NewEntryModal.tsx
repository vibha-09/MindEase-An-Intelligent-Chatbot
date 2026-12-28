import React, { useState } from 'react';
import { X, Heart, Brain, Target } from 'lucide-react';
import { JournalEntry } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { secureStorage } from '../../utils/storage';

interface NewEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: JournalEntry) => void;
  prompts: string[];
}

const NewEntryModal: React.FC<NewEntryModalProps> = ({ isOpen, onClose, onSave, prompts }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState(5);
  const [emotions, setEmotions] = useState<string[]>([]);
  const [gratitude, setGratitude] = useState<string[]>(['', '', '']);
  const [challenges, setChallenges] = useState<string[]>(['', '']);
  const [insights, setInsights] = useState('');
  const [currentEmotion, setCurrentEmotion] = useState('');
  const { user } = useAuth();

  const commonEmotions = [
    'Happy', 'Sad', 'Anxious', 'Grateful', 'Frustrated', 'Excited',
    'Peaceful', 'Overwhelmed', 'Hopeful', 'Angry', 'Content', 'Worried'
  ];

  const moodLabels = [
    'Terrible', 'Very Bad', 'Bad', 'Poor', 'Below Average',
    'Average', 'Good', 'Very Good', 'Great', 'Excellent'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim() || !content.trim()) return;

    const entry: JournalEntry = {
      id: crypto.randomUUID(),
      userId: user.id,
      date: new Date().toISOString(),
      mood,
      title: title.trim(),
      content: content.trim(),
      emotions: emotions.filter(e => e.trim()),
      gratitude: gratitude.filter(g => g.trim()),
      challenges: challenges.filter(c => c.trim()),
      insights: insights.trim() || undefined,
    };

    secureStorage.addJournalEntry(entry);
    onSave(entry);
    resetForm();
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setMood(5);
    setEmotions([]);
    setGratitude(['', '', '']);
    setChallenges(['', '']);
    setInsights('');
    setCurrentEmotion('');
  };

  const addEmotion = (emotion: string) => {
    if (!emotions.includes(emotion)) {
      setEmotions([...emotions, emotion]);
    }
  };

  const removeEmotion = (emotion: string) => {
    setEmotions(emotions.filter(e => e !== emotion));
  };

  const handleEmotionKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && currentEmotion.trim()) {
      addEmotion(currentEmotion.trim());
      setCurrentEmotion('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">New Journal Entry</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Entry Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="How would you summarize today?"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>

          {/* Mood Slider */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Overall Mood: {mood}/10 - {moodLabels[mood - 1]}
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={mood}
              onChange={(e) => setMood(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>😢 Very Bad</span>
              <span>😐 Okay</span>
              <span>😄 Great</span>
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Thoughts
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind today? How are you feeling?"
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              required
            />
          </div>

          {/* Writing Prompts */}
          {prompts.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Need inspiration? Try these prompts:
              </label>
              <div className="space-y-2">
                {prompts.slice(0, 3).map((prompt, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setContent(content + (content ? '\n\n' : '') + prompt + '\n')}
                    className="block w-full text-left p-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors text-sm"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Emotions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Emotions
            </label>
            <div className="mb-3">
              <input
                type="text"
                value={currentEmotion}
                onChange={(e) => setCurrentEmotion(e.target.value)}
                onKeyPress={handleEmotionKeyPress}
                placeholder="Add an emotion..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {commonEmotions.map((emotion) => (
                <button
                  key={emotion}
                  type="button"
                  onClick={() => addEmotion(emotion)}
                  disabled={emotions.includes(emotion)}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    emotions.includes(emotion)
                      ? 'bg-purple-200 text-purple-800'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {emotion}
                </button>
              ))}
            </div>
            {emotions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {emotions.map((emotion) => (
                  <span
                    key={emotion}
                    className="inline-flex items-center bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm"
                  >
                    {emotion}
                    <button
                      type="button"
                      onClick={() => removeEmotion(emotion)}
                      className="ml-2 text-purple-600 hover:text-purple-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Gratitude */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Heart className="inline w-4 h-4 mr-1" />
              What are you grateful for today?
            </label>
            <div className="space-y-2">
              {gratitude.map((item, index) => (
                <input
                  key={index}
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const newGratitude = [...gratitude];
                    newGratitude[index] = e.target.value;
                    setGratitude(newGratitude);
                  }}
                  placeholder={`Gratitude ${index + 1}...`}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              ))}
            </div>
          </div>

          {/* Challenges */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Target className="inline w-4 h-4 mr-1" />
              What challenges did you face?
            </label>
            <div className="space-y-2">
              {challenges.map((item, index) => (
                <input
                  key={index}
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const newChallenges = [...challenges];
                    newChallenges[index] = e.target.value;
                    setChallenges(newChallenges);
                  }}
                  placeholder={`Challenge ${index + 1}...`}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              ))}
            </div>
          </div>

          {/* Insights */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Brain className="inline w-4 h-4 mr-1" />
              Key Insights or Reflections
            </label>
            <textarea
              value={insights}
              onChange={(e) => setInsights(e.target.value)}
              placeholder="What did you learn about yourself today?"
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Save Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewEntryModal;