import React, { useState } from 'react';
import { X, HelpCircle } from 'lucide-react';
import { CBTEntry } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { secureStorage } from '../../utils/storage';

interface CBTEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: CBTEntry) => void;
}

const CBTEntryModal: React.FC<CBTEntryModalProps> = ({ isOpen, onClose, onSave }) => {
  const [situation, setSituation] = useState('');
  const [thoughts, setThoughts] = useState('');
  const [feelings, setFeelings] = useState('');
  const [behaviors, setBehaviors] = useState('');
  const [evidence, setEvidence] = useState('');
  const [alternativeThoughts, setAlternativeThoughts] = useState('');
  const { user } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !situation.trim() || !thoughts.trim()) return;

    const entry: CBTEntry = {
      id: crypto.randomUUID(),
      userId: user.id,
      date: new Date().toISOString(),
      situation: situation.trim(),
      thoughts: thoughts.trim(),
      feelings: feelings.trim(),
      behaviors: behaviors.trim(),
      evidence: evidence.trim(),
      alternativeThoughts: alternativeThoughts.trim(),
    };

    secureStorage.addCBTEntry(entry);
    onSave(entry);
    resetForm();
  };

  const resetForm = () => {
    setSituation('');
    setThoughts('');
    setFeelings('');
    setBehaviors('');
    setEvidence('');
    setAlternativeThoughts('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">CBT Thought Record</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Work through challenging thoughts using cognitive behavioral techniques
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Situation */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <label className="block text-sm font-medium text-gray-700">
                1. Describe the Situation
              </label>
              <div className="group relative">
                <HelpCircle className="w-4 h-4 text-gray-400" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  What happened? When and where?
                </div>
              </div>
            </div>
            <textarea
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder="Describe the specific situation that triggered your thoughts..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              required
            />
          </div>

          {/* Thoughts */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <label className="block text-sm font-medium text-gray-700">
                2. Automatic Thoughts
              </label>
              <div className="group relative">
                <HelpCircle className="w-4 h-4 text-gray-400" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  What went through your mind?
                </div>
              </div>
            </div>
            <textarea
              value={thoughts}
              onChange={(e) => setThoughts(e.target.value)}
              placeholder="What thoughts automatically came to mind? What were you telling yourself?"
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              required
            />
          </div>

          {/* Feelings */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <label className="block text-sm font-medium text-gray-700">
                3. Emotions and Feelings
              </label>
              <div className="group relative">
                <HelpCircle className="w-4 h-4 text-gray-400" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  How did you feel emotionally?
                </div>
              </div>
            </div>
            <textarea
              value={feelings}
              onChange={(e) => setFeelings(e.target.value)}
              placeholder="What emotions did you experience? How intense were they (1-10)?"
              rows={2}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Behaviors */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <label className="block text-sm font-medium text-gray-700">
                4. Behaviors and Actions
              </label>
              <div className="group relative">
                <HelpCircle className="w-4 h-4 text-gray-400" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  What did you do as a result?
                </div>
              </div>
            </div>
            <textarea
              value={behaviors}
              onChange={(e) => setBehaviors(e.target.value)}
              placeholder="How did you behave? What actions did you take or avoid?"
              rows={2}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Evidence */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <label className="block text-sm font-medium text-gray-700">
                5. Evidence For and Against
              </label>
              <div className="group relative">
                <HelpCircle className="w-4 h-4 text-gray-400" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  What evidence supports or contradicts your thoughts?
                </div>
              </div>
            </div>
            <textarea
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              placeholder="What evidence supports your thoughts? What evidence contradicts them?"
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Alternative Thoughts */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <label className="block text-sm font-medium text-gray-700">
                6. Balanced Alternative Thoughts
              </label>
              <div className="group relative">
                <HelpCircle className="w-4 h-4 text-gray-400" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  What's a more balanced way to think about this?
                </div>
              </div>
            </div>
            <textarea
              value={alternativeThoughts}
              onChange={(e) => setAlternativeThoughts(e.target.value)}
              placeholder="What would you tell a friend in this situation? What's a more balanced perspective?"
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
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
              className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              Save Exercise
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CBTEntryModal;