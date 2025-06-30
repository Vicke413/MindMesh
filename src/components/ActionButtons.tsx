import React from 'react';
import { RotateCcw, ArrowRight, Download, Share2, FileText, Table } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import { exportToJSON, exportToCSV, exportToPDF, shareInsights, generateExportData } from '../utils/exportUtils';
import toast from 'react-hot-toast';

interface ActionButtonsProps {
  onNewSession: () => void;
  onContinue?: () => void;
  currentStep: string;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ 
  onNewSession, 
  onContinue, 
  currentStep 
}) => {
  const { state } = useAppState();

  const handleExport = async (format: 'json' | 'csv' | 'pdf') => {
    if (!state.user) {
      toast.error('Please log in to export your data');
      return;
    }

    try {
      const exportData = generateExportData(state.user, state.moodHistory);
      
      switch (format) {
        case 'json':
          exportToJSON(exportData);
          toast.success('JSON export downloaded! 📄');
          break;
        case 'csv':
          exportToCSV(exportData);
          toast.success('CSV export downloaded! 📊');
          break;
        case 'pdf':
          await exportToPDF(exportData);
          toast.success('PDF report generated! 📋');
          break;
      }
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Export failed. Please try again.');
    }
  };

  const handleShare = async () => {
    if (!state.user) {
      toast.error('Please log in to share your insights');
      return;
    }

    try {
      const exportData = generateExportData(state.user, state.moodHistory);
      await shareInsights(exportData);
    } catch (error) {
      console.error('Share failed:', error);
      toast.error('Share failed. Please try again.');
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      <button
        onClick={onNewSession}
        className="flex items-center justify-center space-x-2 px-6 py-3 bg-white text-gray-700 border border-gray-200 rounded-xl font-medium hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <RotateCcw className="w-5 h-5" />
        <span>New Session</span>
      </button>

      {onContinue && (
        <button
          onClick={onContinue}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <ArrowRight className="w-5 h-5" />
          <span>Continue Journey</span>
        </button>
      )}

      {/* Export Dropdown */}
      <div className="relative group">
        <button className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]">
          <Download className="w-5 h-5" />
          <span>Export Insights</span>
        </button>
        
        {/* Dropdown Menu */}
        <div className="absolute bottom-full left-0 mb-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
          <div className="p-2">
            <button
              onClick={() => handleExport('pdf')}
              className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>PDF Report</span>
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Table className="w-4 h-4" />
              <span>CSV Data</span>
            </button>
            <button
              onClick={() => handleExport('json')}
              className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>JSON Backup</span>
            </button>
            <hr className="my-2 border-gray-100" />
            <button
              onClick={handleShare}
              className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Progress</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};