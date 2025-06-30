import { EmotionalState, PersonaResponse, DebateSummary, MoodVisual } from '../types';

// Simulate emotion detection AI
export const analyzeEmotion = async (userInput: string): Promise<EmotionalState> => {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Simple emotion analysis simulation based on keywords
  const emotionKeywords = {
    anxious: ['worried', 'nervous', 'scared', 'fear', 'panic', 'stress'],
    tired: ['exhausted', 'drained', 'weary', 'fatigue', 'sleep'],
    excited: ['happy', 'thrilled', 'joy', 'amazing', 'great'],
    frustrated: ['angry', 'annoyed', 'irritated', 'upset', 'mad'],
    sad: ['down', 'depressed', 'lonely', 'hurt', 'cry'],
    overwhelmed: ['too much', 'burden', 'pressure', 'chaos', 'hectic']
  };

  let detectedEmotion = 'neutral';
  let intensity = Math.floor(Math.random() * 4) + 4; // 4-7 range

  const lowerInput = userInput.toLowerCase();
  
  for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
    if (keywords.some(keyword => lowerInput.includes(keyword))) {
      detectedEmotion = emotion;
      intensity = Math.floor(Math.random() * 3) + 6; // Higher intensity for detected emotions
      break;
    }
  }

  const tones = ['overwhelmed', 'calm', 'frustrated', 'hopeful', 'conflicted', 'determined'];
  const coreIssues = [
    'Fear of underperformance',
    'Need for validation',
    'Work-life balance',
    'Self-acceptance',
    'Decision paralysis',
    'Perfectionism'
  ];

  return {
    primaryEmotion: detectedEmotion,
    intensity,
    tone: tones[Math.floor(Math.random() * tones.length)],
    coreIssue: coreIssues[Math.floor(Math.random() * coreIssues.length)],
    timestamp: new Date()
  };
};

// Simulate AI persona responses
export const generatePersonaResponses = async (
  emotionalState: EmotionalState,
  userInput: string
): Promise<PersonaResponse[]> => {
  await new Promise(resolve => setTimeout(resolve, 2000));

  const responses: PersonaResponse[] = [
    {
      persona: 'inner-critic',
      name: 'The Inner Critic',
      response: generateInnerCriticResponse(emotionalState, userInput),
      tone: 'challenging',
      keyPoint: 'Push for higher standards'
    },
    {
      persona: 'inner-child',
      name: 'The Inner Child',
      response: generateInnerChildResponse(emotionalState, userInput),
      tone: 'vulnerable',
      keyPoint: 'Need for comfort and play'
    },
    {
      persona: 'rational-mind',
      name: 'The Rational Mind',
      response: generateRationalMindResponse(emotionalState, userInput),
      tone: 'analytical',
      keyPoint: 'Logical problem-solving'
    },
    {
      persona: 'future-self',
      name: 'The Future Self',
      response: generateFutureSelfResponse(emotionalState, userInput),
      tone: 'wise',
      keyPoint: 'Long-term perspective'
    }
  ];

  return responses;
};

const generateInnerCriticResponse = (state: EmotionalState, input: string): string => {
  const responses = [
    "You're being too easy on yourself. This situation requires more discipline and focus. Stop making excuses and take real action.",
    "Everyone else seems to handle this better than you. You need to step up and prove you're capable of more.",
    "This pattern of avoidance isn't serving you. Face the discomfort and grow from it instead of shrinking away.",
    "You know what needs to be done, but you keep choosing the easier path. Excellence requires sacrifice."
  ];
  return responses[Math.floor(Math.random() * responses.length)];
};

const generateInnerChildResponse = (state: EmotionalState, input: string): string => {
  const responses = [
    "I'm feeling really scared right now. Can we just take a break and do something that makes us feel safe and happy?",
    "Why does everything have to be so hard? I just want to feel loved and understood. Maybe we need more gentleness.",
    "I remember when things felt easier and more fun. Can we find a way to bring some of that lightness back?",
    "I'm tired of always trying to be perfect. What if we just did our best and that was enough?"
  ];
  return responses[Math.floor(Math.random() * responses.length)];
};

const generateRationalMindResponse = (state: EmotionalState, input: string): string => {
  const responses = [
    "Let's break this down systematically. What are the concrete steps we can take to address this situation?",
    "Based on past experience, this feeling will pass. Let's focus on actionable strategies that have worked before.",
    "The data suggests that consistent small actions yield better results than dramatic changes. What's one small step we can take today?",
    "This emotional state is providing valuable information. Let's use it as data to make better decisions moving forward."
  ];
  return responses[Math.floor(Math.random() * responses.length)];
};

const generateFutureSelfResponse = (state: EmotionalState, input: string): string => {
  const responses = [
    "One year from now, you'll look back on this moment as a turning point. Trust the process and be patient with your growth.",
    "I've seen how this story ends - with wisdom, peace, and self-acceptance. Every challenge you face now is building that future.",
    "The struggles you're experiencing are shaping you into someone more compassionate and resilient. This difficult period has purpose.",
    "In time, you'll understand that this discomfort was necessary for your evolution. Embrace the growth, even when it's uncomfortable."
  ];
  return responses[Math.floor(Math.random() * responses.length)];
};

export const generateSummary = async (
  emotionalState: EmotionalState,
  responses: PersonaResponse[]
): Promise<DebateSummary> => {
  await new Promise(resolve => setTimeout(resolve, 1500));

  const perspectives = responses.reduce((acc, response) => {
    acc[response.name] = response.keyPoint;
    return acc;
  }, {} as Record<string, string>);

  const conflicts = [
    'Tension between perfectionism and self-compassion',
    'Balancing ambition with emotional well-being',
    'Managing expectations versus accepting limitations',
    'Choosing growth over comfort'
  ];

  const conclusions = [
    'Integration of all perspectives reveals a need for balanced self-care and purposeful action',
    'The path forward involves honoring both emotional needs and practical goals',
    'Growth requires patience with the process while maintaining clear intentions',
    'Self-acceptance and improvement can coexist harmoniously'
  ];

  const wellnessActions = [
    'Take a 10-minute mindful walk in nature',
    'Practice deep breathing exercises for 5 minutes',
    'Write three things you\'re grateful for today',
    'Call a supportive friend or family member',
    'Do a creative activity that brings you joy',
    'Practice gentle yoga or stretching'
  ];

  const journalingPrompts = [
    'What would your life feel like if you allowed yourself to rest without guilt?',
    'How can you show yourself the same compassion you\'d give a good friend?',
    'What small step can you take today that your future self will thank you for?',
    'What patterns are you ready to release, and what do you want to invite in instead?'
  ];

  return {
    perspectives,
    mainConflict: conflicts[Math.floor(Math.random() * conflicts.length)],
    conclusion: conclusions[Math.floor(Math.random() * conclusions.length)],
    wellnessAction: wellnessActions[Math.floor(Math.random() * wellnessActions.length)],
    journalingPrompt: journalingPrompts[Math.floor(Math.random() * journalingPrompts.length)]
  };
};

export const generateMoodVisual = async (emotionalState: EmotionalState): Promise<MoodVisual> => {
  await new Promise(resolve => setTimeout(resolve, 1000));

  const moodVisuals: Record<string, MoodVisual> = {
    anxious: {
      description: 'Swirling storm clouds with silver lightning, gradually clearing to reveal calm waters beneath',
      colors: ['#6366F1', '#8B5CF6', '#EC4899'],
      mood: 'turbulent but transformative'
    },
    tired: {
      description: 'Soft lavender mist floating over still waters, with gentle golden light filtering through',
      colors: ['#8B5CF6', '#D946EF', '#F59E0B'],
      mood: 'peaceful exhaustion seeking restoration'
    },
    excited: {
      description: 'Dancing aurora lights in vibrant greens and blues, painting the sky with joyful energy',
      colors: ['#10B981', '#06B6D4', '#3B82F6'],
      mood: 'electric anticipation and possibility'
    },
    frustrated: {
      description: 'Red desert landscape with cooling blue oasis in the distance, representing hope beyond anger',
      colors: ['#EF4444', '#F97316', '#14B8A6'],
      mood: 'fiery transformation into clarity'
    },
    overwhelmed: {
      description: 'Dense forest gradually opening into a peaceful clearing with dappled sunlight',
      colors: ['#374151', '#059669', '#F59E0B'],
      mood: 'finding simplicity within complexity'
    },
    neutral: {
      description: 'Gentle ocean waves under a pastel sunset, steady and reassuring in their rhythm',
      colors: ['#6366F1', '#14B8A6', '#F97316'],
      mood: 'balanced and grounded presence'
    }
  };

  return moodVisuals[emotionalState.primaryEmotion] || moodVisuals.neutral;
};