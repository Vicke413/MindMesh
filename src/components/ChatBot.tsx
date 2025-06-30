import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Minimize2, X, AlertTriangle, Phone, MessageSquare, ExternalLink, Zap, MapPin } from 'lucide-react';
import { EmotionalState, User as UserType } from '../types';
import { llmService } from '../utils/llmIntegration';
import { detectCrisisLevel, generateCrisisResponse, EmergencyResource } from '../utils/crisisDetection';
import { notifyEmergencyContacts } from '../utils/emergencyNotification';

interface ChatBotProps {
  emotionalContext: EmotionalState | null;
  isMinimized: boolean;
  onToggleMinimize: () => void;
  onClose: () => void;
  user: UserType | null;
}

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  isTyping?: boolean;
  crisisLevel?: 'none' | 'mild' | 'moderate' | 'severe' | 'critical';
  resources?: EmergencyResource[];
  emergencyAlert?: boolean;
}

export const ChatBot: React.FC<ChatBotProps> = ({ 
  emotionalContext, 
  isMinimized, 
  onToggleMinimize, 
  onClose,
  user
}) => {
  // Helper to get localStorage key
  const getStorageKey = () => user ? `mindmesh_chat_${user.id}` : 'mindmesh_chat_guest';

  // Load messages from localStorage if available
  const loadMessages = () => {
    const key = getStorageKey();
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((msg: any) => ({
            ...msg,
            timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date()
          }));
        }
      } catch {}
    }
    // Default welcome message
    return [
      {
        id: '1',
        content: emotionalContext 
          ? `Hi! I can see you're feeling ${emotionalContext.primaryEmotion} right now. I'm here to support you through this. How can I help?`
          : "Hello! I'm your MindMesh companion. I'm here to listen and support you. What's on your mind?",
        sender: 'bot',
        timestamp: new Date()
      }
    ];
  };

  const [messages, setMessages] = useState<Message[]>(loadMessages());
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCrisisResources, setShowCrisisResources] = useState(false);
  const [emergencyNotificationSent, setEmergencyNotificationSent] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [crisisAlert, setCrisisAlert] = useState<null | { message: string; resources: EmergencyResource[] }>(null);

  // Check if LLM is available
  const isLLMAvailable = llmService.isLLMAvailable();
  const providerInfo = llmService.getProviderInfo();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    const key = getStorageKey();
    localStorage.setItem(key, JSON.stringify(messages));
  }, [messages, user]);

  // When user changes (login/logout), reload chat history for that user
  useEffect(() => {
    setMessages(loadMessages());
  }, [user]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputValue;
    setInputValue('');
    setIsLoading(true);

    // Crisis detection
    const crisisLevel = detectCrisisLevel(currentInput);
    
    // Add typing indicator
    const typingMessage: Message = {
      id: 'typing',
      content: '',
      sender: 'bot',
      timestamp: new Date(),
      isTyping: true
    };
    setMessages(prev => [...prev, typingMessage]);

    try {
      let response: string;
      let resources: EmergencyResource[] = [];
      let emergencyAlert = false;

      // Handle crisis situations - enhanced detection
      if (crisisLevel.level === 'severe' || crisisLevel.level === 'critical') {
        const crisisResponse = generateCrisisResponse(crisisLevel);
        response = crisisResponse.message;
        resources = crisisResponse.resources;
        setShowCrisisResources(true);
        emergencyAlert = true;
        setCrisisAlert({ message: crisisResponse.message, resources });

        // Auto-notify emergency contacts for critical situations
        if (crisisLevel.level === 'critical' && user && !emergencyNotificationSent) {
          try {
            const alert = await notifyEmergencyContacts(user, currentInput, crisisLevel);
            if (alert) {
              setEmergencyNotificationSent(true);
              response += "\n\n🚨 I've notified your emergency contacts about this situation. Help is on the way.";
            }
          } catch (error) {
            console.error('Failed to notify emergency contacts:', error);
            response += "\n\n⚠️ I tried to notify your emergency contacts but encountered an issue. Please reach out to someone you trust immediately.";
          }
        }

        // Remove typing indicator and add only the crisis response
        setMessages(prev => {
          const withoutTyping = prev.filter(msg => msg.id !== 'typing');
          return [...withoutTyping, {
            id: Date.now().toString(),
            content: response,
            sender: 'bot',
            timestamp: new Date(),
            crisisLevel: crisisLevel.level,
            resources: resources.length > 0 ? resources : undefined,
            emergencyAlert
          }];
        });
        return; // Do NOT call LLM for crisis messages
      }

      // Normal conversation - use LLM or fallback
      const contextToUse = emotionalContext || {
        primaryEmotion: 'neutral',
        intensity: 5,
        tone: 'calm',
        coreIssue: 'General conversation',
        timestamp: new Date(),
        confidence: 0.8,
        triggers: [],
        secondaryEmotions: [],
        sentiment: { score: 0, comparative: 0, positive: [], negative: [] },
        nlpAnalysis: { keywords: [], entities: [], complexity: 5, readability: 50 }
      };

      response = await llmService.generateChatbotResponse(currentInput, contextToUse);

      // Remove typing indicator and add real response
      setMessages(prev => {
        const withoutTyping = prev.filter(msg => msg.id !== 'typing');
        return [...withoutTyping, {
          id: Date.now().toString(),
          content: response,
          sender: 'bot',
          timestamp: new Date(),
          crisisLevel: crisisLevel.level,
          resources: resources.length > 0 ? resources : undefined,
          emergencyAlert
        }];
      });

    } catch (error) {
      console.error('Chatbot error:', error);
      
      // Even in error, check for crisis - but only for severe/critical
      if (crisisLevel.level === 'severe' || crisisLevel.level === 'critical') {
        const crisisResponse = generateCrisisResponse(crisisLevel);
        setMessages(prev => {
          const withoutTyping = prev.filter(msg => msg.id !== 'typing');
          return [...withoutTyping, {
            id: Date.now().toString(),
            content: crisisResponse.message,
            sender: 'bot',
            timestamp: new Date(),
            crisisLevel: crisisLevel.level,
            resources: crisisResponse.resources,
            emergencyAlert: true
          }];
        });
        setShowCrisisResources(true);
        setCrisisAlert({ message: crisisResponse.message, resources: crisisResponse.resources });
      } else {
        // For non-crisis situations, show helpful fallback
        const fallbackResponse = getFallbackResponse(currentInput);
        setMessages(prev => {
          const withoutTyping = prev.filter(msg => msg.id !== 'typing');
          return [...withoutTyping, {
            id: Date.now().toString(),
            content: fallbackResponse,
            sender: 'bot',
            timestamp: new Date()
          }];
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getFallbackResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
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
    
    return "Thank you for sharing with me. I'm here to listen and support you through whatever you're experiencing. What feels most important for you to talk about right now?";
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const CrisisResourceCard = ({ resource }: { resource: EmergencyResource }) => (
    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-2">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 className="font-semibold text-red-800 text-sm">{resource.name}</h4>
          <p className="text-red-700 text-xs mb-2">{resource.description}</p>
          <div className="space-y-1">
            {resource.phone && (
              <a 
                href={`tel:${resource.phone}`}
                className="flex items-center space-x-1 text-red-600 hover:text-red-800 text-sm font-medium"
              >
                <Phone className="w-3 h-3" />
                <span>{resource.phone}</span>
              </a>
            )}
            {resource.text && (
              <div className="flex items-center space-x-1 text-red-600 text-sm">
                <MessageSquare className="w-3 h-3" />
                <span>{resource.text}</span>
              </div>
            )}
            {resource.website && (
              <a 
                href={resource.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1 text-red-600 hover:text-red-800 text-sm"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Website</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (isMinimized) {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-4 right-4 z-50"
      >
        <button
          onClick={onToggleMinimize}
          className="w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center relative"
        >
          <Bot className="w-6 h-6" />
          {isLLMAvailable && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
              <Zap className="w-2 h-2 text-white" />
            </div>
          )}
          {showCrisisResources && (
            <div className="absolute -top-1 -left-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center animate-pulse">
              <AlertTriangle className="w-2 h-2 text-white" />
            </div>
          )}
        </button>
      </motion.div>
    );
  }

  return (
    <>
      {/* Crisis Alert Modal/Banner */}
      {crisisAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full relative border-2 border-rose-500">
            <div className="flex items-center mb-4">
              <AlertTriangle className="text-rose-600 w-8 h-8 mr-2" />
              <h2 className="text-xl font-bold text-rose-700">Crisis Detected</h2>
            </div>
            <p className="text-gray-900 mb-4 font-medium">{crisisAlert.message}</p>
            <div className="mb-4">
              <h3 className="font-semibold text-gray-800 mb-2">Emergency Resources</h3>
              <ul className="space-y-2">
                {crisisAlert.resources.map((res, idx) => (
                  <li key={idx} className="border rounded-lg p-3 bg-rose-50 flex flex-col">
                    <span className="font-bold text-rose-700">{res.name}</span>
                    {res.phone && <span>📞 {res.phone}</span>}
                    {res.text && <span>💬 {res.text}</span>}
                    {res.website && <a href={res.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Website</a>}
                    <span className="text-xs text-gray-600">{res.description}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              className="mt-2 px-4 py-2 bg-rose-600 text-white rounded-lg font-semibold hover:bg-rose-700 transition"
              onClick={() => setCrisisAlert(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-4 right-4 w-96 h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 flex flex-col"
      >
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b border-gray-200 text-white rounded-t-2xl ${
          showCrisisResources 
            ? 'bg-gradient-to-r from-red-500 to-red-600' 
            : 'bg-gradient-to-r from-indigo-500 to-purple-600'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              {showCrisisResources ? <AlertTriangle className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold">
                  {showCrisisResources ? 'Crisis Support' : 'MindMesh AI'}
                </h3>
                {isLLMAvailable && !showCrisisResources && (
                  <div className="flex items-center space-x-1">
                    <Zap className="w-3 h-3 text-yellow-300" />
                    <span className="text-xs text-yellow-200">AI Powered</span>
                  </div>
                )}
              </div>
              <p className="text-xs opacity-90">
                {showCrisisResources 
                  ? 'Immediate help available' 
                  : isLLMAvailable 
                    ? `Enhanced with ${providerInfo.provider.toUpperCase()}`
                    : 'Your wellness companion'
                }
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onToggleMinimize}
              className="p-1 hover:bg-white/20 rounded transition-colors"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/20 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Crisis Resources Panel - Only show for severe/critical */}
        {showCrisisResources && (
          <div className="bg-red-50 border-b border-red-200 p-3 max-h-32 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-red-800 text-sm">Emergency Resources</h4>
              <button
                onClick={() => setShowCrisisResources(false)}
                className="text-red-600 hover:text-red-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="bg-red-100 border border-red-300 rounded-lg p-2">
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-red-600" />
                  <a href="tel:988" className="font-bold text-red-800">Call 988</a>
                  <span className="text-red-600 text-sm">- Suicide Prevention</span>
                </div>
              </div>
              <div className="bg-red-100 border border-red-300 rounded-lg p-2">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4 text-red-600" />
                  <span className="font-bold text-red-800">Text HOME to 741741</span>
                </div>
              </div>
              {emergencyNotificationSent && (
                <div className="bg-blue-100 border border-blue-300 rounded-lg p-2">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-blue-800">Emergency contacts notified</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-2 max-w-[85%] ${
                  message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.sender === 'user' 
                      ? 'bg-indigo-500 text-white' 
                      : message.emergencyAlert
                        ? 'bg-red-100 text-red-600'
                        : 'bg-gray-100 text-gray-600'
                  }`}>
                    {message.sender === 'user' ? (
                      <User className="w-4 h-4" />
                    ) : message.emergencyAlert ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className={`rounded-2xl px-4 py-2 ${
                      message.sender === 'user'
                        ? 'bg-indigo-500 text-white'
                        : message.emergencyAlert
                          ? 'bg-red-50 text-red-800 border border-red-200'
                          : 'bg-gray-100 text-gray-800'
                    }`}>
                      {message.isTyping ? (
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed whitespace-pre-line">{message.content}</p>
                      )}
                    </div>
                    
                    {/* Crisis Resources - Only for severe/critical */}
                    {message.resources && message.resources.length > 0 && 
                     message.crisisLevel && ['severe', 'critical'].includes(message.crisisLevel) && (
                      <div className="space-y-2">
                        {message.resources.slice(0, 2).map((resource, index) => (
                          <CrisisResourceCard key={index} resource={resource} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Share what's on your mind..."
              className="flex-1 resize-none border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              rows={1}
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="w-10 h-10 bg-indigo-500 text-white rounded-xl flex items-center justify-center hover:bg-indigo-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          
          {/* Status and disclaimer */}
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {isLLMAvailable ? (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-green-600">AI Enhanced</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span className="text-xs text-yellow-600">Local Mode</span>
                </div>
              )}
              {user?.personalSpace?.emergencyContacts.length ? (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-xs text-blue-600">Emergency contacts ready</span>
                </div>
              ) : null}
            </div>
            <p className="text-xs text-gray-500">
              Crisis? Call 988 immediately
            </p>
          </div>
        </div>
      </motion.div>
    </>
  );
};