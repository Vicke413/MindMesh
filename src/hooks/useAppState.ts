import { useState, useEffect } from 'react';
import { AppState, EmotionalState, PersonaResponse, DebateSummary, MoodVisual, User, MoodEntry, DailyInsight } from '../types';
import { AuthService } from '../utils/authService';
import React from 'react';

export const useAppState = () => {
  const [state, setState] = useState<AppState>({
    currentStep: 'auth',
    user: null,
    emotionalState: null,
    personaResponses: [],
    summary: null,
    moodVisual: null,
    isLoading: false,
    moodHistory: [],
    currentStreak: 0,
    insights: []
  });

  const updateStep = (step: AppState['currentStep']) => {
    setState(prev => ({ ...prev, currentStep: step }));
  };

  const setUser = (user: User) => {
    // Try to load mood history for this user
    const moodHistoryRaw = localStorage.getItem(`mindmesh_moodHistory_${user.email}`);
    let moodHistory = [];
    if (moodHistoryRaw) {
      try {
        moodHistory = JSON.parse(moodHistoryRaw).map((entry: any) => ({
          ...entry,
          date: entry.date ? new Date(entry.date) : new Date()
        }));
      } catch {}
    }
    // Save logged-in user to localStorage
    localStorage.setItem('mindmesh_loggedInUser', user.email);
    setState(prev => ({ 
      ...prev, 
      user,
      moodHistory,
      currentStreak: user.stats.streakDays,
      insights: [],
      currentStep: 'check-in'
    }));
  };

  // On app load, check for logged-in user and auto-login if present
  // REMOVED: Auto-login functionality - users must always go through login/signup
  // useEffect(() => {
  //   const email = localStorage.getItem('mindmesh_loggedInUser');
  //   if (email) {
  //     const usersRaw = localStorage.getItem('mindmesh_users');
  //     if (usersRaw) {
  //       try {
  //         const usersObj = JSON.parse(usersRaw);
  //         const user = usersObj[email];
  //         if (user) {
  //           setUser(user);
  //         }
  //       } catch {}
  //     }
  //   }
  // }, []);

  const setEmotionalState = (emotionalState: EmotionalState) => {
    setState(prev => ({ ...prev, emotionalState }));
  };

  const setPersonaResponses = (responses: PersonaResponse[]) => {
    setState(prev => ({ ...prev, personaResponses: responses }));
  };

  const setSummary = (summary: DebateSummary) => {
    setState(prev => ({ ...prev, summary }));
  };

  const setMoodVisual = (moodVisual: MoodVisual) => {
    setState(prev => ({ ...prev, moodVisual }));
  };

  const setLoading = (isLoading: boolean) => {
    setState(prev => ({ ...prev, isLoading }));
  };

  const addMoodEntry = (entry: MoodEntry) => {
    setState(prev => {
      const updatedUser = prev.user ? {
        ...prev.user,
        stats: {
          ...prev.user.stats,
          totalSessions: prev.user.stats.totalSessions + 1,
          streakDays: prev.currentStreak + 1,
          favoriteEmotion: entry.emotionalState.primaryEmotion,
          improvementScore: Math.min(100, prev.user.stats.improvementScore + 2)
        }
      } : prev.user;
      const newMoodHistory = [entry, ...prev.moodHistory];
      // Persist mood history and user stats
      if (updatedUser && updatedUser.email) {
        localStorage.setItem(`mindmesh_moodHistory_${updatedUser.email}`, JSON.stringify(newMoodHistory));
        AuthService.saveUserData(updatedUser.email, updatedUser);
      }
      return {
        ...prev,
        user: updatedUser,
        moodHistory: newMoodHistory,
        currentStreak: prev.currentStreak + 1
      };
    });
  };

  const updateUser = (user: User) => {
    setState(prev => ({ ...prev, user }));
    if (user && user.email) {
      AuthService.saveUserData(user.email, user);
    }
  };

  const resetState = () => {
    setState(prev => ({
      ...prev,
      currentStep: 'check-in',
      emotionalState: null,
      personaResponses: [],
      summary: null,
      moodVisual: null,
      isLoading: false
    }));
  };

  return {
    state,
    updateStep,
    setUser,
    setEmotionalState,
    setPersonaResponses,
    setSummary,
    setMoodVisual,
    setLoading,
    addMoodEntry,
    updateUser,
    resetState
  };
};