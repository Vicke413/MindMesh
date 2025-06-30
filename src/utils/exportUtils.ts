import { User, MoodEntry, EmotionalState, DebateSummary } from '../types';
import { format } from 'date-fns';

export interface ExportData {
  user: User;
  moodHistory: MoodEntry[];
  exportDate: Date;
  summary: {
    totalSessions: number;
    averageMood: number;
    topEmotions: string[];
    streakDays: number;
  };
}

export const generateExportData = (user: User, moodHistory: MoodEntry[]): ExportData => {
  const totalSessions = moodHistory.length;
  const averageMood = moodHistory.length > 0 
    ? moodHistory.reduce((sum, entry) => sum + entry.rating, 0) / moodHistory.length 
    : 0;
  
  // Get top emotions
  const emotionCounts: Record<string, number> = {};
  moodHistory.forEach(entry => {
    const emotion = entry.emotionalState.primaryEmotion;
    emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
  });
  
  const topEmotions = Object.entries(emotionCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([emotion]) => emotion);

  return {
    user,
    moodHistory,
    exportDate: new Date(),
    summary: {
      totalSessions,
      averageMood,
      topEmotions,
      streakDays: user.stats.streakDays
    }
  };
};

export const exportToJSON = (data: ExportData): void => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `mindmesh-insights-${format(new Date(), 'yyyy-MM-dd')}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};

export const exportToCSV = (data: ExportData): void => {
  const headers = [
    'Date',
    'Primary Emotion',
    'Intensity',
    'Tone',
    'Core Issue',
    'Rating',
    'Main Conflict',
    'Wellness Action',
    'Tags'
  ];
  
  const rows = data.moodHistory.map(entry => [
    format(entry.date, 'yyyy-MM-dd'),
    entry.emotionalState.primaryEmotion,
    entry.emotionalState.intensity.toString(),
    entry.emotionalState.tone,
    entry.emotionalState.coreIssue,
    entry.rating.toString(),
    entry.summary.mainConflict,
    entry.summary.wellnessAction,
    entry.tags.join('; ')
  ]);
  
  const csvContent = [headers, ...rows]
    .map(row => row.map(field => `"${field}"`).join(','))
    .join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `mindmesh-data-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};

export const exportToPDF = async (data: ExportData): Promise<void> => {
  // Create a comprehensive HTML report
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>MindMesh Wellness Report</title>
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          max-width: 800px; 
          margin: 0 auto; 
          padding: 20px; 
        }
        .header { 
          text-align: center; 
          border-bottom: 3px solid #6366F1; 
          padding-bottom: 20px; 
          margin-bottom: 30px; 
        }
        .header h1 { 
          color: #6366F1; 
          margin: 0; 
          font-size: 2.5em; 
        }
        .header p { 
          color: #666; 
          margin: 10px 0 0 0; 
          font-size: 1.1em; 
        }
        .summary { 
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
          color: white; 
          padding: 25px; 
          border-radius: 15px; 
          margin-bottom: 30px; 
        }
        .summary h2 { 
          margin-top: 0; 
          font-size: 1.8em; 
        }
        .stats-grid { 
          display: grid; 
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
          gap: 20px; 
          margin: 20px 0; 
        }
        .stat-card { 
          background: rgba(255,255,255,0.1); 
          padding: 15px; 
          border-radius: 10px; 
          text-align: center; 
        }
        .stat-value { 
          font-size: 2em; 
          font-weight: bold; 
          margin-bottom: 5px; 
        }
        .section { 
          margin-bottom: 40px; 
        }
        .section h2 { 
          color: #6366F1; 
          border-bottom: 2px solid #E5E7EB; 
          padding-bottom: 10px; 
          font-size: 1.6em; 
        }
        .emotion-list { 
          display: flex; 
          flex-wrap: wrap; 
          gap: 10px; 
          margin: 15px 0; 
        }
        .emotion-tag { 
          background: #F3F4F6; 
          padding: 8px 15px; 
          border-radius: 20px; 
          font-size: 0.9em; 
          color: #374151; 
          border: 1px solid #D1D5DB; 
        }
        .recent-sessions { 
          background: #F9FAFB; 
          padding: 20px; 
          border-radius: 10px; 
          border-left: 4px solid #6366F1; 
        }
        .session-item { 
          margin-bottom: 15px; 
          padding-bottom: 15px; 
          border-bottom: 1px solid #E5E7EB; 
        }
        .session-item:last-child { 
          border-bottom: none; 
          margin-bottom: 0; 
        }
        .session-date { 
          font-weight: bold; 
          color: #6366F1; 
        }
        .session-emotion { 
          color: #059669; 
          font-weight: 500; 
        }
        .footer { 
          text-align: center; 
          margin-top: 50px; 
          padding-top: 20px; 
          border-top: 1px solid #E5E7EB; 
          color: #6B7280; 
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🧠 MindMesh Wellness Report</h1>
        <p>Personal Mental Health Journey for ${data.user.name}</p>
        <p>Generated on ${format(data.exportDate, 'MMMM dd, yyyy')}</p>
      </div>

      <div class="summary">
        <h2>📊 Journey Summary</h2>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">${data.summary.totalSessions}</div>
            <div>Total Sessions</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${data.summary.averageMood.toFixed(1)}/10</div>
            <div>Average Rating</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${data.summary.streakDays}</div>
            <div>Current Streak</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${data.user.stats.improvementScore}%</div>
            <div>Wellness Score</div>
          </div>
        </div>
      </div>

      <div class="section">
        <h2>🎭 Top Emotions</h2>
        <p>Your most frequent emotional states during this journey:</p>
        <div class="emotion-list">
          ${data.summary.topEmotions.map(emotion => 
            `<span class="emotion-tag">${emotion.charAt(0).toUpperCase() + emotion.slice(1)}</span>`
          ).join('')}
        </div>
      </div>

      <div class="section">
        <h2>📝 Recent Sessions</h2>
        <div class="recent-sessions">
          ${data.moodHistory.slice(0, 10).map(entry => `
            <div class="session-item">
              <div class="session-date">${format(entry.date, 'MMMM dd, yyyy')}</div>
              <div><strong>Emotion:</strong> <span class="session-emotion">${entry.emotionalState.primaryEmotion}</span> (Intensity: ${entry.emotionalState.intensity}/10)</div>
              <div><strong>Core Issue:</strong> ${entry.emotionalState.coreIssue}</div>
              <div><strong>Wellness Action:</strong> ${entry.summary.wellnessAction}</div>
              <div><strong>Session Rating:</strong> ${entry.rating}/10</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="section">
        <h2>🌱 Growth Insights</h2>
        <p><strong>Member Since:</strong> ${format(data.user.joinDate, 'MMMM dd, yyyy')}</p>
        <p><strong>Favorite Emotion:</strong> ${data.user.stats.favoriteEmotion.charAt(0).toUpperCase() + data.user.stats.favoriteEmotion.slice(1)}</p>
        <p><strong>Total Days Active:</strong> ${Math.floor((new Date().getTime() - data.user.joinDate.getTime()) / (1000 * 60 * 60 * 24))} days</p>
        
        <h3>🎯 Key Achievements</h3>
        <ul>
          <li>Completed ${data.summary.totalSessions} emotional check-ins</li>
          <li>Maintained a ${data.summary.streakDays}-day consistency streak</li>
          <li>Achieved ${data.user.stats.improvementScore}% wellness improvement score</li>
          <li>Explored ${data.summary.topEmotions.length} primary emotional states</li>
        </ul>
      </div>

      <div class="footer">
        <p>🧠✨ Generated by MindMesh - Your AI-Powered Mental Wellness Companion</p>
        <p>Continue your journey at mindmesh.ai</p>
      </div>
    </body>
    </html>
  `;

  // Create a new window and print
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for content to load, then print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    };
  }
};

export const shareInsights = async (data: ExportData): Promise<void> => {
  const shareText = `🧠 My MindMesh Wellness Journey:
  
📊 ${data.summary.totalSessions} sessions completed
🎯 ${data.summary.averageMood.toFixed(1)}/10 average mood
🔥 ${data.summary.streakDays}-day streak
💪 ${data.user.stats.improvementScore}% wellness improvement

Top emotions: ${data.summary.topEmotions.slice(0, 3).join(', ')}

#MentalWellness #SelfCare #MindMesh`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: 'My MindMesh Wellness Journey',
        text: shareText,
        url: 'https://mindmesh.ai'
      });
    } catch (error) {
      console.log('Share cancelled or failed');
    }
  } else {
    // Fallback: copy to clipboard
    try {
      await navigator.clipboard.writeText(shareText);
      alert('Insights copied to clipboard! 📋');
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  }
};