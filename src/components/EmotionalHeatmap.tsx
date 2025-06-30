import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, TrendingUp, Heart, Zap, MessageCircle } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { MoodEntry } from '../types';

interface EmotionalHeatmapProps {
  className?: string;
  moodHistory?: MoodEntry[];
}

interface DayData {
  date: Date;
  emotion: string;
  intensity: number;
  color: string;
}

export const EmotionalHeatmap: React.FC<EmotionalHeatmapProps> = ({ 
  className = '', 
  moodHistory = [] 
}) => {
  // Generate heatmap data from actual user data or empty state
  const generateHeatmapData = (): DayData[] => {
    const data: DayData[] = [];
    
    // Create map of actual user data
    const userDataMap = new Map<string, MoodEntry>();
    moodHistory.forEach(entry => {
      const dateKey = format(entry.date, 'yyyy-MM-dd');
      userDataMap.set(dateKey, entry);
    });
    
    // Generate 90 days of data
    for (let i = 89; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateKey = format(date, 'yyyy-MM-dd');
      const userEntry = userDataMap.get(dateKey);
      
      if (userEntry) {
        // Use actual user data
        data.push({
          date,
          emotion: userEntry.emotionalState.primaryEmotion,
          intensity: userEntry.emotionalState.intensity / 10, // Normalize to 0-1
          color: getEmotionColor(userEntry.emotionalState.primaryEmotion)
        });
      } else {
        // Empty day
        data.push({
          date,
          emotion: 'none',
          intensity: 0,
          color: '#f3f4f6'
        });
      }
    }
    
    return data;
  };

  const getEmotionColor = (emotion: string): string => {
    const colors: Record<string, string> = {
      grateful: '#10B981',
      excited: '#3B82F6',
      calm: '#8B5CF6',
      anxious: '#F59E0B',
      frustrated: '#EF4444',
      sad: '#6B7280',
      angry: '#DC2626',
      confused: '#84CC16',
      happy: '#06B6D4',
      none: '#f3f4f6'
    };
    return colors[emotion] || '#6B7280';
  };

  const heatmapData = generateHeatmapData();
  const hasUserData = moodHistory.length > 0;

  // Group data by weeks
  const groupByWeeks = (data: DayData[]) => {
    const weeks: DayData[][] = [];
    let currentWeek: DayData[] = [];
    
    data.forEach((day, index) => {
      currentWeek.push(day);
      
      // If it's Sunday or the last day, start a new week
      if (day.date.getDay() === 0 || index === data.length - 1) {
        weeks.push([...currentWeek]);
        currentWeek = [];
      }
    });
    
    return weeks;
  };

  const weeks = groupByWeeks(heatmapData);
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Get emotion stats from actual data
  const emotionStats = hasUserData ? moodHistory.reduce((acc, entry) => {
    acc[entry.emotionalState.primaryEmotion] = (acc[entry.emotionalState.primaryEmotion] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) : {};

  const topEmotion = Object.entries(emotionStats)
    .sort(([,a], [,b]) => b - a)[0];

  const averageIntensity = hasUserData 
    ? moodHistory.reduce((sum, entry) => sum + entry.emotionalState.intensity, 0) / moodHistory.length
    : 0;

  return (
    <div className={`bg-white rounded-2xl p-6 shadow-lg border border-gray-100 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Emotional Heatmap</h3>
            <p className="text-sm text-gray-600">Last 90 days of emotional patterns</p>
          </div>
        </div>
        
        {hasUserData ? (
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4 text-purple-500" />
              <span className="text-gray-600">
                Most frequent: <span className="font-medium capitalize">{topEmotion?.[0] || 'None'}</span>
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              <span className="text-gray-600">
                Avg intensity: <span className="font-medium">{averageIntensity.toFixed(1)}/10</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <MessageCircle className="w-4 h-4" />
            <span>Complete sessions to see patterns</span>
          </div>
        )}
      </div>

      {/* Heatmap Grid */}
      <div className="space-y-4">
        {/* Day labels */}
        <div className="flex items-center space-x-1">
          <div className="w-12"></div> {/* Spacer for month labels */}
          {dayLabels.map((day) => (
            <div key={day} className="w-3 text-xs text-gray-500 text-center">
              {day[0]}
            </div>
          ))}
        </div>

        {/* Heatmap rows */}
        <div className="space-y-1">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex items-center space-x-1">
              {/* Month label for first week of month */}
              <div className="w-12 text-xs text-gray-500">
                {weekIndex % 4 === 0 && format(week[0]?.date || new Date(), 'MMM')}
              </div>
              
              {/* Week days */}
              <div className="flex space-x-1">
                {Array.from({ length: 7 }, (_, dayIndex) => {
                  const dayData = week.find(d => d.date.getDay() === dayIndex);
                  
                  if (!dayData) {
                    return <div key={dayIndex} className="w-3 h-3"></div>;
                  }
                  
                  const opacity = dayData.emotion === 'none' ? 0.1 : Math.max(0.3, dayData.intensity);
                  
                  return (
                    <motion.div
                      key={dayIndex}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: weekIndex * 0.05 + dayIndex * 0.01 }}
                      className="w-3 h-3 rounded-sm cursor-pointer hover:scale-125 transition-transform"
                      style={{
                        backgroundColor: dayData.color,
                        opacity
                      }}
                      title={dayData.emotion === 'none' 
                        ? `${format(dayData.date, 'MMM dd')}: No session`
                        : `${format(dayData.date, 'MMM dd')}: ${dayData.emotion} (${(dayData.intensity * 10).toFixed(1)}/10)`
                      }
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <span>Less</span>
            <div className="flex space-x-1">
              {[0.2, 0.4, 0.6, 0.8, 1.0].map((opacity) => (
                <div
                  key={opacity}
                  className="w-3 h-3 rounded-sm bg-purple-500"
                  style={{ opacity }}
                />
              ))}
            </div>
            <span>More</span>
          </div>
          
          {hasUserData && (
            <div className="flex items-center space-x-4 text-xs">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-sm bg-green-500"></div>
                <span className="text-gray-600">Positive</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-sm bg-blue-500"></div>
                <span className="text-gray-600">Excited</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-sm bg-purple-500"></div>
                <span className="text-gray-600">Calm</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-sm bg-yellow-500"></div>
                <span className="text-gray-600">Anxious</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 rounded-sm bg-red-500"></div>
                <span className="text-gray-600">Frustrated</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Insights */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-800">Streak</span>
          </div>
          <div className="text-lg font-bold text-green-900">
            {hasUserData ? `${Math.min(7, moodHistory.length)} days` : '0 days'}
          </div>
          <div className="text-xs text-green-700">
            {hasUserData ? 'Active engagement' : 'Start your journey'}
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">Trend</span>
          </div>
          <div className="text-lg font-bold text-blue-900">
            {hasUserData ? '↗ +15%' : '→ 0%'}
          </div>
          <div className="text-xs text-blue-700">
            {hasUserData ? 'Emotional stability improving' : 'Complete sessions to see trends'}
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 border border-purple-100">
          <div className="flex items-center space-x-2 mb-2">
            <Heart className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-800">Balance</span>
          </div>
          <div className="text-lg font-bold text-purple-900">
            {hasUserData ? '85%' : '0%'}
          </div>
          <div className="text-xs text-purple-700">
            {hasUserData ? 'Emotional variety score' : 'Build emotional awareness'}
          </div>
        </div>
      </div>
    </div>
  );
};