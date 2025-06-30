import React from 'react';
import { PersonaResponse } from '../types';
import { User, Brain, Heart, Lightbulb, Compass } from 'lucide-react';

interface PersonaDebateProps {
  responses: PersonaResponse[];
  isLoading: boolean;
}

export const PersonaDebate: React.FC<PersonaDebateProps> = ({ responses, isLoading }) => {
  const getPersonaIcon = (persona: string) => {
    const icons: Record<string, React.ReactNode> = {
      'inner-critic': <User className="w-6 h-6" />,
      'inner-child': <Heart className="w-6 h-6" />,
      'rational-mind': <Brain className="w-6 h-6" />,
      'future-self': <Compass className="w-6 h-6" />
    };
    return icons[persona];
  };

  const getPersonaColor = (persona: string) => {
    const colors: Record<string, string> = {
      'inner-critic': 'from-red-500 to-pink-500',
      'inner-child': 'from-green-500 to-teal-500',
      'rational-mind': 'from-blue-500 to-indigo-500',
      'future-self': 'from-purple-500 to-violet-500'
    };
    return colors[persona];
  };

  const getPersonaDescription = (persona: string) => {
    const descriptions: Record<string, string> = {
      'inner-critic': 'The voice of high standards and self-improvement',
      'inner-child': 'The voice of emotions and authentic needs',
      'rational-mind': 'The voice of logic and practical solutions',
      'future-self': 'The voice of wisdom and long-term perspective'
    };
    return descriptions[persona];
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Inner Voices Gathering...</h2>
          <p className="text-gray-600">Your internal wisdom council is forming their responses</p>
        </div>
        
        <div className="grid gap-6">
          {['inner-critic', 'inner-child', 'rational-mind', 'future-self'].map((persona, index) => (
            <div key={persona} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${getPersonaColor(persona)} rounded-full flex items-center justify-center text-white animate-pulse`}>
                  {getPersonaIcon(persona)}
                </div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-100 rounded animate-pulse"></div>
                <div className="h-4 bg-gray-100 rounded animate-pulse w-5/6"></div>
                <div className="h-4 bg-gray-100 rounded animate-pulse w-4/6"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Inner Dialogue Session</h2>
        <p className="text-gray-600">Your internal voices have weighed in on your situation</p>
      </div>
      
      <div className="grid gap-6">
        {responses.map((response, index) => (
          <div 
            key={response.persona} 
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 transform transition-all duration-500 hover:shadow-xl"
            style={{ 
              animationDelay: `${index * 200}ms`,
              animation: 'fadeInUp 0.6s ease-out forwards'
            }}
          >
            <div className="flex items-start space-x-4">
              <div className={`w-12 h-12 bg-gradient-to-br ${getPersonaColor(response.persona)} rounded-full flex items-center justify-center text-white flex-shrink-0`}>
                {getPersonaIcon(response.persona)}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{response.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${getPersonaColor(response.persona)} text-white`}>
                    {response.tone}
                  </span>
                </div>
                
                <p className="text-sm text-gray-500 mb-3">
                  {getPersonaDescription(response.persona)}
                </p>
                
                <div className="bg-gray-50 rounded-xl p-4 mb-3">
                  <p className="text-gray-800 leading-relaxed">{response.response}</p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Lightbulb className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-700">Key insight:</span>
                  <span className="text-sm text-gray-600">{response.keyPoint}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};