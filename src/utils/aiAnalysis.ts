import { EmotionalState, PersonaResponse, DebateSummary, MoodVisual } from '../types';
import { llmService } from './llmIntegration';
import { analyzeText, NLPAnalysis } from './nlpAnalysis';

// Check if LLM is available
const isLLMAvailable = () => {
  return !!(import.meta.env.VITE_OPENAI_API_KEY || 
           import.meta.env.VITE_ANTHROPIC_API_KEY || 
           import.meta.env.VITE_GEMINI_API_KEY);
};

// Enhanced emotion detection - uses LLM if available, falls back to local analysis
export const analyzeEmotion = async (userInput: string): Promise<EmotionalState> => {
  if (isLLMAvailable()) {
    try {
      console.log('🚀 Using LLM for emotion analysis...');
      return await llmService.analyzeEmotion(userInput);
    } catch (error) {
      console.error('LLM analysis failed:', error);
      throw new Error('LLM analysis failed. Please check your API key or provider.');
    }
  }
  throw new Error('No LLM API key found. Please set up your LLM provider.');
};

// Enhanced persona response generation
export const generatePersonaResponses = async (
  emotionalState: EmotionalState,
  userInput: string
): Promise<PersonaResponse[]> => {
  if (isLLMAvailable()) {
    try {
      console.log('🤖 Using LLM for persona responses...');
      return await llmService.generatePersonaResponses(emotionalState, userInput);
    } catch (error) {
      console.warn('LLM persona generation failed, falling back to local generation:', error);
    }
  }

  // Fallback to local generation
  console.log('🎭 Using local persona generation...');
  await new Promise(resolve => setTimeout(resolve, 2500));

  const responses: PersonaResponse[] = [
    generateInnerCriticResponse(emotionalState, userInput),
    generateInnerChildResponse(emotionalState, userInput),
    generateRationalMindResponse(emotionalState, userInput),
    generateFutureSelfResponse(emotionalState, userInput)
  ];

  return responses;
};

export const generateSummary = async (
  emotionalState: EmotionalState,
  responses: PersonaResponse[]
): Promise<DebateSummary> => {
  if (isLLMAvailable()) {
    try {
      console.log('📝 Using LLM for summary generation...');
      return await llmService.generateSummary(emotionalState, responses);
    } catch (error) {
      console.error('LLM summary generation failed:', error);
      throw new Error('LLM summary generation failed. Please check your API key or provider.');
    }
  }
  throw new Error('No LLM API key found. Please set up your LLM provider.');
};

export const generateMoodVisual = async (emotionalState: EmotionalState): Promise<MoodVisual> => {
  if (isLLMAvailable()) {
    try {
      console.log('🎨 Using LLM for mood visual generation...');
      return await llmService.generateMoodVisual(emotionalState);
    } catch (error) {
      console.warn('LLM mood visual generation failed, falling back to local generation:', error);
    }
  }

  // Fallback to local generation
  console.log('🖼️ Using local mood visual generation...');
  await new Promise(resolve => setTimeout(resolve, 1500));

  const moodVisuals: Record<string, MoodVisual> = {
    anxious: {
      description: 'Swirling storm clouds with silver lightning threads, gradually parting to reveal a calm ocean beneath - representing the turbulence of anxiety giving way to inner peace',
      colors: ['#4C1D95', '#7C3AED', '#A855F7', '#C084FC'],
      mood: 'turbulent transformation',
      artStyle: 'abstract expressionism with dynamic movement',
      symbolism: ['storm clouds (overwhelming thoughts)', 'lightning (sudden insights)', 'ocean (deep calm beneath)']
    },
    depressed: {
      description: 'A misty forest at dawn with golden light filtering through ancient trees, where shadows and light dance together in perfect balance',
      colors: ['#374151', '#6B7280', '#F59E0B', '#FCD34D'],
      mood: 'melancholic beauty with emerging hope',
      artStyle: 'romantic landscape with chiaroscuro lighting',
      symbolism: ['mist (unclear emotions)', 'ancient trees (enduring strength)', 'dawn light (new beginnings)']
    },
    angry: {
      description: 'A volcanic landscape with flowing lava rivers cooling into beautiful obsidian formations, showing how intense heat transforms into something precious',
      colors: ['#DC2626', '#EA580C', '#1F2937', '#6366F1'],
      mood: 'fierce transformation into strength',
      artStyle: 'dramatic realism with bold contrasts',
      symbolism: ['volcano (explosive emotions)', 'lava flow (energy in motion)', 'obsidian (refined strength)']
    },
    excited: {
      description: 'Aurora borealis dancing across a star-filled sky, with vibrant greens and blues creating ribbons of pure joy and possibility',
      colors: ['#10B981', '#06B6D4', '#3B82F6', '#8B5CF6'],
      mood: 'electric wonder and infinite possibility',
      artStyle: 'luminous impressionism with flowing forms',
      symbolism: ['aurora (natural magic)', 'stars (infinite potential)', 'dancing light (joyful movement)']
    },
    confused: {
      description: 'A labyrinth garden with multiple paths, each leading to different beautiful destinations, representing the richness of having many options',
      colors: ['#059669', '#0891B2', '#7C3AED', '#EC4899'],
      mood: 'complex beauty with multiple possibilities',
      artStyle: 'surreal architecture with organic elements',
      symbolism: ['labyrinth (complex choices)', 'multiple paths (options)', 'gardens (growth potential)']
    },
    grateful: {
      description: 'A harvest moon illuminating a field of wildflowers, each bloom representing a blessing, with gentle fireflies adding sparkles of magic',
      colors: ['#F59E0B', '#EAB308', '#22C55E', '#8B5CF6'],
      mood: 'abundant appreciation and gentle joy',
      artStyle: 'pastoral impressionism with warm tones',
      symbolism: ['harvest moon (fullness)', 'wildflowers (diverse blessings)', 'fireflies (magical moments)']
    },
    neutral: {
      description: 'A zen garden with perfectly raked sand patterns around smooth stones, representing inner balance and peaceful presence',
      colors: ['#6B7280', '#9CA3AF', '#F3F4F6', '#6366F1'],
      mood: 'centered equilibrium and mindful presence',
      artStyle: 'minimalist composition with subtle textures',
      symbolism: ['raked sand (ordered thoughts)', 'stones (stability)', 'patterns (mindful attention)']
    }
  };

  return moodVisuals[emotionalState.primaryEmotion] || moodVisuals.neutral;
};

// Local analysis helper functions (keeping existing implementations)
const determinePrimaryEmotion = (text: string, analysis: NLPAnalysis): string => {
  const emotionPatterns = {
    anxious: {
      keywords: ['worried', 'nervous', 'anxious', 'panic', 'fear', 'scared', 'stress', 'overwhelmed', 'uncertain'],
      sentimentRange: [-10, 2],
      weight: 1.2
    },
    depressed: {
      keywords: ['sad', 'down', 'hopeless', 'empty', 'worthless', 'tired', 'exhausted', 'lonely', 'dark'],
      sentimentRange: [-15, -3],
      weight: 1.3
    },
    angry: {
      keywords: ['angry', 'mad', 'furious', 'irritated', 'frustrated', 'rage', 'annoyed', 'pissed'],
      sentimentRange: [-8, 1],
      weight: 1.1
    },
    excited: {
      keywords: ['excited', 'thrilled', 'amazing', 'wonderful', 'fantastic', 'great', 'awesome', 'incredible'],
      sentimentRange: [3, 15],
      weight: 1.0
    },
    confused: {
      keywords: ['confused', 'lost', 'uncertain', 'unclear', 'mixed', 'torn', 'conflicted'],
      sentimentRange: [-3, 3],
      weight: 1.1
    },
    grateful: {
      keywords: ['grateful', 'thankful', 'blessed', 'appreciate', 'lucky', 'fortunate'],
      sentimentRange: [2, 12],
      weight: 0.9
    }
  };

  const lowerText = text.toLowerCase();
  const scores: Record<string, number> = {};

  Object.entries(emotionPatterns).forEach(([emotion, pattern]) => {
    let score = 0;
    
    // Keyword matching
    pattern.keywords.forEach(keyword => {
      if (lowerText.includes(keyword)) {
        score += pattern.weight;
      }
    });
    
    // Sentiment alignment
    const sentimentScore = analysis.sentiment.score;
    if (sentimentScore >= pattern.sentimentRange[0] && sentimentScore <= pattern.sentimentRange[1]) {
      score += 0.5;
    }
    
    // Emotional markers alignment
    if (analysis.emotionalMarkers.includes(emotion)) {
      score += 1.5;
    }
    
    scores[emotion] = score;
  });

  // Return emotion with highest score, or 'neutral' if no clear winner
  const maxScore = Math.max(...Object.values(scores));
  if (maxScore < 0.5) return 'neutral';
  
  return Object.entries(scores).find(([, score]) => score === maxScore)?.[0] || 'neutral';
};

const determineSecondaryEmotions = (analysis: NLPAnalysis): string[] => {
  const secondary: string[] = [];
  
  // Add emotions based on emotional markers
  analysis.emotionalMarkers.forEach(marker => {
    if (!secondary.includes(marker)) {
      secondary.push(marker);
    }
  });
  
  // Add based on sentiment extremes
  if (analysis.sentiment.score > 5) secondary.push('optimistic');
  if (analysis.sentiment.score < -5) secondary.push('pessimistic');
  if (analysis.urgencyLevel > 5) secondary.push('urgent');
  
  return secondary.slice(0, 3); // Limit to top 3
};

const calculateIntensity = (analysis: NLPAnalysis): number => {
  let intensity = 5; // Base intensity
  
  // Factor in sentiment magnitude
  intensity += Math.abs(analysis.sentiment.score) * 0.3;
  
  // Factor in urgency
  intensity += analysis.urgencyLevel * 0.4;
  
  // Factor in emotional markers count
  intensity += analysis.emotionalMarkers.length * 0.5;
  
  // Factor in text complexity (more complex = more intense)
  intensity += analysis.complexity * 0.2;
  
  return Math.min(10, Math.max(1, Math.round(intensity)));
};

const determineTone = (analysis: NLPAnalysis): string => {
  const tones = {
    overwhelmed: analysis.urgencyLevel > 6 && analysis.sentiment.score < 0,
    hopeful: analysis.sentiment.score > 3 && analysis.emotionalMarkers.includes('joy'),
    frustrated: analysis.emotionalMarkers.includes('anger') && analysis.sentiment.score < -2,
    calm: analysis.urgencyLevel < 3 && Math.abs(analysis.sentiment.score) < 3,
    conflicted: analysis.emotionalMarkers.length > 2,
    determined: analysis.topics.includes('future') && analysis.sentiment.score > 0
  };
  
  const activeTone = Object.entries(tones).find(([, condition]) => condition);
  return activeTone?.[0] || 'neutral';
};

const extractCoreIssue = (analysis: NLPAnalysis, text: string): string => {
  const issuePatterns = {
    'Self-worth and validation': ['worth', 'validation', 'approval', 'acceptance', 'good enough'],
    'Work-life balance': ['work', 'balance', 'time', 'busy', 'overwhelmed', 'deadline'],
    'Relationship concerns': ['relationship', 'partner', 'friend', 'family', 'communication'],
    'Future uncertainty': ['future', 'uncertain', 'plans', 'goals', 'direction', 'path'],
    'Health and wellness': ['health', 'tired', 'sleep', 'energy', 'sick', 'pain'],
    'Financial stress': ['money', 'financial', 'debt', 'expensive', 'afford'],
    'Identity and purpose': ['identity', 'purpose', 'meaning', 'who am i', 'direction'],
    'Performance anxiety': ['performance', 'failure', 'success', 'expectations', 'standards']
  };
  
  const lowerText = text.toLowerCase();
  const scores: Record<string, number> = {};
  
  Object.entries(issuePatterns).forEach(([issue, keywords]) => {
    let score = 0;
    keywords.forEach(keyword => {
      if (lowerText.includes(keyword)) score++;
    });
    
    // Boost score if topic is present
    if (analysis.topics.some(topic => keywords.includes(topic))) {
      score += 2;
    }
    
    scores[issue] = score;
  });
  
  const maxScore = Math.max(...Object.values(scores));
  if (maxScore === 0) return 'General life concerns';
  
  return Object.entries(scores).find(([, score]) => score === maxScore)?.[0] || 'General life concerns';
};

const identifyTriggers = (text: string, analysis: NLPAnalysis): string[] => {
  const triggers: string[] = [];
  
  // Add entities as potential triggers
  triggers.push(...analysis.entities.slice(0, 3));
  
  // Add high-frequency keywords as triggers
  triggers.push(...analysis.keywords.slice(0, 5));
  
  // Add topic-based triggers
  triggers.push(...analysis.topics);
  
  return [...new Set(triggers)].slice(0, 5);
};

const calculateConfidence = (analysis: NLPAnalysis): number => {
  let confidence = 0.5; // Base confidence
  
  // Higher confidence with more emotional markers
  confidence += analysis.emotionalMarkers.length * 0.1;
  
  // Higher confidence with clear sentiment
  confidence += Math.abs(analysis.sentiment.comparative) * 0.3;
  
  // Higher confidence with more keywords
  confidence += Math.min(analysis.keywords.length * 0.05, 0.2);
  
  // Lower confidence with high complexity (ambiguous text)
  confidence -= (analysis.complexity - 5) * 0.05;
  
  return Math.min(0.95, Math.max(0.3, confidence));
};

// Keep existing persona generation functions for fallback
const generateInnerCriticResponse = (state: EmotionalState, input: string): PersonaResponse => {
  const criticResponses = {
    anxious: [
      "You're spiraling again. This anxiety is just your mind creating problems that don't exist. You need to face reality and stop catastrophizing.",
      "Everyone else handles pressure better than you. Stop making excuses and develop some real resilience for once.",
      "This fear is holding you back from your potential. You're choosing comfort over growth, and that's why you're stuck."
    ],
    depressed: [
      "Wallowing in self-pity won't solve anything. You have responsibilities and people counting on you. Get up and do something productive.",
      "This victim mentality is exhausting. Take control of your life instead of waiting for things to magically improve.",
      "You're stronger than this weakness you're showing. Stop indulging in these dark thoughts and fight back."
    ],
    angry: [
      "This rage is destructive and immature. Channel this energy into something useful instead of burning bridges.",
      "Your anger is revealing your lack of emotional control. Successful people don't let emotions dictate their actions.",
      "This fury is just masking your deeper insecurities. Address the real issues instead of lashing out."
    ],
    default: [
      "You're not living up to your potential. There's so much more you could be doing with your life.",
      "Stop settling for mediocrity. Push yourself harder and demand excellence in everything you do.",
      "This comfort zone is your enemy. Growth requires discomfort, and you're avoiding the hard work."
    ]
  };

  const responses = criticResponses[state.primaryEmotion as keyof typeof criticResponses] || criticResponses.default;
  const response = responses[Math.floor(Math.random() * responses.length)];

  return {
    persona: 'inner-critic',
    name: 'The Inner Critic',
    response,
    tone: 'challenging',
    keyPoint: 'Push for higher standards and accountability',
    confidence: 0.85,
    emotionalResonance: state.intensity * 0.1,
    suggestedActions: [
      'Set higher standards for yourself',
      'Create accountability systems',
      'Challenge your comfort zone daily'
    ]
  };
};

const generateInnerChildResponse = (state: EmotionalState, input: string): PersonaResponse => {
  const childResponses = {
    anxious: [
      "I'm really scared right now. Can we just hide under a blanket and watch something comforting? I don't want to face this scary thing.",
      "My tummy feels all twisted up. Can someone just hold me and tell me everything will be okay? I need to feel safe.",
      "Why does everything have to be so frightening? I just want to play and laugh and not worry about grown-up things."
    ],
    depressed: [
      "I feel so heavy and sad, like there's a big gray cloud following me everywhere. Can we do something that makes us smile?",
      "I miss feeling happy and excited about things. Remember when we used to get excited about little things? I want that back.",
      "I'm tired of pretending to be strong. Can we just cry and let someone take care of us for a while?"
    ],
    angry: [
      "I'm so mad! It's not fair! Why do people have to be mean and make things so hard? I just want to stomp my feet and scream!",
      "This makes me want to break things! But I know that's not okay. Can we punch a pillow or run really fast instead?",
      "I hate feeling this angry fire in my chest. Can we do something fun to make it go away? Maybe dance or sing really loud?"
    ],
    default: [
      "I just want to feel loved and safe. Can we do something that makes us feel good about ourselves?",
      "Sometimes I feel like nobody understands me. I wish we could just be ourselves without worrying what others think.",
      "Can we please do something fun and creative? I miss when we used to play and imagine wonderful things."
    ]
  };

  const responses = childResponses[state.primaryEmotion as keyof typeof childResponses] || childResponses.default;
  const response = responses[Math.floor(Math.random() * responses.length)];

  return {
    persona: 'inner-child',
    name: 'The Inner Child',
    response,
    tone: 'vulnerable',
    keyPoint: 'Need for comfort, safety, and authentic expression',
    confidence: 0.9,
    emotionalResonance: state.intensity * 0.15,
    suggestedActions: [
      'Engage in creative play',
      'Seek comfort and nurturing',
      'Express emotions authentically'
    ]
  };
};

const generateRationalMindResponse = (state: EmotionalState, input: string): PersonaResponse => {
  const rationalResponses = {
    anxious: [
      "Let's examine the facts. What evidence do we have that this feared outcome will actually occur? Most anxiety is based on unlikely scenarios.",
      "This anxiety is your brain's threat detection system being overly cautious. Let's create a step-by-step plan to address the actual controllable factors.",
      "Statistically, most of what we worry about never happens. Let's focus our energy on actionable solutions rather than hypothetical problems."
    ],
    depressed: [
      "Depression often involves cognitive distortions. Let's identify which thoughts are facts versus interpretations, and challenge the negative assumptions.",
      "This low mood is temporary and treatable. Research shows that consistent small actions - exercise, sleep, social connection - can significantly improve mental state.",
      "Your brain chemistry is affecting your perception right now. This doesn't reflect your actual worth or capabilities. Let's focus on evidence-based interventions."
    ],
    angry: [
      "This anger is signaling that a boundary or value has been violated. Let's identify the specific trigger and develop a constructive response strategy.",
      "Anger is energy that can be channeled productively. What specific changes or actions would address the root cause of this frustration?",
      "Before reacting, let's consider the long-term consequences of different response options. What outcome do we actually want to achieve here?"
    ],
    default: [
      "Let's break this situation down into manageable components. What aspects are within our control, and what's the most logical next step?",
      "Based on past experience and available data, what approach has the highest probability of success in similar situations?",
      "This emotional state is providing valuable information. Let's use it as data to make informed decisions about how to proceed."
    ]
  };

  const responses = rationalResponses[state.primaryEmotion as keyof typeof rationalResponses] || rationalResponses.default;
  const response = responses[Math.floor(Math.random() * responses.length)];

  return {
    persona: 'rational-mind',
    name: 'The Rational Mind',
    response,
    tone: 'analytical',
    keyPoint: 'Logic-based problem solving and evidence evaluation',
    confidence: 0.88,
    emotionalResonance: state.intensity * 0.05,
    suggestedActions: [
      'Analyze the situation objectively',
      'Create actionable plans',
      'Gather more information before deciding'
    ]
  };
};

const generateFutureSelfResponse = (state: EmotionalState, input: string): PersonaResponse => {
  const futureResponses = {
    anxious: [
      "I remember this exact worry, and I want you to know that you handled it with more grace than you can imagine right now. This anxiety is shaping your resilience.",
      "From where I sit, I can see that this fear you're experiencing is actually preparing you for something beautiful. Trust the process, even when it's uncomfortable.",
      "This anxious energy you feel? It transforms into intuition and wisdom. You're not broken - you're becoming more attuned to life's subtleties."
    ],
    depressed: [
      "I lived through this darkness, and I want you to know that it taught me the depth of my own strength. You're not falling apart - you're breaking open to let light in.",
      "This heavy feeling you carry becomes the foundation of your compassion for others. Your sensitivity is not a weakness - it's your superpower.",
      "I know it feels endless right now, but this period of sadness is composting into wisdom. You're growing roots that will support incredible growth."
    ],
    angry: [
      "This fire you feel becomes your passion for justice and positive change. Don't suppress it - learn to channel it into creating the world you want to see.",
      "I remember this rage, and I'm grateful for it because it taught me to set boundaries and stand up for what matters. Your anger has important information.",
      "This intensity you're feeling becomes the fuel for your most meaningful work. You're not too much - you're exactly the right amount of passionate."
    ],
    default: [
      "Every emotion you're experiencing right now is data for your future wisdom. You're collecting the experiences that will help you guide others.",
      "I want you to know that this confusion and uncertainty you feel is actually you expanding. Growing always feels uncomfortable at first.",
      "From my perspective, I can see that you're exactly where you need to be. Trust your journey, even when you can't see the destination."
    ]
  };

  const responses = futureResponses[state.primaryEmotion as keyof typeof futureResponses] || futureResponses.default;
  const response = responses[Math.floor(Math.random() * responses.length)];

  return {
    persona: 'future-self',
    name: 'The Future Self',
    response,
    tone: 'wise',
    keyPoint: 'Long-term perspective and growth mindset',
    confidence: 0.92,
    emotionalResonance: state.intensity * 0.12,
    suggestedActions: [
      'Trust the growth process',
      'Focus on long-term development',
      'Practice patience with yourself'
    ]
  };
};