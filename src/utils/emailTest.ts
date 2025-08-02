// Email Testing Utility
import emailjs from '@emailjs/browser';

export const testEmailService = async () => {
  try {
    console.log('🧪 Testing EmailJS configuration...');
    
    // Check if environment variables are set
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
    
    if (!serviceId || !templateId || !publicKey) {
      throw new Error('EmailJS environment variables are not configured. Please set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY in your .env file.');
    }

    const templateParams = {
      to_email: 'test@example.com',
      message: 'This is a test email from MindMesh',
      user_name: 'Test User'
    };

    const result = await emailjs.send(
      serviceId,
      templateId,
      templateParams,
      publicKey
    );

    console.log('✅ EmailJS test successful:', result);
    return {
      success: true,
      message: 'EmailJS configuration is working correctly!',
      serviceId,
      templateId,
      publicKey: publicKey.substring(0, 8) + '...' // Only show first 8 chars for security
    };
  } catch (error) {
    console.error('❌ EmailJS test failed:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
      serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
      templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    };
  }
};

export const validateEmailConfig = () => {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  
  const missing = [];
  if (!serviceId) missing.push('VITE_EMAILJS_SERVICE_ID');
  if (!templateId) missing.push('VITE_EMAILJS_TEMPLATE_ID');
  if (!publicKey) missing.push('VITE_EMAILJS_PUBLIC_KEY');
  
  return {
    isValid: missing.length === 0,
    missing,
    config: {
      serviceId,
      templateId,
      publicKey: publicKey ? publicKey.substring(0, 8) + '...' : undefined
    }
  };
};