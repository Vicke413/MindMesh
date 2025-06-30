export interface EmotionalState {
  primaryEmotion: string;
  secondaryEmotions: string[];
  intensity: number;
  tone: string;
  coreIssue: string;
  timestamp: Date;
  confidence: number;
  triggers: string[];
  sentiment: {
    score: number;
    comparative: number;
    positive: string[];
    negative: string[];
  };
  nlpAnalysis: {
    keywords: string[];
    entities: string[];
    complexity: number;
    readability: number;
  };
}

export interface PersonaResponse {
  persona: 'inner-critic' | 'inner-child' | 'rational-mind' | 'future-self';
  name: string;
  response: string;
  tone: string;
  keyPoint: string;
  confidence: number;
  emotionalResonance: number;
  suggestedActions: string[];
}

export interface DebateSummary {
  perspectives: Record<string, string>;
  mainConflict: string;
  conclusion: string;
  wellnessAction: string;
  journalingPrompt: string;
  consensusLevel: number;
  actionPriority: 'low' | 'medium' | 'high' | 'urgent';
  followUpRecommendations: string[];
}

export interface MoodVisual {
  description: string;
  colors: string[];
  mood: string;
  artStyle: string;
  symbolism: string[];
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  isPrimary: boolean;
  notificationPreferences: {
    sms: boolean;
    email: boolean;
    call: boolean;
  };
  timeZone?: string;
  notes?: string;
}

export interface PersonalSpace {
  id: string;
  userId: string;
  emergencyContacts: EmergencyContact[];
  favoriteMusic: {
    spotifyPlaylistId?: string;
    youtubePlaylistId?: string;
    appleMusicPlaylistId?: string;
    customSongs: Array<{
      title: string;
      artist: string;
      url?: string;
    }>;
  };
  comfortItems: string[];
  safeSpaces: string[];
  copingStrategies: string[];
  personalNotes: string;
  crisisPreferences: {
    autoNotifyContacts: boolean;
    shareLocation: boolean;
    preferredHospital?: string;
    medications: string[];
    allergies: string[];
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  joinDate: Date;
  preferences: {
    theme: 'light' | 'dark' | 'auto';
    notifications: boolean;
    voiceEnabled: boolean;
    language: string;
  };
  stats: {
    totalSessions: number;
    streakDays: number;
    favoriteEmotion: string;
    improvementScore: number;
  };
  personalSpace?: PersonalSpace;
}

export interface MoodEntry {
  id: string;
  userId: string;
  date: Date;
  emotionalState: EmotionalState;
  summary: DebateSummary;
  moodVisual: MoodVisual;
  tags: string[];
  notes?: string;
  rating: number; // 1-10 how helpful the session was
}

export interface AppState {
  currentStep: 'auth' | 'check-in' | 'debate' | 'summary' | 'reflection' | 'analytics' | 'profile' | 'personal-space';
  user: User | null;
  emotionalState: EmotionalState | null;
  personaResponses: PersonaResponse[];
  summary: DebateSummary | null;
  moodVisual: MoodVisual | null;
  isLoading: boolean;
  moodHistory: MoodEntry[];
  currentStreak: number;
  insights: DailyInsight[];
}

export interface DailyInsight {
  id: string;
  date: Date;
  type: 'pattern' | 'improvement' | 'warning' | 'celebration';
  title: string;
  description: string;
  actionable: boolean;
  priority: number;
}

export interface CrisisAlert {
  id: string;
  userId: string;
  timestamp: Date;
  message: string;
  crisisLevel: 'severe' | 'critical';
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  contactsNotified: string[];
  status: 'active' | 'resolved' | 'escalated';
  responseActions: string[];
}