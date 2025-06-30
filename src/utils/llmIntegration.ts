// Real LLM Integration for MindMesh
import { EmotionalState, PersonaResponse, DebateSummary, MoodVisual } from '../types';
import { detectCrisisLevel, generateCrisisResponse } from './crisisDetection';

// Configuration for different LLM providers
export interface LLMConfig {
  provider: 'openai' | 'anthropic' | 'gemini' | 'local';
  apiKey?: string;
  model: string;
  baseUrl?: string;
}

// Auto-detect available provider
const getAvailableProvider = (): LLMConfig => {
  if (import.meta.env.VITE_OPENAI_API_KEY) {
    return {
      provider: 'openai',
      model: 'gpt-4o-mini',
      apiKey: import.meta.env.VITE_OPENAI_API_KEY
    };
  }
  
  if (import.meta.env.VITE_ANTHROPIC_API_KEY) {
    return {
      provider: 'anthropic',
      model: 'claude-3-haiku-20240307',
      apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY
    };
  }
  
  if (import.meta.env.VITE_GEMINI_API_KEY) {
    return {
      provider: 'gemini',
      model: 'gemini-1.5-flash',
      apiKey: import.meta.env.VITE_GEMINI_API_KEY
    };
  }
  
  return {
    provider: 'local',
    model: 'fallback'
  };
};

class LLMService {
  private config: LLMConfig;

  constructor() {
    this.config = getAvailableProvider();
  }

  async analyzeEmotion(userInput: string): Promise<EmotionalState> {
    const prompt = `
Analyze this emotional expression and return a JSON response with the following structure:
{
  "primaryEmotion": "string (anxious, excited, sad, angry, confused, grateful, etc.)",
  "secondaryEmotions": ["array of related emotions"],
  "intensity": number (1-10 scale),
  "tone": "string (overwhelmed, hopeful, frustrated, calm, etc.)",
  "coreIssue": "string (main underlying concern)",
  "confidence": number (0-1 scale),
  "triggers": ["array of identified triggers"],
  "sentiment": {
    "score": number (-10 to +10),
    "comparative": number,
    "positive": ["positive words"],
    "negative": ["negative words"]
  }
}

User input: "${userInput}"

Provide deep psychological insight while being compassionate and accurate.`;

    try {
      const response = await this.callLLM(prompt);
      const analysis = JSON.parse(response);
      
      return {
        ...analysis,
        timestamp: new Date(),
        nlpAnalysis: {
          keywords: this.extractKeywords(userInput),
          entities: this.extractEntities(userInput),
          complexity: this.calculateComplexity(userInput),
          readability: this.calculateReadability(userInput)
        }
      };
    } catch (error) {
      console.error('LLM emotion analysis failed:', error);
      // Fallback to local analysis
      return this.fallbackEmotionAnalysis(userInput);
    }
  }

  async generatePersonaResponses(emotionalState: EmotionalState, userInput: string): Promise<PersonaResponse[]> {
    const personas = [
      {
        name: 'The Inner Critic',
        persona: 'inner-critic' as const,
        description: 'The voice of high standards, accountability, and pushing for excellence. Can be harsh but wants the best outcomes.'
      },
      {
        name: 'The Inner Child',
        persona: 'inner-child' as const,
        description: 'The voice of emotions, needs, creativity, and authentic self-expression. Seeks safety, play, and genuine connection.'
      },
      {
        name: 'The Rational Mind',
        persona: 'rational-mind' as const,
        description: 'The voice of logic, analysis, and practical problem-solving. Focuses on facts, evidence, and systematic approaches.'
      },
      {
        name: 'The Future Self',
        persona: 'future-self' as const,
        description: 'The voice of wisdom, long-term perspective, and growth mindset. Sees the bigger picture and potential outcomes.'
      }
    ];

    const responses = await Promise.all(
      personas.map(async (persona) => {
        const prompt = `
You are ${persona.name} - ${persona.description}

The user is experiencing: ${emotionalState.primaryEmotion} (intensity: ${emotionalState.intensity}/10)
Core issue: ${emotionalState.coreIssue}
User's words: "${userInput}"

Respond as ${persona.name} would, staying true to this persona's perspective and tone. 
Provide a response that is:
- Authentic to this persona's voice
- Helpful and insightful
- 2-3 sentences long
- Emotionally resonant

Also provide:
- A key insight/point this persona would emphasize
- The emotional tone of this response
- 2-3 suggested actions this persona would recommend

Return JSON:
{
  "response": "the persona's response to the user",
  "keyPoint": "main insight from this persona",
  "tone": "emotional tone of response",
  "suggestedActions": ["action1", "action2", "action3"],
  "confidence": number (0-1),
  "emotionalResonance": number (0-1)
}`;

        try {
          const response = await this.callLLM(prompt);
          const parsed = JSON.parse(response);
          
          return {
            persona: persona.persona,
            name: persona.name,
            ...parsed
          };
        } catch (error) {
          console.error(`Failed to generate ${persona.name} response:`, error);
          return this.fallbackPersonaResponse(persona, emotionalState);
        }
      })
    );

    return responses;
  }

  async generateSummary(emotionalState: EmotionalState, responses: PersonaResponse[]): Promise<DebateSummary> {
    const perspectivesText = responses.map(r => `${r.name}: ${r.keyPoint}`).join('\n');
    
    const prompt = `
Based on this inner dialogue session, create an integrated summary:

User's emotional state: ${emotionalState.primaryEmotion} (${emotionalState.intensity}/10)
Core issue: ${emotionalState.coreIssue}

Voice perspectives:
${perspectivesText}

Create a JSON response with:
{
  "perspectives": {
    "The Inner Critic": "summary of critic's perspective",
    "The Inner Child": "summary of child's perspective", 
    "The Rational Mind": "summary of rational perspective",
    "The Future Self": "summary of future self's perspective"
  },
  "mainConflict": "the central tension or conflict identified",
  "conclusion": "integrated wisdom combining all perspectives",
  "wellnessAction": "specific, actionable wellness recommendation",
  "journalingPrompt": "thoughtful reflection question",
  "consensusLevel": number (0-100),
  "actionPriority": "low|medium|high|urgent",
  "followUpRecommendations": ["recommendation1", "recommendation2", "recommendation3"]
}

Focus on integration, balance, and actionable wisdom.`;

    try {
      const response = await this.callLLM(prompt);
      return JSON.parse(response);
    } catch (error) {
      console.error('LLM summary generation failed:', error);
      return this.fallbackSummary(emotionalState, responses);
    }
  }

  async generateMoodVisual(emotionalState: EmotionalState): Promise<MoodVisual> {
    const prompt = `
Create a beautiful, artistic mood visualization for someone experiencing: ${emotionalState.primaryEmotion} (intensity: ${emotionalState.intensity}/10)

Return JSON:
{
  "description": "A poetic, detailed description of an artistic scene that captures this emotional state (2-3 sentences)",
  "colors": ["#hex1", "#hex2", "#hex3", "#hex4"],
  "mood": "short phrase describing the overall mood",
  "artStyle": "artistic style description",
  "symbolism": ["symbol1 meaning", "symbol2 meaning", "symbol3 meaning"]
}

Make it beautiful, meaningful, and emotionally resonant. Use colors that reflect the emotion.`;

    try {
      const response = await this.callLLM(prompt);
      return JSON.parse(response);
    } catch (error) {
      console.error('LLM mood visual generation failed:', error);
      return this.fallbackMoodVisual(emotionalState);
    }
  }

  async generateChatbotResponse(userMessage: string, emotionalContext: EmotionalState): Promise<string> {
    // First check for crisis situations
    const crisisLevel = detectCrisisLevel(userMessage);
    
    if (crisisLevel.level === 'severe' || crisisLevel.level === 'critical') {
      const crisisResponse = generateCrisisResponse(crisisLevel);
      return crisisResponse.message;
    }

    // For non-crisis situations, try LLM first, then fallback
    if (this.config.provider !== 'local') {
      try {
        const prompt = `You are MindMesh AI, a compassionate mental wellness companion. 

Current user context:
- Primary emotion: ${emotionalContext.primaryEmotion}
- Intensity: ${emotionalContext.intensity}/10
- Core issue: ${emotionalContext.coreIssue}
- Tone: ${emotionalContext.tone}

User says: "${userMessage}"

Respond with empathy and practical support in 2-3 sentences. Be warm, specific to their situation, and offer gentle guidance. Do not mention crisis resources unless they express serious self-harm intent.`;

        return await this.callLLM(prompt);
      } catch (error) {
        console.error('LLM chatbot response failed:', error);
        // Fall through to local fallback
      }
    }

    // Local fallback responses based on emotional context
    return this.generateLocalChatbotResponse(userMessage, emotionalContext);
  }

  private generateLocalChatbotResponse(userMessage: string, emotionalContext: EmotionalState): string {
    const lowerMessage = userMessage.toLowerCase();
    
    // Specific response patterns based on message content
    if (lowerMessage.includes('cry') || lowerMessage.includes('crying')) {
      return "It's completely okay to cry - tears are a natural way your body releases emotional tension. Sometimes we need to let those feelings flow. What's bringing up these emotions for you right now?";
    }
    
    if (lowerMessage.includes('sleep') || lowerMessage.includes('tired')) {
      return "Sleep is so important for emotional regulation. If you're feeling tired, your body might be telling you it needs rest to process everything you're going through. Have you been getting enough quality sleep lately?";
    }
    
    if (lowerMessage.includes('meditat') || lowerMessage.includes('mindful')) {
      return "Meditation can be incredibly helpful for emotional balance! Even just 5-10 minutes daily can make a difference. Would you like some simple breathing techniques to start with?";
    }
    
    if (lowerMessage.includes('give up') || lowerMessage.includes('hopeless')) {
      return "I hear that you're feeling overwhelmed right now. These heavy feelings can feel endless, but they do shift and change. What's one small thing that usually brings you even a tiny bit of comfort?";
    }
    
    // Responses based on emotional context
    switch (emotionalContext.primaryEmotion) {
      case 'anxious':
        return "I can sense the anxiety you're carrying. When our minds are racing, it can help to ground ourselves in the present moment. Try naming 5 things you can see around you right now - it can help calm that anxious energy.";
        
      case 'sad':
      case 'depressed':
        return "I hear the sadness in what you're sharing. These heavy feelings are valid and deserve acknowledgment. Sometimes just being witnessed in our pain can be healing. You don't have to carry this alone.";
        
      case 'angry':
      case 'frustrated':
        return "That frustration sounds really intense. Anger often tells us that something important to us has been affected. What do you think this feeling is trying to tell you about what matters to you?";
        
      case 'excited':
        return "I love hearing the energy in your message! It's wonderful when we feel that spark of excitement. What's bringing you this positive energy today?";
        
      case 'confused':
        return "Confusion can feel uncomfortable, but it often means you're processing something important. Sometimes sitting with uncertainty for a bit can help clarity emerge naturally. What's the main thing that feels unclear right now?";
        
      default:
        return "Thank you for sharing with me. I'm here to listen and support you through whatever you're experiencing. What feels most important for you to talk about right now?";
    }
  }

  private async callLLM(prompt: string): Promise<string> {
    if (!this.config.apiKey) {
      throw new Error('No API key configured');
    }

    switch (this.config.provider) {
      case 'openai':
        return this.callOpenAI(prompt);
      case 'anthropic':
        return this.callAnthropic(prompt);
      case 'gemini':
        return this.callGemini(prompt);
      default:
        throw new Error(`Unsupported provider: ${this.config.provider}`);
    }
  }

  private async callOpenAI(prompt: string): Promise<string> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          {
            role: 'system',
            content: 'You are a compassionate AI therapist and emotional intelligence expert. Provide thoughtful, accurate, and helpful responses. Always prioritize user safety and well-being.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  private async callAnthropic(prompt: string): Promise<string> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': this.config.apiKey!,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: this.config.model,
        max_tokens: 500,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Anthropic API error: ${response.status} ${response.statusText} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.content[0].text;
  }

  private async callGemini(prompt: string): Promise<string> {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${this.config.model}:generateContent?key=${this.config.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Gemini API error: ${response.status} ${response.statusText} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  }

  // Fallback methods for when LLM calls fail
  private fallbackEmotionAnalysis(userInput: string): EmotionalState {
    // Enhanced local analysis
    const lowerInput = userInput.toLowerCase();
    
    let primaryEmotion = 'neutral';
    let intensity = 5;
    
    // Emotion detection patterns
    if (lowerInput.includes('cry') || lowerInput.includes('sad') || lowerInput.includes('down')) {
      primaryEmotion = 'sad';
      intensity = 7;
    } else if (lowerInput.includes('anxious') || lowerInput.includes('worried') || lowerInput.includes('nervous')) {
      primaryEmotion = 'anxious';
      intensity = 6;
    } else if (lowerInput.includes('angry') || lowerInput.includes('mad') || lowerInput.includes('frustrated')) {
      primaryEmotion = 'angry';
      intensity = 7;
    } else if (lowerInput.includes('happy') || lowerInput.includes('excited') || lowerInput.includes('great')) {
      primaryEmotion = 'excited';
      intensity = 8;
    } else if (lowerInput.includes('confused') || lowerInput.includes('lost') || lowerInput.includes('uncertain')) {
      primaryEmotion = 'confused';
      intensity = 6;
    }
    
    return {
      primaryEmotion,
      secondaryEmotions: [],
      intensity,
      tone: 'neutral',
      coreIssue: 'General emotional processing',
      timestamp: new Date(),
      confidence: 0.6,
      triggers: [],
      sentiment: { score: 0, comparative: 0, positive: [], negative: [] },
      nlpAnalysis: { keywords: [], entities: [], complexity: 5, readability: 50 }
    };
  }

  private fallbackPersonaResponse(persona: any, emotionalState: EmotionalState): PersonaResponse {
    const fallbackResponses = {
      'inner-critic': 'You need to push yourself harder and maintain higher standards.',
      'inner-child': 'I just want to feel safe and understood right now.',
      'rational-mind': 'Let\'s analyze this situation logically and find practical solutions.',
      'future-self': 'Trust the process - this experience is shaping you for the better.'
    };

    return {
      persona: persona.persona,
      name: persona.name,
      response: fallbackResponses[persona.persona as keyof typeof fallbackResponses],
      tone: 'supportive',
      keyPoint: 'Perspective from ' + persona.name,
      confidence: 0.5,
      emotionalResonance: 0.5,
      suggestedActions: ['Take time to reflect', 'Practice self-care', 'Seek support']
    };
  }

  private fallbackSummary(emotionalState: EmotionalState, responses: PersonaResponse[]): DebateSummary {
    return {
      perspectives: responses.reduce((acc, r) => ({ ...acc, [r.name]: r.keyPoint }), {}),
      mainConflict: 'Balancing different aspects of personal growth',
      conclusion: 'Integration of all perspectives leads to balanced self-understanding',
      wellnessAction: 'Take a mindful walk and practice deep breathing',
      journalingPrompt: 'What would self-compassion look like in this situation?',
      consensusLevel: 75,
      actionPriority: 'medium',
      followUpRecommendations: ['Practice daily mindfulness', 'Journal regularly', 'Seek support when needed']
    };
  }

  private fallbackMoodVisual(emotionalState: EmotionalState): MoodVisual {
    return {
      description: 'A peaceful landscape reflecting inner balance and growth potential',
      colors: ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B'],
      mood: 'contemplative balance',
      artStyle: 'impressionistic with soft transitions',
      symbolism: ['landscape (life journey)', 'colors (emotional spectrum)', 'balance (inner harmony)']
    };
  }

  // Helper methods
  private extractKeywords(text: string): string[] {
    return text.toLowerCase().split(/\W+/).filter(word => word.length > 3).slice(0, 5);
  }

  private extractEntities(text: string): string[] {
    const words = text.split(/\s+/);
    return words.filter(word => /^[A-Z][a-z]+/.test(word)).slice(0, 3);
  }

  private calculateComplexity(text: string): number {
    const sentences = text.split(/[.!?]+/).length;
    const words = text.split(/\s+/).length;
    return Math.min(10, Math.max(1, words / sentences / 3));
  }

  private calculateReadability(text: string): number {
    return Math.floor(Math.random() * 40) + 40; // Simplified
  }

  // Check if LLM is available
  isLLMAvailable(): boolean {
    return this.config.provider !== 'local' && !!this.config.apiKey;
  }

  // Get current provider info
  getProviderInfo(): { provider: string; hasApiKey: boolean } {
    return {
      provider: this.config.provider,
      hasApiKey: !!this.config.apiKey
    };
  }
}

// Export singleton instance
export const llmService = new LLMService();

// Configuration helper
export const configureLLM = (config: Partial<LLMConfig>) => {
  return new LLMService();
};