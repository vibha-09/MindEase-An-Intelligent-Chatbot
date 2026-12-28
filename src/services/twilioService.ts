class Fast2SMSService {
  private apiKey = import.meta.env.VITE_FAST2SMS_API_KEY || '';

  private formatPhone(phone: string): string {
    // Removes non-digit characters to ensure clean Indian number
    return phone.replace(/\D/g, '');
  }

  private createCrisisMessage(user: any, alert: any): string {
    const timestamp = new Date(alert.timestamp).toLocaleString();

    const severityMap: Record<string, string> = {
      low: '⚠️',
      medium: '🔶',
      high: '🔴',
      critical: '🚨'
    };

    const severityEmoji = severityMap[alert.severity] || '❗';

    return `${severityEmoji} MINDEASE CRISIS ALERT ${severityEmoji}

${user.name} may need immediate support.

Time: ${timestamp}
Severity: ${alert.severity.toUpperCase()}
Triggers: ${alert.triggers.join(', ')}

Please reach out to them immediately.

Resources:
• National Suicide Prevention: 988
• Crisis Text Line: Text HOME to 741741
• Emergency: 911`;
  }

  async sendCrisisAlert(user: any, contact: any, alert: any): Promise<boolean> {
    if (!this.apiKey) {
      console.error('Fast2SMS API key not set.');
      return false;
    }

    const message = this.createCrisisMessage(user, alert);
    const formattedPhone = this.formatPhone(contact.phone);

    try {
      const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          'authorization': this.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          route: "q", // "q" means quick transactional SMS
          message,
          language: "english",
          numbers: formattedPhone
        })
      });

      const result = await response.json();

      if (result.return !== true) {
        console.error('❌ Fast2SMS Error:', result.message);
        return false;
      }

      console.log('✅ Crisis alert sent! Details:', result);
      return true;

    } catch (error) {
      console.error('❌ Exception in sending Fast2SMS alert:', error);
      return false;
    }
  }

  async sendTestSMS(phone: string): Promise<boolean> {
    if (!this.apiKey) {
      console.error('Fast2SMS API key not set.');
      return false;
    }

    const formattedPhone = this.formatPhone(phone);

    try {
      const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          'authorization': this.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          route: "q",
          message: "🧠 MindEase Test Alert: Your SMS setup is working correctly!",
          language: "english",
          numbers: formattedPhone
        })
      });

      const result = await response.json();

      if (result.return !== true) {
        console.error('❌ Fast2SMS Test Error:', result.message);
        return false;
      }

      console.log('✅ Test SMS sent successfully!', result);
      return true;

    } catch (error) {
      console.error('❌ Exception in sending test SMS:', error);
      return false;
    }
  }
}

export const fast2smsService = new Fast2SMSService();
