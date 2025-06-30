import React from 'react';
import { EmotionalState } from '../types';
import { Heart, TrendingUp, Waves, AlertCircle } from 'lucide-react';

interface EmotionalStateDisplayProps {
  emotionalState: EmotionalState;
}

export const EmotionalStateDisplay: React.FC<EmotionalStateDisplayProps> = ({ emotionalState }) => {
  const getIntensityColor = (intensity: number) => {
    if (intensity <= 3) return 'text-green-600 bg-green-100';
    if (intensity <= 6) return 'text-yellow-600 bg-yellow-100';
    if (intensity <= 8) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getEmotionIcon = (emotion: string) => {
    const icons: Record<string, React.ReactNode> = {
      anxious: <AlertCircle className="w-5 h-5" />,
      tired: <Heart className="w-5 h-5" />,
      excited: <TrendingUp className="w-5 h-5" />,
      frustrated: <Waves className="w-5 h-5" />,
      overwhelmed: <AlertCircle className="w-5 h-5" />,
      default: <Heart className="w-5 h-5" />
    };
    return icons[emotion] || icons.default;
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Emotional State</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            {getEmotionIcon(emotionalState.primaryEmotion)}
          </div>
          <div className="text-sm text-gray-500 mb-1">Primary Emotion</div>
          <div className="font-semibold text-gray-900 capitalize">
            {emotionalState.primaryEmotion}
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 text-center">
          <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full mb-2 ${getIntensityColor(emotionalState.intensity)}`}>
            <span className="text-sm font-bold">{emotionalState.intensity}</span>
          </div>
          <div className="text-sm text-gray-500 mb-1">Intensity</div>
          <div className="font-semibold text-gray-900">
            {emotionalState.intensity}/10
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 text-center">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mb-2">
            <Waves className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-sm text-gray-500 mb-1">Tone</div>
          <div className="font-semibold text-gray-900 capitalize">
            {emotionalState.tone}
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 text-center md:col-span-1 col-span-2">
          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mb-2 mx-auto">
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-sm text-gray-500 mb-1">Core Issue</div>
          <div className="font-semibold text-gray-900 text-sm">
            {emotionalState.coreIssue}
          </div>
        </div>
      </div>
    </div>
  );
};