import { CrisisAlert, User } from '../types';
import { secureStorage } from '../utils/storage';
import { alertService } from './alertService';

// Enhanced crisis keywords for better detection
const CRISIS_KEYWORDS = [
  // Suicidal thoughts
  'suicide', 'kill myself', 'end my life', 'take my life', 'want to die',
  'wish I was dead', 'better off dead', 'end it all', 'ready to die', 
  'last goodbye', 'final goodbye', 'goodbye forever',

  // Self-harm
  'hurt myself', 'self harm', 'cutting myself', 'cut myself', 'harm myself',

  // Overdose or means
  'overdose', 'swallow pills', 'took too many pills', 'jump off', 'hang myself',

  // Hopelessness and worthlessness
  'no hope', 'hopeless', 'no way out', 'give up', 'can\'t go on', 
  'can\'t take it anymore', 'worthless', 'useless', 'i am a burden', 
  'everyone would be better without me'
];


export const detectCrisis = (text: string): boolean => {
  const lowerText = text.toLowerCase();

  const hasKeywords = CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));

  const concerningPatterns = [
    /i (want to|going to|plan to) (die|kill|hurt)/i,
    /life (isn't|is not) worth/i,
    /no (reason|point) to (live|continue|go on)/i,
    /everyone would be better (without|if i was gone)/i,
    /i (can't|cannot) (take|handle|deal with) (this|it) anymore/i
  ];

  const hasPatterns = concerningPatterns.some(pattern => pattern.test(text));

  return hasKeywords || hasPatterns;
};

const extractTriggers = (message: string): string[] => {
  const triggers: string[] = [];
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('suicide') || lowerMessage.includes('kill myself')) {
    triggers.push('suicidal ideation');
  }
  if (lowerMessage.includes('hurt myself') || lowerMessage.includes('self harm') || lowerMessage.includes('cutting')) {
    triggers.push('self-harm');
  }
  if (lowerMessage.includes('hopeless') || lowerMessage.includes('no point') || lowerMessage.includes('worthless')) {
    triggers.push('hopelessness');
  }
  if (lowerMessage.includes('end it all') || lowerMessage.includes('want to die') || lowerMessage.includes('better off dead')) {
    triggers.push('death ideation');
  }
  if (lowerMessage.includes('tonight') || lowerMessage.includes('right now') || lowerMessage.includes('plan to')) {
    triggers.push('immediate danger');
  }

  return triggers.length > 0 ? triggers : ['crisis language detected'];
};

const assessSeverity = (message: string): 'low' | 'medium' | 'high' | 'critical' => {
  const lowerMessage = message.toLowerCase();

  if (
    lowerMessage.includes('tonight') || lowerMessage.includes('right now') ||
    lowerMessage.includes('plan to') || lowerMessage.includes('going to') ||
    lowerMessage.includes('ready to') || lowerMessage.includes('final goodbye')
  ) {
    return 'critical';
  }

  if (
    lowerMessage.includes('suicide') || lowerMessage.includes('kill myself') ||
    lowerMessage.includes('end my life') || lowerMessage.includes('take my life')
  ) {
    return 'high';
  }

  if (
    lowerMessage.includes('hurt myself') || lowerMessage.includes('self harm') ||
    lowerMessage.includes('cutting') || lowerMessage.includes('overdose') ||
    lowerMessage.includes('worthless') || lowerMessage.includes('burden')
  ) {
    return 'medium';
  }

  return 'low';
};

export const handleCrisisDetection = async (message: string, user: User): Promise<boolean> => {
  const isCrisis = detectCrisis(message);

  if (isCrisis) {
    console.log('🚨 CRISIS DETECTED in message:', message);

    const alert: CrisisAlert = {
      id: crypto.randomUUID(),
      userId: user.id,
      timestamp: new Date().toISOString(),
      triggers: extractTriggers(message),
      message: message,
      severity: assessSeverity(message),
      contacted: false
    };

    await secureStorage.addCrisisAlert(alert);
    console.log('Crisis alert saved:', alert);

    if (user.emergencyContact) {
      console.log('🚨 Attempting to contact emergency contact:', user.emergencyContact.name);

      try {
        const result = await alertService.sendCrisisAlert(user, user.emergencyContact, alert);

        if (result.success) {
          alert.contacted = true;
          const alerts = await secureStorage.getCrisisAlerts(user.id);
          const updatedAlerts = alerts.map(a => a.id === alert.id ? alert : a);
          await secureStorage.setCrisisAlerts(updatedAlerts);
          console.log(`✅ Emergency contact notified via: ${result.methods.join(', ')}`);
        } else {
          console.log(`⚠️ Partial notification sent via: ${result.methods.join(', ')}`);
        }
      } catch (error) {
        console.error('Error contacting emergency contact:', error);
      }
    } else {
      console.log('⚠️ No emergency contact available for user');
    }

    return true;
  }

  return false;
};

export const getCrisisResources = () => {
  return [
    {
      name: 'National Suicide Prevention Lifeline',
      phone: '988',
      description: '24/7 crisis support and suicide prevention'
    },
    {
      name: 'Crisis Text Line',
      phone: 'Text HOME to 741741',
      description: '24/7 text-based crisis support'
    },
    {
      name: 'Emergency Services',
      phone: '911',
      description: 'Immediate emergency assistance'
    },
    {
      name: 'SAMHSA National Helpline',
      phone: '1-800-662-4357',
      description: 'Mental health and substance abuse support'
    }
  ];
};
