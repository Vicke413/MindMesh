import { EmergencyContact, CrisisAlert, User } from '../types';
import { CrisisLevel } from './crisisDetection';
import toast from 'react-hot-toast';

// Emergency notification service
export class EmergencyNotificationService {
  private static instance: EmergencyNotificationService;

  static getInstance(): EmergencyNotificationService {
    if (!EmergencyNotificationService.instance) {
      EmergencyNotificationService.instance = new EmergencyNotificationService();
    }
    return EmergencyNotificationService.instance;
  }

  async notifyEmergencyContacts(
    user: User,
    message: string,
    crisisLevel: CrisisLevel,
    location?: { latitude: number; longitude: number }
  ): Promise<CrisisAlert> {
    const personalSpace = user.personalSpace;
    
    if (!personalSpace || !personalSpace.crisisPreferences.autoNotifyContacts) {
      throw new Error('Auto-notification not enabled');
    }

    const emergencyContacts = personalSpace.emergencyContacts;
    if (emergencyContacts.length === 0) {
      throw new Error('No emergency contacts configured');
    }

    // Create crisis alert
    const crisisAlert: CrisisAlert = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      timestamp: new Date(),
      message,
      crisisLevel: crisisLevel.level as 'severe' | 'critical',
      location: location && personalSpace.crisisPreferences.shareLocation ? {
        latitude: location.latitude,
        longitude: location.longitude,
        address: await this.reverseGeocode(location.latitude, location.longitude)
      } : undefined,
      contactsNotified: [],
      status: 'active',
      responseActions: []
    };

    // Notify contacts based on their preferences
    const notificationPromises = emergencyContacts.map(async (contact) => {
      try {
        await this.sendNotificationToContact(contact, user, crisisAlert);
        crisisAlert.contactsNotified.push(contact.id);
        return { success: true, contactId: contact.id };
      } catch (error) {
        console.error(`Failed to notify ${contact.name}:`, error);
        return { success: false, contactId: contact.id, error };
      }
    });

    const results = await Promise.allSettled(notificationPromises);
    
    // Log results
    const successCount = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
    const failureCount = results.length - successCount;

    if (successCount > 0) {
      toast.success(`Emergency contacts notified (${successCount}/${results.length})`);
    }
    
    if (failureCount > 0) {
      toast.error(`Failed to notify ${failureCount} contacts`);
    }

    return crisisAlert;
  }

  private async sendNotificationToContact(
    contact: EmergencyContact,
    user: User,
    crisisAlert: CrisisAlert
  ): Promise<void> {
    const notificationContent = this.generateNotificationContent(user, crisisAlert);

    // Send notifications based on contact preferences
    const promises: Promise<void>[] = [];

    if (contact.notificationPreferences.sms && contact.phone) {
      promises.push(this.sendSMS(contact.phone, notificationContent.sms));
    }

    if (contact.notificationPreferences.email && contact.email) {
      promises.push(this.sendEmail(contact.email, notificationContent.email));
    }

    if (contact.notificationPreferences.call && contact.phone) {
      // For demo purposes, we'll just log the call attempt
      promises.push(this.initiateCall(contact.phone, notificationContent.call));
    }

    if (promises.length === 0) {
      throw new Error('No notification methods enabled for contact');
    }

    await Promise.all(promises);
  }

  private generateNotificationContent(user: User, crisisAlert: CrisisAlert) {
    const timestamp = crisisAlert.timestamp.toLocaleString();
    const locationText = crisisAlert.location 
      ? `\nLocation: ${crisisAlert.location.address || `${crisisAlert.location.latitude}, ${crisisAlert.location.longitude}`}`
      : '';

    return {
      sms: `🚨 MINDMESH CRISIS ALERT 🚨\n\n${user.name} may need immediate support.\n\nLevel: ${crisisAlert.crisisLevel.toUpperCase()}\nTime: ${timestamp}${locationText}\n\nPlease reach out to them immediately.\n\nIf this is a medical emergency, call 911.`,
      
      email: {
        subject: `🚨 Crisis Alert: ${user.name} needs support`,
        body: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #dc2626; color: white; padding: 20px; text-align: center;">
              <h1 style="margin: 0;">🚨 MindMesh Crisis Alert</h1>
            </div>
            
            <div style="padding: 20px; background: #f9fafb;">
              <h2 style="color: #dc2626;">${user.name} may need immediate support</h2>
              
              <div style="background: white; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <p><strong>Crisis Level:</strong> ${crisisAlert.crisisLevel.toUpperCase()}</p>
                <p><strong>Time:</strong> ${timestamp}</p>
                ${crisisAlert.location ? `<p><strong>Location:</strong> ${crisisAlert.location.address || `${crisisAlert.location.latitude}, ${crisisAlert.location.longitude}`}</p>` : ''}
                <p><strong>Message:</strong> ${crisisAlert.message}</p>
              </div>
              
              <div style="background: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <h3 style="color: #dc2626; margin-top: 0;">Immediate Actions Needed:</h3>
                <ul style="color: #7f1d1d;">
                  <li>Reach out to ${user.name} immediately</li>
                  <li>Check on their safety and well-being</li>
                  <li>Stay with them or ensure they're not alone</li>
                  <li>If this is a medical emergency, call 911</li>
                  <li>Consider contacting other emergency contacts</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 20px 0;">
                <p style="color: #6b7280; font-size: 14px;">
                  This alert was generated by MindMesh AI based on concerning messages from ${user.name}.
                  Please take this seriously and respond promptly.
                </p>
              </div>
            </div>
          </div>
        `
      },
      
      call: `This is an automated crisis alert from MindMesh. ${user.name} may need immediate support. The crisis level is ${crisisAlert.crisisLevel}. Please reach out to them immediately. If this is a medical emergency, call 911.`
    };
  }

  private async sendSMS(phone: string, message: string): Promise<void> {
    // In a real implementation, this would integrate with SMS services like Twilio
    console.log('📱 SMS Alert Sent:', { phone, message });
    
    // For demo purposes, we'll simulate the API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // You would integrate with services like:
    // - Twilio: https://www.twilio.com/docs/sms
    // - AWS SNS: https://aws.amazon.com/sns/
    // - Firebase Cloud Messaging
    
    toast.success(`SMS sent to ${phone.slice(-4)}`);
  }

  private async sendEmail(email: string, content: { subject: string; body: string }): Promise<void> {
    try {
      // In a real implementation, this would integrate with email services
      console.log('📧 Email Alert Sent:', { email, subject: content.subject });
      
      // For demo purposes, we'll simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // You would integrate with services like:
      // - SendGrid: https://sendgrid.com/
      // - AWS SES: https://aws.amazon.com/ses/
      // - Mailgun: https://www.mailgun.com/
      // - EmailJS: https://www.emailjs.com/
      
      toast.success(`Emergency email sent to ${email}: ${content.subject}`);
      console.log(`Emergency email sent to ${email}: ${content.subject}`);
    } catch (error) {
      let errorMsg = '';
      if (error instanceof Error) {
        errorMsg = error.message;
      } else {
        errorMsg = String(error);
      }
      toast.error(`Failed to send emergency email to ${email}: ${errorMsg}`);
      console.error('Email send error:', error);
      throw error;
    }
  }

  private async initiateCall(phone: string, message: string): Promise<void> {
    // In a real implementation, this would integrate with voice services
    console.log('📞 Call Initiated:', { phone, message });
    
    // For demo purposes, we'll simulate the API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // You would integrate with services like:
    // - Twilio Voice: https://www.twilio.com/voice
    // - AWS Connect: https://aws.amazon.com/connect/
    // - Vonage Voice API: https://www.vonage.com/communications-apis/voice/
    
    toast.success(`Call initiated to ${phone.slice(-4)}`);
  }

  private async reverseGeocode(latitude: number, longitude: number): Promise<string> {
    try {
      // In a real implementation, you'd use a geocoding service
      // For demo purposes, return a placeholder
      return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      
      // You would integrate with services like:
      // - Google Maps Geocoding API
      // - MapBox Geocoding API
      // - OpenStreetMap Nominatim
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
      return `${latitude}, ${longitude}`;
    }
  }

  async getCurrentLocation(): Promise<{ latitude: number; longitude: number } | null> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  }
}

// Export singleton instance
export const emergencyNotificationService = EmergencyNotificationService.getInstance();

// Helper function for easy access
export const notifyEmergencyContacts = async (
  user: User,
  message: string,
  crisisLevel: CrisisLevel
): Promise<CrisisAlert | null> => {
  try {
    const location = await emergencyNotificationService.getCurrentLocation();
    return await emergencyNotificationService.notifyEmergencyContacts(
      user,
      message,
      crisisLevel,
      location || undefined
    );
  } catch (error) {
    console.error('Emergency notification failed:', error);
    toast.error('Failed to send emergency notifications');
    return null;
  }
};