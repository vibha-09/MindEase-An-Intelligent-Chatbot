import React, { useState, useRef, useEffect } from 'react';
import { Send, AlertTriangle, Shield } from 'lucide-react';
import { Message } from '../../types';
import { sendMessageToAI } from '../../services/aiService';
import { handleCrisisDetection, getCrisisResources } from '../../services/crisisService';
import { useAuth } from '../../contexts/AuthContext';
import { secureStorage } from '../../utils/storage';
import MessageBubble from './MessageBubble';
import CrisisModal from './CrisisModal';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [crisisDetected, setCrisisDetected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    const loadChatHistory = async () => {
      if (user) {
        const savedMessages = await secureStorage.getChatHistory(user.id);
        if (savedMessages.length > 0) {
          setMessages(savedMessages);
        } else {
          // Welcome message
          const welcomeMessage: Message = {
            id: crypto.randomUUID(),
            content: `Hello ${user?.name || 'there'}! I'm your MindEase companion. I'm here to listen and support you through whatever you're experiencing. 

🛡️ **Crisis Protection Active**: If you express thoughts of self-harm, I'll immediately alert your emergency contact and provide crisis resources.

How are you feeling today?`,
            sender: 'ai',
            timestamp: new Date().toISOString(),
          };
          setMessages([welcomeMessage]);
        }
      }
    };

    loadChatHistory();
  }, [user]);

  useEffect(() => {
    // Save messages to storage
    const saveMessages = async () => {
      if (messages.length > 0 && user) {
        await secureStorage.setChatHistory(messages, user.id);
      }
    };

    saveMessages();
  }, [messages, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !user) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      content: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputMessage;
    setInputMessage('');
    setIsLoading(true);

    // Check for crisis keywords FIRST
    try {
      const isCrisis = await handleCrisisDetection(currentInput, user);
      if (isCrisis) {
        setCrisisDetected(true);
        setShowCrisisModal(true);
        
        // Add crisis response message
        const crisisMessage: Message = {
          id: crypto.randomUUID(),
          content: `🚨 **Crisis Support Activated**

I'm concerned about what you've shared. ${user.emergencyContact ? 'I\'ve sent alerts to your emergency contact via multiple methods (SMS, Email, Browser notification).' : 'Please consider adding an emergency contact in Settings.'}

**Immediate Help Available:**
• National Suicide Prevention: **988**
• Crisis Text Line: **Text HOME to 741741**
• Emergency Services: **911**

You're not alone. Your life has value, and help is available. Would you like to talk about what you're going through?`,
          sender: 'ai',
          timestamp: new Date().toISOString(),
        };
        
        setMessages(prev => [...prev, crisisMessage]);
        setIsLoading(false);
        return;
      }
    } catch (error) {
      console.error('Crisis detection error:', error);
    }

    // Continue with normal AI response
    try {
      const { response, emotion } = await sendMessageToAI([...messages, userMessage]);
      
      const aiMessage: Message = {
        id: crypto.randomUUID(),
        content: response,
        sender: 'ai',
        timestamp: new Date().toISOString(),
        emotion,
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        content: 'I\'m having trouble connecting right now, but I\'m still here for you. If you\'re in crisis, please call 988 or 911 immediately.',
        sender: 'ai',
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-blue-50 to-white">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">MindEase Chat</h2>
            <p className="text-sm text-gray-500">Your compassionate AI companion</p>
          </div>
          <div className="flex items-center space-x-4">
            {user?.emergencyContact && (
              <div className="flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-full">
                <Shield className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700">Crisis Protection Active</span>
              </div>
            )}
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <span className="text-sm text-gray-600">Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Crisis Warning Banner */}
      {!user?.emergencyContact && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-6 py-3">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            <div>
              <p className="text-sm text-yellow-800">
                <strong>Add Emergency Contact:</strong> For your safety, please add an emergency contact in Settings. 
                This enables automatic crisis alerts if concerning language is detected.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex items-end space-x-3">
          <div className="flex-1">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Share what's on your mind... I'm here to listen and support you."
              className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={1}
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading}
            className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
        {/* Crisis Resources Quick Access */}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => setShowCrisisModal(true)}
            className="text-xs bg-red-50 text-red-700 px-3 py-1 rounded-full hover:bg-red-100 transition-colors"
          >
            🆘 Crisis Resources
          </button>
          <span className="text-xs text-gray-500">
            Emergency: 988 | Crisis Text: HOME to 741741
          </span>
        </div>

        {/* Test Crisis Detection */}
        <div className="mt-2 text-xs text-gray-400">
          💡 Test crisis detection: Try typing "I want to hurt myself" or "I'm thinking about suicide"
        </div>
      </div>

      {/* Crisis Modal */}
      <CrisisModal
        isOpen={showCrisisModal}
        onClose={() => setShowCrisisModal(false)}
        resources={getCrisisResources()}
      />
    </div>
  );
};

export default ChatInterface;