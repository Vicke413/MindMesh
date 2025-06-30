import React, { useState } from 'react';
import { MessageCircle, Send, Brain } from 'lucide-react';

interface EmotionCheckInProps {
  onSubmit: (input: string) => void;
  isLoading: boolean;
}

export const EmotionCheckIn: React.FC<EmotionCheckInProps> = ({ onSubmit, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSubmit(input.trim());
    }
  };

  const prompts = [
    "How are you feeling right now?",
    "What's on your mind today?",
    "Tell me about what's bothering you...",
    "Share what's bringing you joy or concern..."
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full">
          <Brain className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome to MindMesh</h1>
        <p className="text-lg text-gray-600">
          Let's explore your inner dialogue through compassionate AI conversation
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="p-8">
          <div className="flex items-center space-x-3 mb-6">
            <MessageCircle className="w-6 h-6 text-indigo-500" />
            <h2 className="text-xl font-semibold text-gray-900">Emotion Check-In</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="emotion-input" className="block text-sm font-medium text-gray-700 mb-2">
                Share what's on your mind
              </label>
              <textarea
                id="emotion-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="I've been feeling..."
                rows={6}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
            
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 px-6 rounded-xl font-medium transition-all duration-200 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Analyzing your emotions...</span>
                </div>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Begin Inner Dialogue</span>
                </>
              )}
            </button>
          </form>
        </div>
        
        <div className="bg-gray-50 p-6 border-t border-gray-100">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Need inspiration? Try these prompts:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {prompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => setInput(prompt)}
                disabled={isLoading}
                className="text-left p-3 text-sm text-gray-600 hover:text-indigo-600 hover:bg-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                "{prompt}"
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};