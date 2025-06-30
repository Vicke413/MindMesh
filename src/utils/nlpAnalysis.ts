// Browser-compatible NLP Analysis
import Sentiment from 'sentiment';

const sentiment = new Sentiment();

export interface NLPAnalysis {
  sentiment: {
    score: number;
    comparative: number;
    positive: string[];
    negative: string[];
  };
  keywords: string[];
  entities: string[];
  complexity: number;
  readability: number;
  emotionalMarkers: string[];
  urgencyLevel: number;
  topics: string[];
}

// Simple tokenizer for browser compatibility
const tokenize = (text: string): string[] => {
  return text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(token => token.length > 0);
};

// Simple stopwords list
const stopwords = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
  'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
  'to', 'was', 'will', 'with', 'i', 'you', 'we', 'they', 'this',
  'but', 'or', 'not', 'have', 'had', 'can', 'could', 'would', 'should'
]);

// Simple entity extraction
const extractEntities = (text: string): string[] => {
  const entities: string[] = [];
  
  // Simple capitalized word detection for names/places
  const words = text.split(/\s+/);
  words.forEach(word => {
    const cleanWord = word.replace(/[^\w]/g, '');
    if (cleanWord.length > 2 && cleanWord[0] === cleanWord[0].toUpperCase() && 
        cleanWord.slice(1) === cleanWord.slice(1).toLowerCase()) {
      entities.push(cleanWord);
    }
  });
  
  return [...new Set(entities)].slice(0, 5);
};

// Simple syllable counter
const countSyllables = (word: string): number => {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
};

export const analyzeText = (text: string): NLPAnalysis => {
  try {
    // Sentiment Analysis
    const sentimentResult = sentiment.analyze(text);
    
    // Tokenization
    const tokens = tokenize(text);
    const filteredTokens = tokens.filter(token => 
      token.length > 3 && 
      !stopwords.has(token) &&
      /^[a-zA-Z]+$/.test(token)
    );
    
    // Get word frequency
    const wordFreq: Record<string, number> = {};
    filteredTokens.forEach(token => {
      wordFreq[token] = (wordFreq[token] || 0) + 1;
    });
    
    // Sort by frequency and get top keywords
    const keywords = Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
    
    // Extract entities
    const entities = extractEntities(text);
    
    // Emotional markers detection
    const emotionalMarkers = detectEmotionalMarkers(text);
    
    // Calculate text complexity
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgWordsPerSentence = sentences.length > 0 ? tokens.length / sentences.length : tokens.length;
    const complexity = Math.min(10, Math.max(1, avgWordsPerSentence / 3));
    
    // Calculate readability (simplified Flesch score)
    const syllableCount = tokens.reduce((count, word) => count + countSyllables(word), 0);
    const avgSyllablesPerWord = tokens.length > 0 ? syllableCount / tokens.length : 1;
    const readability = Math.max(0, Math.min(100, 
      206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord)
    ));
    
    // Detect urgency level
    const urgencyLevel = detectUrgency(text, sentimentResult.score);
    
    // Extract topics using keyword clustering
    const topics = extractTopics(keywords, text);
    
    return {
      sentiment: {
        score: sentimentResult.score,
        comparative: sentimentResult.comparative,
        positive: sentimentResult.positive,
        negative: sentimentResult.negative
      },
      keywords,
      entities,
      complexity,
      readability,
      emotionalMarkers,
      urgencyLevel,
      topics
    };
  } catch (error) {
    console.error('NLP Analysis error:', error);
    // Return fallback analysis
    return {
      sentiment: { score: 0, comparative: 0, positive: [], negative: [] },
      keywords: [],
      entities: [],
      complexity: 5,
      readability: 50,
      emotionalMarkers: [],
      urgencyLevel: 5,
      topics: []
    };
  }
};

const detectEmotionalMarkers = (text: string): string[] => {
  const markers = {
    anxiety: ['worried', 'nervous', 'anxious', 'panic', 'fear', 'scared', 'stress', 'overwhelmed'],
    depression: ['sad', 'down', 'hopeless', 'empty', 'worthless', 'tired', 'exhausted'],
    anger: ['angry', 'mad', 'furious', 'irritated', 'frustrated', 'rage'],
    joy: ['happy', 'excited', 'thrilled', 'amazing', 'wonderful', 'great', 'fantastic'],
    love: ['love', 'adore', 'cherish', 'appreciate', 'grateful', 'thankful'],
    urgency: ['urgent', 'emergency', 'crisis', 'help', 'desperate', 'immediately']
  };
  
  const foundMarkers: string[] = [];
  const lowerText = text.toLowerCase();
  
  Object.entries(markers).forEach(([emotion, words]) => {
    words.forEach(word => {
      if (lowerText.includes(word)) {
        foundMarkers.push(emotion);
      }
    });
  });
  
  return [...new Set(foundMarkers)];
};

const detectUrgency = (text: string, sentimentScore: number): number => {
  const urgentWords = ['urgent', 'emergency', 'crisis', 'help', 'desperate', 'can\'t', 'unable', 'impossible'];
  const lowerText = text.toLowerCase();
  
  let urgencyScore = 0;
  
  // Check for urgent words
  urgentWords.forEach(word => {
    if (lowerText.includes(word)) urgencyScore += 2;
  });
  
  // Factor in sentiment extremes
  if (Math.abs(sentimentScore) > 5) urgencyScore += 1;
  if (Math.abs(sentimentScore) > 10) urgencyScore += 2;
  
  // Check for repetitive patterns (indicating rumination)
  const words = text.split(' ');
  const wordSet = new Set(words);
  if (words.length > 0 && words.length / wordSet.size > 1.5) urgencyScore += 1;
  
  return Math.min(10, urgencyScore);
};

const extractTopics = (keywords: string[], text: string): string[] => {
  const topicClusters = {
    work: ['work', 'job', 'career', 'boss', 'colleague', 'office', 'project', 'deadline'],
    relationships: ['relationship', 'partner', 'friend', 'family', 'love', 'marriage', 'dating'],
    health: ['health', 'sick', 'doctor', 'medicine', 'pain', 'tired', 'sleep'],
    money: ['money', 'financial', 'debt', 'salary', 'expensive', 'budget', 'cost'],
    personal: ['myself', 'identity', 'confidence', 'self', 'personality', 'growth'],
    future: ['future', 'goals', 'plans', 'dreams', 'ambition', 'hope', 'tomorrow']
  };
  
  const topics: string[] = [];
  const lowerText = text.toLowerCase();
  
  Object.entries(topicClusters).forEach(([topic, words]) => {
    const matches = words.filter(word => 
      lowerText.includes(word) || keywords.includes(word)
    );
    if (matches.length > 0) {
      topics.push(topic);
    }
  });
  
  return topics;
};