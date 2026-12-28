import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock, Heart, Brain, Leaf } from 'lucide-react';
import { MeditationSession } from '../../types';
import { secureStorage } from '../../utils/storage';
import { useAuth } from '../../contexts/AuthContext';

const MeditationCenter: React.FC = () => {
  const [selectedType, setSelectedType] = useState<'breathing' | 'mindfulness' | 'body-scan' | 'loving-kindness'>('breathing');
  const [duration, setDuration] = useState(5);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [sessions, setSessions] = useState<MeditationSession[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    const loadSessions = async () => {
      if (user) {
        const savedSessions = await secureStorage.getMeditationSessions(user.id);
        setSessions(savedSessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      }
    };

    loadSessions();
  }, [user]);

  useEffect(() => {
    setTimeLeft(duration * 60);
  }, [duration]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    let breathingInterval: NodeJS.Timeout;

    if (isActive && !isPaused) {
      interval = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            handleSessionComplete();
            return 0;
          }
          return time - 1;
        });
      }, 1000);

      // Breathing animation for breathing meditation
      if (selectedType === 'breathing') {
        breathingInterval = setInterval(() => {
          setBreathingPhase((phase) => {
            switch (phase) {
              case 'inhale': return 'hold';
              case 'hold': return 'exhale';
              case 'exhale': return 'inhale';
              default: return 'inhale';
            }
          });
        }, 4000); // 4 seconds per phase
      }
    }

    return () => {
      clearInterval(interval);
      clearInterval(breathingInterval);
    };
  }, [isActive, isPaused, selectedType]);

  const handleStart = () => {
    setIsActive(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleReset = () => {
    setIsActive(false);
    setIsPaused(false);
    setTimeLeft(duration * 60);
    setBreathingPhase('inhale');
  };

  const handleSessionComplete = async () => {
    if (!user) return;

    const session: MeditationSession = {
      id: crypto.randomUUID(),
      userId: user.id,
      date: new Date().toISOString(),
      duration,
      type: selectedType,
      completed: true,
    };

    await secureStorage.addMeditationSession(session);
    setSessions(prev => [session, ...prev]);
    setIsActive(false);
    setIsPaused(false);
    setTimeLeft(duration * 60);
    setBreathingPhase('inhale');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;

  const meditationTypes = [
    {
      id: 'breathing' as const,
      name: 'Breathing',
      icon: Heart,
      description: 'Focus on your breath',
      color: 'bg-blue-500',
    },
    {
      id: 'mindfulness' as const,
      name: 'Mindfulness',
      icon: Brain,
      description: 'Present moment awareness',
      color: 'bg-green-500',
    },
    {
      id: 'body-scan' as const,
      name: 'Body Scan',
      icon: Leaf,
      description: 'Relax your entire body',
      color: 'bg-purple-500',
    },
    {
      id: 'loving-kindness' as const,
      name: 'Loving Kindness',
      icon: Heart,
      description: 'Cultivate compassion',
      color: 'bg-pink-500',
    },
  ];

  const getBreathingInstruction = () => {
    switch (breathingPhase) {
      case 'inhale': return 'Breathe In...';
      case 'hold': return 'Hold...';
      case 'exhale': return 'Breathe Out...';
    }
  };

  const getBreathingCircleScale = () => {
    switch (breathingPhase) {
      case 'inhale': return 'scale-125';
      case 'hold': return 'scale-125';
      case 'exhale': return 'scale-75';
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-green-50 to-white overflow-hidden">
      {/* Header - Fixed */}
      <div className="bg-white border-b border-gray-200 px-6 py-6 flex-shrink-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Meditation Center</h2>
            <p className="text-gray-600">Find peace and mindfulness through guided practice</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Sessions completed</p>
            <p className="text-2xl font-bold text-green-600">
              {sessions.filter(s => s.completed).length}
            </p>
          </div>
        </div>

        {/* Meditation Types */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {meditationTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedType === type.id
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className={`w-12 h-12 ${type.color} rounded-lg flex items-center justify-center mx-auto mb-3`}>
                <type.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{type.name}</h3>
              <p className="text-sm text-gray-600">{type.description}</p>
            </button>
          ))}
        </div>

        {/* Duration Selector */}
        <div className="flex items-center space-x-4">
          <Clock className="w-5 h-5 text-gray-400" />
          <span className="text-sm font-medium text-gray-700">Duration:</span>
          <div className="flex space-x-2">
            {[3, 5, 10, 15, 20].map((mins) => (
              <button
                key={mins}
                onClick={() => setDuration(mins)}
                disabled={isActive}
                className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                  duration === mins
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Meditation Interface - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-center p-8 min-h-full">
          <div className="text-center max-w-md mx-auto">
            {/* Timer Circle */}
            <div className="relative w-64 h-64 mx-auto mb-8">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="rgb(229, 231, 235)"
                  strokeWidth="4"
                  fill="none"
                />
                {/* Progress circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="rgb(34, 197, 94)"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                  className="transition-all duration-1000 ease-in-out"
                />
              </svg>
              
              {/* Center content */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl font-bold text-gray-900 mb-2">
                    {formatTime(timeLeft)}
                  </div>
                  {selectedType === 'breathing' && isActive && (
                    <div>
                      <div 
                        className={`w-16 h-16 bg-green-500 rounded-full mx-auto mb-2 transition-transform duration-4000 ease-in-out ${getBreathingCircleScale()}`}
                      />
                      <p className="text-sm text-gray-600 font-medium">
                        {getBreathingInstruction()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center space-x-4 mb-8">
              {!isActive ? (
                <button
                  onClick={handleStart}
                  className="flex items-center space-x-2 bg-green-600 text-white px-8 py-3 rounded-full hover:bg-green-700 transition-colors"
                >
                  <Play className="w-5 h-5" />
                  <span>Start</span>
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="flex items-center space-x-2 bg-yellow-600 text-white px-8 py-3 rounded-full hover:bg-yellow-700 transition-colors"
                >
                  <Pause className="w-5 h-5" />
                  <span>{isPaused ? 'Resume' : 'Pause'}</span>
                </button>
              )}
              
              <button
                onClick={handleReset}
                className="flex items-center space-x-2 bg-gray-600 text-white px-8 py-3 rounded-full hover:bg-gray-700 transition-colors"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Meditation Guide */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">
                {meditationTypes.find(t => t.id === selectedType)?.name} Meditation
              </h3>
              <div className="text-left text-sm text-gray-600 space-y-2">
                {selectedType === 'breathing' && (
                  <>
                    <p>• Find a comfortable seated position</p>
                    <p>• Close your eyes or soften your gaze</p>
                    <p>• Follow the breathing guide on screen</p>
                    <p>• If your mind wanders, gently return to your breath</p>
                  </>
                )}
                {selectedType === 'mindfulness' && (
                  <>
                    <p>• Sit comfortably with eyes closed</p>
                    <p>• Notice thoughts without judgment</p>
                    <p>• Observe sensations in your body</p>
                    <p>• Return attention to the present moment</p>
                  </>
                )}
                {selectedType === 'body-scan' && (
                  <>
                    <p>• Lie down or sit comfortably</p>
                    <p>• Start with your toes and work upward</p>
                    <p>• Notice tension and consciously relax</p>
                    <p>• Spend time with each body part</p>
                  </>
                )}
                {selectedType === 'loving-kindness' && (
                  <>
                    <p>• Begin with sending love to yourself</p>
                    <p>• Extend compassion to loved ones</p>
                    <p>• Include neutral people in your thoughts</p>
                    <p>• End by embracing all beings with kindness</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sessions - Fixed at bottom */}
      {sessions.length > 0 && (
        <div className="bg-white border-t border-gray-200 px-6 py-4 flex-shrink-0">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Recent Sessions</h3>
          <div className="flex space-x-4 overflow-x-auto">
            {sessions.slice(0, 5).map((session) => (
              <div key={session.id} className="flex-shrink-0 bg-gray-50 rounded-lg p-3 min-w-[150px]">
                <div className="flex items-center space-x-2 mb-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium capitalize">{session.type}</span>
                </div>
                <p className="text-xs text-gray-600">
                  {session.duration} min • {new Date(session.date).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MeditationCenter;