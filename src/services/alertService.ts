import { EmergencyContact, User, CrisisAlert } from '../types';
import emailjs from '@emailjs/browser';

interface AlertConfig {
  twilio: {
    accountSid: string;
    authToken: string;
    phoneNumber: string;
  };
  emailjs: {
    serviceId: string;
    templateId: string;
    publicKey: string;
  };
}

class AlertService {
  private config: AlertConfig;

  constructor() {
    this.config = {
      twilio: {
        accountSid: import.meta.env.VITE_TWILIO_ACCOUNT_SID || '',
        authToken: import.meta.env.VITE_TWILIO_AUTH_TOKEN || '',
        phoneNumber: import.meta.env.VITE_TWILIO_PHONE_NUMBER || '',
      },
      emailjs: {
        serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
        templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
        publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
      }
    };

    // Initialize EmailJS
    if (this.config.emailjs.publicKey) {
      emailjs.init(this.config.emailjs.publicKey);
    }
  }

  private isTwilioConfigured(): boolean {
    return !!(this.config.twilio.accountSid && this.config.twilio.authToken && this.config.twilio.phoneNumber);
  }

  private isEmailJSConfigured(): boolean {
    return !!(this.config.emailjs.serviceId && this.config.emailjs.templateId && this.config.emailjs.publicKey);
  }

  private formatPhoneNumber(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (!phone.startsWith('+')) {
      return `+1${digits}`;
    }
    return phone;
  }

  private createCrisisMessage(user: User, alert: CrisisAlert): string {
    const timestamp = new Date(alert.timestamp).toLocaleString();
    const severityEmoji = {
      low: '⚠️',
      medium: '🔶',
      high: '🔴',
      critical: '🚨'
    }[alert.severity];

    return `${severityEmoji} MINDEASE CRISIS ALERT ${severityEmoji}

${user.name} may need immediate support.

Time: ${timestamp}
Severity: ${alert.severity.toUpperCase()}
Detected: ${alert.triggers.join(', ')}

Please reach out to them immediately.

Crisis Resources:
• National Suicide Prevention: 988
• Crisis Text Line: Text HOME to 741741
• Emergency Services: 911

This alert was sent by MindEase Mental Health App.`;
  }

  // Twilio SMS Method
  private async sendTwilioSMS(user: User, emergencyContact: EmergencyContact, alert: CrisisAlert): Promise<boolean> {
    if (!this.isTwilioConfigured()) {
      console.log('❌ Twilio not configured');
      return false;
    }

    try {
      const message = this.createCrisisMessage(user, alert);
      const credentials = btoa(`${this.config.twilio.accountSid}:${this.config.twilio.authToken}`);
      
      const fromNumber = this.formatPhoneNumber(this.config.twilio.phoneNumber);
      const toNumber = this.formatPhoneNumber(emergencyContact.phone);

      console.log(`📱 Sending Twilio SMS from ${fromNumber} to ${toNumber}`);

      const body = new URLSearchParams({
        From: fromNumber,
        To: toNumber,
        Body: message,
      });

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${this.config.twilio.accountSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${credentials}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Twilio API Error:', errorData);
        throw new Error(`Twilio Error: ${errorData.message || response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Twilio SMS sent successfully! SID:', result.sid);
      return true;

    } catch (error) {
      console.error('❌ Twilio SMS failed:', error);
      return false;
    }
  }

  // EmailJS Email Method
  private async sendEmailJSAlert(user: User, emergencyContact: EmergencyContact, alert: CrisisAlert): Promise<boolean> {
    if (!this.isEmailJSConfigured() || !emergencyContact.email) {
      console.log('❌ EmailJS not configured or no email provided');
      return false;
    }

    try {
      const timestamp = new Date(alert.timestamp).toLocaleString();
      
      console.log(`📧 Sending EmailJS alert to ${emergencyContact.email}`);

      const templateParams = {
        to_name: emergencyContact.name,
        to_email: emergencyContact.email,
        user_name: user.name,
        severity: alert.severity.toUpperCase(),
        timestamp: timestamp,
        triggers: alert.triggers.join(', '),
        message: alert.message,
        relationship: emergencyContact.relationship,
      };

      const result = await emailjs.send(
        this.config.emailjs.serviceId,
        this.config.emailjs.templateId,
        templateParams
      );

      console.log('✅ EmailJS alert sent successfully!', result);
      return true;

    } catch (error) {
      console.error('❌ EmailJS failed:', error);
      return false;
    }
  }

  // Backup Browser Notification
  private async sendBrowserNotification(user: User, emergencyContact: EmergencyContact, alert: CrisisAlert): Promise<boolean> {
    try {
      if (!('Notification' in window)) {
        console.log('❌ Browser notifications not supported');
        return false;
      }

      let permission = Notification.permission;
      if (permission === 'default') {
        permission = await Notification.requestPermission();
      }

      if (permission === 'granted') {
        new Notification('🚨 MindEase Crisis Alert', {
          body: `${user.name} may need immediate support. Please contact them at your earliest convenience.`,
          icon: '/favicon.ico',
          tag: 'crisis-alert',
          requireInteraction: true,
        });
        console.log('✅ Browser notification sent');
        return true;
      }

      return false;
    } catch (error) {
      console.error('❌ Browser notification failed:', error);
      return false;
    }
  }

  // Main Crisis Alert Method - Tries Multiple Methods
  async sendCrisisAlert(user: User, emergencyContact: EmergencyContact, alert: CrisisAlert): Promise<{ success: boolean; methods: string[] }> {
    const successfulMethods: string[] = [];
    let overallSuccess = false;

    console.log('🚨 CRISIS ALERT TRIGGERED - Attempting multiple notification methods...');

    // Method 1: Twilio SMS (Primary)
    try {
      const twilioSuccess = await this.sendTwilioSMS(user, emergencyContact, alert);
      if (twilioSuccess) {
        successfulMethods.push('SMS (Twilio)');
        overallSuccess = true;
      }
    } catch (error) {
      console.error('Twilio method failed:', error);
    }

    // Method 2: EmailJS Email (Secondary)
    try {
      const emailSuccess = await this.sendEmailJSAlert(user, emergencyContact, alert);
      if (emailSuccess) {
        successfulMethods.push('Email (EmailJS)');
        overallSuccess = true;
      }
    } catch (error) {
      console.error('EmailJS method failed:', error);
    }

    // Method 3: Browser Notification (Backup)
    try {
      const notificationSuccess = await this.sendBrowserNotification(user, emergencyContact, alert);
      if (notificationSuccess) {
        successfulMethods.push('Browser Notification');
        overallSuccess = true;
      }
    } catch (error) {
      console.error('Browser notification failed:', error);
    }

    // Method 4: Console Alert (Always works for testing)
    console.log(`
🚨🚨🚨 CRISIS ALERT 🚨🚨🚨
User: ${user.name}
Contact: ${emergencyContact.name} (${emergencyContact.phone})
Time: ${new Date(alert.timestamp).toLocaleString()}
Severity: ${alert.severity.toUpperCase()}
Triggers: ${alert.triggers.join(', ')}
Message: "${alert.message}"
🚨🚨🚨 CRISIS ALERT 🚨🚨🚨
    `);
    successfulMethods.push('Console Log');

    if (overallSuccess) {
      console.log(`✅ Crisis alert sent successfully via: ${successfulMethods.join(', ')}`);
    } else {
      console.log(`⚠️ Crisis alert partially sent via: ${successfulMethods.join(', ')}`);
    }

    return { success: overallSuccess, methods: successfulMethods };
  }

  // Test Methods
  async sendTestSMS(phoneNumber: string): Promise<boolean> {
    if (!this.isTwilioConfigured()) {
      console.error('❌ Twilio not configured for test SMS');
      return false;
    }

    try {
      const credentials = btoa(`${this.config.twilio.accountSid}:${this.config.twilio.authToken}`);
      const fromNumber = this.formatPhoneNumber(this.config.twilio.phoneNumber);
      const toNumber = this.formatPhoneNumber(phoneNumber);

      const body = new URLSearchParams({
        From: fromNumber,
        To: toNumber,
        Body: '🧠 MindEase Test SMS\n\nYour Twilio integration is working correctly! Crisis detection is now active.',
      });

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${this.config.twilio.accountSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${credentials}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Twilio Error: ${errorData.message}`);
      }

      console.log('✅ Test SMS sent successfully!');
      return true;
    } catch (error) {
      console.error('❌ Test SMS failed:', error);
      return false;
    }
  }

  async sendTestEmail(email: string, name: string): Promise<boolean> {
    if (!this.isEmailJSConfigured()) {
      console.error('❌ EmailJS not configured for test email');
      return false;
    }

    try {
      const templateParams = {
        to_name: name,
        to_email: email,
        user_name: 'Test User',
        severity: 'TEST',
        timestamp: new Date().toLocaleString(),
        triggers: 'Test Alert',
        message: 'This is a test message to verify EmailJS integration.',
        relationship: 'Test Contact',
      };

      await emailjs.send(
        this.config.emailjs.serviceId,
        this.config.emailjs.templateId,
        templateParams
      );

      console.log('✅ Test email sent successfully!');
      return true;
    } catch (error) {
      console.error('❌ Test email failed:', error);
      return false;
    }
  }

  getConfigStatus(): { 
    twilio: { configured: boolean; missing: string[] };
    emailjs: { configured: boolean; missing: string[] };
  } {
    const twilioMissing: string[] = [];
    const emailjsMissing: string[] = [];
    
    if (!this.config.twilio.accountSid) twilioMissing.push('VITE_TWILIO_ACCOUNT_SID');
    if (!this.config.twilio.authToken) twilioMissing.push('VITE_TWILIO_AUTH_TOKEN');
    if (!this.config.twilio.phoneNumber) twilioMissing.push('VITE_TWILIO_PHONE_NUMBER');

    if (!this.config.emailjs.serviceId) emailjsMissing.push('VITE_EMAILJS_SERVICE_ID');
    if (!this.config.emailjs.templateId) emailjsMissing.push('VITE_EMAILJS_TEMPLATE_ID');
    if (!this.config.emailjs.publicKey) emailjsMissing.push('VITE_EMAILJS_PUBLIC_KEY');

    return {
      twilio: {
        configured: this.isTwilioConfigured(),
        missing: twilioMissing
      },
      emailjs: {
        configured: this.isEmailJSConfigured(),
        missing: emailjsMissing
      }
    };
  }
}

export const alertService = new AlertService();