// Email Testing Utility
import emailjs from '@emailjs/browser';

export const testEmailService = async () => {
  try {
    console.log('🧪 Testing EmailJS configuration...');
    
    // Test email parameters
    const testParams = {
      to_email: 'test@example.com',
      user_name: 'Test User',
      crisis_level: 'CRITICAL',
      timestamp: new Date().toLocaleString(),
      message: 'This is a test crisis alert',
      location: 'Test Location'
    };

    // Send test email
    const result = await emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_2ylla1m',
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_yfb1edd',
      testParams,
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'HiJ1ilwCD3GE8NDT'
    );

    console.log('✅ Email test successful:', result);
    return { success: true, result };
  } catch (error) {
    console.error('❌ Email test failed:', error);
    return { success: false, error };
  }
};

export const validateEmailConfig = () => {
  const config = {
    serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
    templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY
  };

  console.log('📧 Email Configuration:', config);
  
  const isValid = Object.values(config).every(value => value && value.length > 0);
  console.log(isValid ? '✅ Email config is valid' : '❌ Email config is missing');
  
  return { config, isValid };
};