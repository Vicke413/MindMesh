import React from 'react';
import { DebateSummary, MoodVisual } from '../types';
import { CheckCircle, Target, BookOpen, Palette } from 'lucide-react';

interface DebateSummaryProps {
  summary: DebateSummary;
  moodVisual: MoodVisual | null;
}

export const DebateSummaryComponent: React.FC<DebateSummaryProps> = ({ summary, moodVisual }) => {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Integration & Insights</h2>
        <p className="text-gray-600">Your inner voices have reached a harmonious understanding</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Summary Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
              <Target className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Core Insights</h3>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Main Conflict</h4>
              <p className="text-gray-600 bg-gray-50 rounded-lg p-3">{summary.mainConflict}</p>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2">Integrated Conclusion</h4>
              <p className="text-gray-600 bg-gray-50 rounded-lg p-3">{summary.conclusion}</p>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2">Voice Perspectives</h4>
              <div className="space-y-2">
                {Object.entries(summary.perspectives).map(([voice, perspective]) => (
                  <div key={voice} className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium text-gray-700">{voice}:</span>
                      <span className="text-gray-600 ml-1">{perspective}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Plan Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Wellness Action Plan</h3>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-4 border border-green-100">
              <h4 className="font-medium text-green-800 mb-2">Recommended Action</h4>
              <p className="text-green-700">{summary.wellnessAction}</p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 border border-purple-100">
              <div className="flex items-center space-x-2 mb-2">
                <BookOpen className="w-4 h-4 text-purple-600" />
                <h4 className="font-medium text-purple-800">Reflection Prompt</h4>
              </div>
              <p className="text-purple-700 italic">"{summary.journalingPrompt}"</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mood Visual */}
      {moodVisual && (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center">
              <Palette className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Your Emotional Landscape</h3>
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6">
            <div className="flex items-center space-x-2 mb-3">
              <div className="flex space-x-1">
                {moodVisual.colors.map((color, index) => (
                  <div
                    key={index}
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-gray-600">{moodVisual.mood}</span>
            </div>
            <p className="text-gray-700 italic leading-relaxed">{moodVisual.description}</p>
          </div>
        </div>
      )}
    </div>
  );
};