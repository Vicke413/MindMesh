import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { useAppState } from './hooks/useAppState';
import { AuthScreen } from './components/AuthScreen';
import { EmotionCheckIn } from './components/EmotionCheckIn';
import { EmotionalStateDisplay } from './components/EmotionalStateDisplay';
import { PersonaDebate } from './components/PersonaDebate';
import { DebateSummaryComponent } from './components/DebateSummary';
import { ActionButtons } from './components/ActionButtons';
import { ProgressIndicator } from './components/ProgressIndicator';
import { MoodAnalytics } from './components/MoodAnalytics';
import { ChatBot } from './components/ChatBot';
import { UserProfile } from './components/UserProfile';
import { PersonalSpace } from './components/PersonalSpace';
import { 
  analyzeEmotion, 
  generatePersonaResponses, 
  generateSummary, 
  generateMoodVisual 
} from './utils/aiAnalysis';
import { Brain, BarChart3, Home, User, Settings, MessageCircle, Zap, Heart } from 'lucide-react';

function App() {
  const {
    state,
    updateStep,
    setUser,
    setEmotionalState,
    setPersonaResponses,
    setSummary,
    setMoodVisual,
    setLoading,
    addMoodEntry,
    resetState,
    updateUser
  } = useAppState();

  const [showChatBot, setShowChatBot] = useState(false);
  const [isChatBotMinimized, setIsChatBotMinimized] = useState(false);

  // Check if LLM is available
  const isLLMAvailable = !!(
    import.meta.env.VITE_OPENAI_API_KEY || 
    import.meta.env.VITE_ANTHROPIC_API_KEY || 
    import.meta.env.VITE_GEMINI_API_KEY
  );

  const handleLogin = (user: any) => {
    setUser(user);
  };

  const handleEmotionSubmit = async (input: string) => {
    setLoading(true);
    
    try {
      // Step 1: Analyze emotion using advanced NLP or LLM
      const emotionalState = await analyzeEmotion(input);
      setEmotionalState(emotionalState);
      updateStep('debate');
      
      // Step 2: Generate persona responses
      const responses = await generatePersonaResponses(emotionalState, input);
      setPersonaResponses(responses);
      
      // Step 3: Generate summary and mood visual
      const [summary, moodVisual] = await Promise.all([
        generateSummary(emotionalState, responses),
        generateMoodVisual(emotionalState)
      ]);
      
      setSummary(summary);
      setMoodVisual(moodVisual);
      updateStep('summary');

      // Add to mood history
      if (state.user) {
        const moodEntry = {
          id: Math.random().toString(36).substr(2, 9),
          userId: state.user.id,
          date: new Date(),
          emotionalState,
          summary,
          moodVisual,
          tags: emotionalState.triggers,
          rating: Math.floor(Math.random() * 3) + 8 // 8-10 rating
        };
        addMoodEntry(moodEntry);
      }
    } catch (error) {
      console.error('Error processing emotion:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewSession = () => {
    resetState();
  };

  const NavigationBar = () => (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-gray-900">MindMesh</span>
              {isLLMAvailable && (
                <div className="flex items-center space-x-1">
                  <Zap className="w-3 h-3 text-yellow-500" />
                  <span className="text-xs text-yellow-600 font-medium">AI Powered</span>
                </div>
              )}
            </div>
          </div>
          
          {state.user && (
            <div className="flex items-center space-x-6">
              <button
                onClick={() => updateStep('check-in')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  ['check-in', 'debate', 'summary'].includes(state.currentStep)
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Session</span>
              </button>
              
              <button
                onClick={() => updateStep('analytics')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  state.currentStep === 'analytics'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">Analytics</span>
              </button>

              <button
                onClick={() => updateStep('personal-space')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  state.currentStep === 'personal-space'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Heart className="w-4 h-4" />
                <span className="hidden sm:inline">My Space</span>
              </button>

              <button
                onClick={() => {
                  setShowChatBot(true);
                  setIsChatBotMinimized(false);
                }}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-gray-600 hover:text-gray-900 relative"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Chat</span>
                {isLLMAvailable && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
                )}
              </button>
              
              <button
                onClick={() => updateStep('profile')}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  state.currentStep === 'profile'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span className="hidden sm:inline text-sm font-medium">
                  {state.user.name}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.nav>
  );

  const renderCurrentStep = () => {
    switch (state.currentStep) {
      case 'auth':
        return <AuthScreen onLogin={handleLogin} />;

      case 'profile':
        return state.user ? (
          <UserProfile 
            user={state.user}
            moodHistory={state.moodHistory}
            currentStreak={state.currentStreak}
          />
        ) : null;

      case 'personal-space':
        return state.user ? (
          <PersonalSpace 
            user={state.user}
            updateUser={updateUser}
          />
        ) : null;

      case 'analytics':
        return state.user ? (
          <MoodAnalytics 
            user={state.user}
            moodHistory={state.moodHistory}
            currentStreak={state.currentStreak}
          />
        ) : null;

      case 'check-in':
        return (
          <EmotionCheckIn 
            onSubmit={handleEmotionSubmit}
            isLoading={state.isLoading}
          />
        );

      case 'debate':
        return (
          <div className="space-y-8">
            {state.emotionalState && (
              <EmotionalStateDisplay emotionalState={state.emotionalState} />
            )}
            <PersonaDebate 
              responses={state.personaResponses}
              isLoading={state.isLoading}
            />
          </div>
        );

      case 'summary':
        return (
          <div className="space-y-8">
            {state.emotionalState && (
              <EmotionalStateDisplay emotionalState={state.emotionalState} />
            )}
            {state.summary && (
              <DebateSummaryComponent 
                summary={state.summary}
                moodVisual={state.moodVisual}
              />
            )}
            <ActionButtons 
              onNewSession={handleNewSession}
              currentStep={state.currentStep}
            />
          </div>
        );

      default:
        return null;
    }
  };

  if (state.currentStep === 'auth') {
    return (
      <>
        <AuthScreen onLogin={handleLogin} />
        <Toaster position="top-right" />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <NavigationBar />
      
      <div className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {!['analytics', 'profile', 'personal-space'].includes(state.currentStep) && (
              <ProgressIndicator currentStep={state.currentStep} />
            )}
            {renderCurrentStep()}
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* ChatBot */}
      {showChatBot && (
        <ChatBot
          emotionalContext={state.emotionalState}
          isMinimized={isChatBotMinimized}
          onToggleMinimize={() => setIsChatBotMinimized(!isChatBotMinimized)}
          onClose={() => setShowChatBot(false)}
          user={state.user}
        />
      )}

      <Toaster position="top-right" />
    </div>
  );
}

export default App;