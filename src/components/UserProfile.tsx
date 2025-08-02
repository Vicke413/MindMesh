import React from 'react';
import { motion } from 'framer-motion';
import { User, Calendar, Mail, TrendingUp, Heart, Award, Settings, Edit3, Camera, MessageCircle } from 'lucide-react';
import { User as UserType, MoodEntry } from '../types';
import { format } from 'date-fns';
import { EmotionalHeatmap } from './EmotionalHeatmap';

interface UserProfileProps {
  user: UserType;
  moodHistory: MoodEntry[];
  currentStreak: number;
}

export const UserProfile: React.FC<UserProfileProps> = ({ user, moodHistory, currentStreak }) => {
  // Add error handling and debugging
  console.log('UserProfile render:', { user, moodHistory, currentStreak });
  
  if (!user) {
    return (
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Profile Not Available</h1>
          <p className="text-gray-600">Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  const memberSince = Math.floor((new Date().getTime() - new Date(user.joinDate).getTime()) / (1000 * 60 * 60 * 24));
  const hasData = moodHistory && moodHistory.length > 0;
  
  const ProfileStat = ({ icon: Icon, label, value, color }: any) => (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center space-x-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-lg font-bold text-gray-900">{value}</div>
          <div className="text-sm text-gray-600">{label}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4 relative">
          <User className="w-10 h-10 text-white" />
          <button className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow">
            <Camera className="w-3 h-3 text-gray-600" />
          </button>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user.name}!</h1>
        <p className="text-lg text-gray-600">
          Your personal wellness journey and emotional insights
        </p>
      </motion.div>

      {/* Profile Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
          <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            <Edit3 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Email</div>
                <div className="font-medium text-gray-900">{user.email}</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Member Since</div>
                <div className="font-medium text-gray-900">{format(new Date(user.joinDate), 'MMMM dd, yyyy')}</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Heart className="w-5 h-5 text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Favorite Emotion</div>
                <div className="font-medium text-gray-900 capitalize">{user.stats?.favoriteEmotion || 'neutral'}</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Settings className="w-5 h-5 text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Theme Preference</div>
                <div className="font-medium text-gray-900 capitalize">{user.preferences?.theme || 'auto'}</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-5 h-5 text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Days Active</div>
                <div className="font-medium text-gray-900">{memberSince} days</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Award className="w-5 h-5 text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Wellness Level</div>
                <div className="font-medium text-gray-900">
                  {user.stats.totalSessions === 0 ? 'Beginner' : 
                   user.stats.totalSessions < 10 ? 'Novice' : 
                   user.stats.totalSessions < 25 ? 'Intermediate' : 'Advanced'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6"
      >
        <ProfileStat
          icon={TrendingUp}
          label="Total Sessions"
          value={user.stats.totalSessions}
          color="from-blue-500 to-indigo-500"
        />
        <ProfileStat
          icon={Heart}
          label="Current Streak"
          value={`${currentStreak} days`}
          color="from-red-500 to-pink-500"
        />
        <ProfileStat
          icon={Award}
          label="Wellness Score"
          value={`${user.stats.improvementScore}%`}
          color="from-green-500 to-teal-500"
        />
        <ProfileStat
          icon={Calendar}
          label="This Month"
          value={`${moodHistory.filter(entry => 
            entry.date.getMonth() === new Date().getMonth()
          ).length} sessions`}
          color="from-purple-500 to-violet-500"
        />
      </motion.div>

      {/* Emotional Heatmap - Pass user's actual data */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <EmotionalHeatmap moodHistory={moodHistory} />
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
      >
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h3>
        
        {hasData ? (
          <div className="space-y-4">
            {moodHistory.slice(0, 5).map((entry, index) => (
              <div key={entry.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 capitalize">
                        {entry.emotionalState.primaryEmotion} Session
                      </div>
                      <div className="text-sm text-gray-600">
                        {format(entry.date, 'MMM dd, yyyy')} • Intensity: {entry.emotionalState.intensity}/10
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {entry.rating}/10
                      </div>
                      <div className="text-xs text-gray-500">Rating</div>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-600">
                    {entry.summary.wellnessAction}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No sessions yet</h4>
            <p className="text-gray-500 mb-6">Start your first emotional check-in to see your activity here!</p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-600 hover:to-purple-700 transition-all duration-200"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Start Your First Session</span>
            </button>
          </div>
        )}
      </motion.div>

      {/* Achievements */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100"
      >
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Achievements & Milestones</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`bg-white rounded-xl p-4 text-center ${user.stats.totalSessions > 0 ? '' : 'opacity-50'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${
              user.stats.totalSessions > 0 ? 'bg-yellow-100' : 'bg-gray-100'
            }`}>
              <Award className={`w-6 h-6 ${user.stats.totalSessions > 0 ? 'text-yellow-600' : 'text-gray-400'}`} />
            </div>
            <div className="font-semibold text-gray-900">First Steps</div>
            <div className="text-sm text-gray-600">
              {user.stats.totalSessions > 0 ? 'Completed your first session ✓' : 'Complete your first session'}
            </div>
          </div>
          
          <div className={`bg-white rounded-xl p-4 text-center ${currentStreak >= 7 ? '' : 'opacity-50'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${
              currentStreak >= 7 ? 'bg-blue-100' : 'bg-gray-100'
            }`}>
              <TrendingUp className={`w-6 h-6 ${currentStreak >= 7 ? 'text-blue-600' : 'text-gray-400'}`} />
            </div>
            <div className="font-semibold text-gray-900">Consistency</div>
            <div className="text-sm text-gray-600">
              {currentStreak >= 7 ? '7-day streak achieved ✓' : `${currentStreak}/7 days streak`}
            </div>
          </div>
          
          <div className={`bg-white rounded-xl p-4 text-center ${user.stats.totalSessions >= 5 ? '' : 'opacity-50'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${
              user.stats.totalSessions >= 5 ? 'bg-green-100' : 'bg-gray-100'
            }`}>
              <Heart className={`w-6 h-6 ${user.stats.totalSessions >= 5 ? 'text-green-600' : 'text-gray-400'}`} />
            </div>
            <div className="font-semibold text-gray-900">Self-Aware</div>
            <div className="text-sm text-gray-600">
              {user.stats.totalSessions >= 5 ? 'Explored 5+ emotions ✓' : `${user.stats.totalSessions}/5 sessions`}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};