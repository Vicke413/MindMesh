import React, { useState } from 'react';
import { Mail, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { testEmailService, validateEmailConfig } from '../utils/emailTest';
import toast from 'react-hot-toast';

export const EmailTestPanel: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const handleTestEmail = async () => {
    setIsLoading(true);
    setTestResult(null);

    try {
      // First validate configuration
      const configCheck = validateEmailConfig();
      if (!configCheck.isValid) {
        toast.error('Email configuration is incomplete');
        setTestResult({ success: false, error: 'Configuration missing' });
        return;
      }

      // Run email test
      const result = await testEmailService();
      setTestResult(result);

      if (result.success) {
        toast.success('Test email sent successfully! 📧');
      } else {
        toast.error('Email test failed. Check console for details.');
      }
    } catch (error) {
      console.error('Email test error:', error);
      setTestResult({ success: false, error });
      toast.error('Email test failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center space-x-3 mb-4">
        <Mail className="w-6 h-6 text-blue-500" />
        <h3 className="text-lg font-semibold text-gray-900">Email System Test</h3>
      </div>

      <div className="space-y-4">
        <p className="text-gray-600">
          Test the emergency email notification system to ensure it's working properly.
        </p>

        <button
          onClick={handleTestEmail}
          disabled={isLoading}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
        >
          <Mail className="w-4 h-4" />
          <span>{isLoading ? 'Testing...' : 'Send Test Email'}</span>
        </button>

        {testResult && (
          <div className={`p-4 rounded-lg border ${
            testResult.success 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center space-x-2">
              {testResult.success ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
              <span className={`font-medium ${
                testResult.success ? 'text-green-800' : 'text-red-800'
              }`}>
                {testResult.success ? 'Email Test Successful' : 'Email Test Failed'}
              </span>
            </div>
            
            {testResult.error && (
              <div className="mt-2 text-sm text-red-700">
                Error: {testResult.error.toString()}
              </div>
            )}
            
            {testResult.result && (
              <div className="mt-2 text-sm text-green-700">
                Status: {testResult.result.status} - {testResult.result.text}
              </div>
            )}
          </div>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div className="text-sm text-yellow-800">
              <p className="font-medium">Testing Notes:</p>
              <ul className="mt-1 list-disc list-inside space-y-1">
                <li>Check your email inbox for the test message</li>
                <li>Verify the email template formatting</li>
                <li>Check spam/junk folder if not received</li>
                <li>Monitor browser console for detailed logs</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};