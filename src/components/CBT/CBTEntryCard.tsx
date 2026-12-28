import React from 'react';
import { format } from 'date-fns';
import { Calendar, ArrowRight } from 'lucide-react';
import { CBTEntry } from '../../types';

interface CBTEntryCardProps {
  entry: CBTEntry;
}

const CBTEntryCard: React.FC<CBTEntryCardProps> = ({ entry }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Calendar className="w-4 h-4" />
          <span>{format(new Date(entry.date), 'MMM dd, yyyy')}</span>
        </div>
      </div>

      {/* Situation */}
      <div className="mb-4">
        <h4 className="font-semibold text-gray-900 mb-2">Situation</h4>
        <p className="text-gray-700 text-sm bg-gray-50 rounded-lg p-3">
          {entry.situation}
        </p>
      </div>

      {/* Thoughts and Feelings Flow */}
      <div className="space-y-4">
        <div className="flex items-start space-x-3">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Initial Thoughts</h4>
            <p className="text-gray-700 text-sm bg-red-50 border-l-4 border-red-400 p-3 rounded">
              {entry.thoughts}
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-400 mt-6" />
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Feelings</h4>
            <p className="text-gray-700 text-sm bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded">
              {entry.feelings}
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Behaviors</h4>
            <p className="text-gray-700 text-sm bg-blue-50 border-l-4 border-blue-400 p-3 rounded">
              {entry.behaviors}
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-400 mt-6" />
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Evidence</h4>
            <p className="text-gray-700 text-sm bg-purple-50 border-l-4 border-purple-400 p-3 rounded">
              {entry.evidence}
            </p>
          </div>
        </div>

        {/* Alternative Thoughts */}
        <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
          <h4 className="font-semibold text-green-800 mb-2">Alternative Thoughts</h4>
          <p className="text-green-700 text-sm">
            {entry.alternativeThoughts}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CBTEntryCard;