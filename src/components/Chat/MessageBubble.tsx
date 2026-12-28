import React from 'react';
import { format } from 'date-fns';
import { Message } from '../../types';
import { Bot, User } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isAI = message.sender === 'ai';
  
  const getEmotionColor = (emotion?: string) => {
    switch (emotion) {
      case 'happy': return 'text-green-600';
      case 'sad': return 'text-blue-600';
      case 'anxious': return 'text-yellow-600';
      case 'angry': return 'text-red-600';
      case 'stressed': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className={`flex ${isAI ? 'justify-start' : 'justify-end'} mb-4`}>
      <div className={`flex max-w-[80%] ${isAI ? 'flex-row' : 'flex-row-reverse'}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 ${isAI ? 'mr-3' : 'ml-3'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            isAI ? 'bg-blue-100' : 'bg-gray-100'
          }`}>
            {isAI ? (
              <Bot className="w-5 h-5 text-blue-600" />
            ) : (
              <User className="w-5 h-5 text-gray-600" />
            )}
          </div>
        </div>

        {/* Message Content */}
        <div className={`flex flex-col ${isAI ? 'items-start' : 'items-end'}`}>
          <div className={`rounded-2xl px-4 py-3 ${
            isAI 
              ? 'bg-white border border-gray-200 shadow-sm' 
              : 'bg-blue-600 text-white'
          }`}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          </div>
          
          {/* Timestamp and Emotion */}
          <div className={`flex items-center mt-1 space-x-2 text-xs text-gray-500 ${
            isAI ? 'justify-start' : 'justify-end'
          }`}>
            <span>{format(new Date(message.timestamp), 'HH:mm')}</span>
            {message.emotion && (
              <span className={`font-medium ${getEmotionColor(message.emotion.primary)}`}>
                {message.emotion.primary}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;