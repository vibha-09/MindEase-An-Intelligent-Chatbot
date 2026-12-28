import React from 'react';
import { format } from 'date-fns';
import { Calendar, Heart, Tag } from 'lucide-react';
import { JournalEntry } from '../../types';

interface JournalEntryCardProps {
  entry: JournalEntry;
}

const JournalEntryCard: React.FC<JournalEntryCardProps> = ({ entry }) => {
  const getMoodColor = (mood: number) => {
    if (mood <= 3) return 'text-red-500 bg-red-50';
    if (mood <= 7) return 'text-yellow-500 bg-yellow-50';
    return 'text-green-500 bg-green-50';
  };

  const getMoodEmoji = (mood: number) => {
    if (mood <= 2) return '😢';
    if (mood <= 3) return '😔';
    if (mood <= 4) return '😐';
    if (mood <= 6) return '🙂';
    if (mood <= 8) return '😊';
    return '😄';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{entry.title}</h3>
          <div className="flex items-center text-sm text-gray-500 space-x-4">
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>{format(new Date(entry.date), 'MMM dd, yyyy')}</span>
            </div>
            <div className={`flex items-center space-x-1 px-2 py-1 rounded-full ${getMoodColor(entry.mood)}`}>
              <span className="text-lg">{getMoodEmoji(entry.mood)}</span>
              <span className="font-medium">{entry.mood}/10</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Preview */}
      <div className="mb-4">
        <p className="text-gray-700 line-clamp-3">
          {entry.content.length > 150 
            ? `${entry.content.substring(0, 150)}...` 
            : entry.content
          }
        </p>
      </div>

      {/* Emotions */}
      {entry.emotions.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center space-x-2 flex-wrap">
            <Tag className="w-4 h-4 text-gray-400" />
            {entry.emotions.map((emotion, index) => (
              <span
                key={index}
                className="inline-block bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full"
              >
                {emotion}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Gratitude */}
      {entry.gratitude && entry.gratitude.length > 0 && (
        <div className="mb-4">
          <div className="flex items-start space-x-2">
            <Heart className="w-4 h-4 text-pink-500 mt-1 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Grateful for:</p>
              <div className="space-y-1">
                {entry.gratitude.slice(0, 2).map((item, index) => (
                  <p key={index} className="text-sm text-gray-600">• {item}</p>
                ))}
                {entry.gratitude.length > 2 && (
                  <p className="text-sm text-gray-500">+ {entry.gratitude.length - 2} more</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Insights */}
      {entry.insights && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded">
          <p className="text-sm font-medium text-blue-800 mb-1">Key Insight</p>
          <p className="text-sm text-blue-700">{entry.insights}</p>
        </div>
      )}
    </div>
  );
};

export default JournalEntryCard;