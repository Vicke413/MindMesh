// Crisis Detection and Response System
export interface CrisisLevel {
  level: 'none' | 'mild' | 'moderate' | 'severe' | 'critical';
  confidence: number;
  triggers: string[];
  immediateAction: boolean;
}

export interface CrisisResponse {
  message: string;
  actions: string[];
  resources: EmergencyResource[];
  followUp: string;
}

export interface EmergencyResource {
  name: string;
  phone: string;
  text?: string;
  website?: string;
  description: string;
  available: string;
}

// More precise crisis keywords and patterns
const CRISIS_PATTERNS = {
  critical: {
    keywords: [
      'want to die', 'kill myself', 'end it all', 'suicide', 'suicidal',
      'not worth living', 'better off dead', 'end my life', 'take my life',
      'hurt myself seriously', 'harm myself badly', 'overdose on purpose',
      'planning suicide', 'going to kill myself'
    ],
    phrases: [
      'i want to die', 'i should die', 'i wish i was dead',
      'life is not worth living', 'nobody would miss me if i died',
      'planning to kill myself', 'going to hurt myself badly',
      'want to end my life', 'ready to die'
    ],
    weight: 15,
    minLength: 8 // Require longer, more specific expressions
  },
  severe: {
    keywords: [
      'completely hopeless', 'totally worthless', 'absolute burden', 
      'permanently trapped', 'unbearable forever', 'give up completely',
      'no point in living', 'ending it all', 'escape through death'
    ],
    phrases: [
      'no way out of this pain', 'can\'t take this anymore',
      'too much pain to bear', 'nothing will ever matter',
      'no hope left at all', 'want this suffering to stop forever'
    ],
    weight: 10,
    minLength: 6
  },
  moderate: {
    keywords: [
      'severely depressed', 'extremely desperate', 'completely alone',
      'totally isolated', 'utterly empty', 'completely broken',
      'absolutely lost', 'terrified and trapped'
    ],
    phrases: [
      'feeling completely lost', 'so alone and scared',
      'can\'t cope with anything', 'falling apart completely',
      'drowning in stress', 'breaking down entirely'
    ],
    weight: 6,
    minLength: 4
  },
  mild: {
    keywords: [
      'pretty depressed', 'quite desperate', 'feeling alone',
      'somewhat isolated', 'feeling empty', 'feeling broken',
      'feeling lost', 'overwhelmed lately'
    ],
    phrases: [
      'having a hard time', 'feeling down lately',
      'struggling a bit', 'going through tough times',
      'feeling stressed out', 'having difficulties'
    ],
    weight: 3,
    minLength: 3
  }
};

// Emergency resources
const EMERGENCY_RESOURCES: EmergencyResource[] = [
  {
    name: 'National Suicide Prevention Lifeline',
    phone: '988',
    text: 'Text HOME to 741741',
    website: 'https://suicidepreventionlifeline.org',
    description: '24/7 free and confidential support',
    available: '24/7'
  },
  {
    name: 'Crisis Text Line',
    phone: '',
    text: 'Text HOME to 741741',
    website: 'https://crisistextline.org',
    description: 'Free 24/7 crisis support via text',
    available: '24/7'
  },
  {
    name: 'International Association for Suicide Prevention',
    phone: '',
    website: 'https://www.iasp.info/resources/Crisis_Centres/',
    description: 'Global crisis center directory',
    available: 'Varies by location'
  },
  {
    name: 'Emergency Services',
    phone: '911',
    description: 'Immediate emergency response',
    available: '24/7'
  }
];

export const detectCrisisLevel = (text: string): CrisisLevel => {
  const lowerText = text.toLowerCase().trim();
  
  // Don't trigger on very short messages
  if (lowerText.length < 10) {
    return {
      level: 'none',
      confidence: 0,
      triggers: [],
      immediateAction: false
    };
  }

  let totalScore = 0;
  const triggers: string[] = [];

  // Check for crisis patterns with more stringent requirements
  Object.entries(CRISIS_PATTERNS).forEach(([level, pattern]) => {
    // Check keywords - require exact matches or clear context
    pattern.keywords.forEach(keyword => {
      if (lowerText.includes(keyword) && lowerText.length >= pattern.minLength) {
        // Additional context check for critical keywords
        if (level === 'critical') {
          // For critical, require more explicit language
          if (keyword.includes('die') || keyword.includes('kill') || keyword.includes('suicide')) {
            if (lowerText.includes('want to') || lowerText.includes('going to') || 
                lowerText.includes('planning') || lowerText.includes('thinking about')) {
              totalScore += pattern.weight;
              triggers.push(keyword);
            }
          } else {
            totalScore += pattern.weight;
            triggers.push(keyword);
          }
        } else {
          totalScore += pattern.weight;
          triggers.push(keyword);
        }
      }
    });

    // Check phrases - require more complete matches
    pattern.phrases.forEach(phrase => {
      if (lowerText.includes(phrase) && lowerText.length >= pattern.minLength) {
        totalScore += pattern.weight * 1.5; // Phrases are more significant
        triggers.push(phrase);
      }
    });
  });

  // Apply context penalties for casual usage
  const casualPhrases = [
    'just kidding', 'jk', 'lol', 'haha', 'joking',
    'not really', 'figure of speech', 'metaphor',
    'feeling like', 'sort of', 'kind of'
  ];
  
  casualPhrases.forEach(phrase => {
    if (lowerText.includes(phrase)) {
      totalScore = Math.max(0, totalScore - 5); // Reduce score for casual context
    }
  });

  // Determine crisis level with higher thresholds
  let level: CrisisLevel['level'] = 'none';
  let immediateAction = false;

  if (totalScore >= 20 && triggers.length >= 2) { // Require multiple strong indicators
    level = 'critical';
    immediateAction = true;
  } else if (totalScore >= 15 && triggers.length >= 2) {
    level = 'severe';
    immediateAction = true;
  } else if (totalScore >= 10 && triggers.length >= 1) {
    level = 'moderate';
  } else if (totalScore >= 6 && triggers.length >= 1) {
    level = 'mild';
  }

  // Calculate confidence based on number of triggers and score
  const confidence = Math.min(0.95, Math.max(0.1, 
    (triggers.length * 0.3) + (totalScore * 0.02)
  ));

  return {
    level,
    confidence,
    triggers: [...new Set(triggers)],
    immediateAction
  };
};

export const generateCrisisResponse = (crisisLevel: CrisisLevel): CrisisResponse => {
  switch (crisisLevel.level) {
    case 'critical':
      return {
        message: "I'm very concerned about what you've shared. Your life has value and there are people who want to help you right now. Please reach out to a crisis counselor immediately - they're trained to help and available 24/7.",
        actions: [
          "Call 988 (Suicide Prevention Lifeline) right now",
          "Text HOME to 741741 for immediate support",
          "Go to your nearest emergency room",
          "Call 911 if you're in immediate danger",
          "Reach out to a trusted friend or family member"
        ],
        resources: EMERGENCY_RESOURCES,
        followUp: "Please don't face this alone. Professional help is available and things can get better. Would you like me to help you find local resources?"
      };

    case 'severe':
      return {
        message: "I can hear that you're in a lot of pain right now. These feelings are overwhelming, but they are temporary. You don't have to go through this alone - there are people trained to help.",
        actions: [
          "Consider calling 988 for professional support",
          "Reach out to someone you trust",
          "Remove any means of self-harm from your immediate area",
          "Stay with others if possible",
          "Focus on getting through the next hour, then the next"
        ],
        resources: EMERGENCY_RESOURCES.slice(0, 3),
        followUp: "Your pain is real, but so is the possibility of healing. Would you like to talk about what's making you feel this way?"
      };

    case 'moderate':
      return {
        message: "I can see you're struggling with some difficult feelings. It's brave of you to share this. These feelings are valid, and there are ways to work through them.",
        actions: [
          "Consider talking to a counselor or therapist",
          "Reach out to a trusted friend or family member",
          "Practice grounding techniques (5-4-3-2-1 method)",
          "Engage in gentle self-care activities",
          "Consider calling a support hotline if feelings worsen"
        ],
        resources: EMERGENCY_RESOURCES.slice(0, 2),
        followUp: "You're taking an important step by acknowledging these feelings. What kind of support feels most helpful to you right now?"
      };

    case 'mild':
      return {
        message: "I hear that you're going through a tough time. It's completely normal to have difficult emotions, and it's good that you're expressing them.",
        actions: [
          "Practice self-compassion and patience",
          "Try some relaxation or mindfulness techniques",
          "Connect with supportive people in your life",
          "Engage in activities that usually bring you comfort",
          "Consider journaling about your feelings"
        ],
        resources: [], // No emergency resources for mild cases
        followUp: "Remember that difficult emotions are temporary. What usually helps you feel better when you're going through tough times?"
      };

    default:
      return {
        message: "Thank you for sharing with me. I'm here to listen and support you.",
        actions: [
          "Continue expressing your feelings",
          "Practice self-care",
          "Stay connected with supportive people"
        ],
        resources: [],
        followUp: "How are you feeling right now? Is there anything specific you'd like to talk about?"
      };
  }
};

// Emergency contact notification (placeholder - would need real implementation)
export const notifyEmergencyContact = async (userMessage: string, crisisLevel: CrisisLevel) => {
  // This would integrate with a real emergency contact system
  console.log('CRISIS ALERT:', {
    message: userMessage,
    level: crisisLevel.level,
    timestamp: new Date(),
    triggers: crisisLevel.triggers
  });
  
  // In a real implementation, this might:
  // - Send SMS to emergency contacts
  // - Alert mental health professionals
  // - Log to crisis intervention database
  // - Trigger automated follow-up systems
};