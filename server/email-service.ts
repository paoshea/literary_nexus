import nodemailer from 'nodemailer';

interface EmailConfig {
  service: string;
  auth: {
    user: string;
    pass: string;
  };
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

class EmailService {
  private transporter: any;
  
  constructor() {
    this.setupTransporter();
    console.log('Email service initialized with provider:', this.getConfiguredService());
  }

  private setupTransporter() {
    // Check for different email service configurations
    if (process.env.SENDGRID_API_KEY) {
      // SendGrid configuration
      this.transporter = nodemailer.createTransport({
        service: 'SendGrid',
        auth: {
          user: 'apikey',
          pass: process.env.SENDGRID_API_KEY
        }
      });
    } else if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
      // Gmail configuration
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASSWORD // App password, not regular password
        }
      });
    } else if (process.env.OUTLOOK_USER && process.env.OUTLOOK_PASSWORD) {
      // Outlook configuration
      this.transporter = nodemailer.createTransport({
        service: 'outlook',
        auth: {
          user: process.env.OUTLOOK_USER,
          pass: process.env.OUTLOOK_PASSWORD
        }
      });
    } else if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
      // Custom SMTP configuration
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD
        }
      });
    } else {
      // No email service configured
      this.transporter = null;
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    if (!this.transporter) {
      console.warn('No email service configured. Email not sent.');
      return false;
    }

    try {
      const defaultFrom = process.env.FROM_EMAIL || 'noreply@yourplatform.com';
      
      await this.transporter.sendMail({
        from: options.from || defaultFrom,
        to: options.to,
        subject: options.subject,
        html: options.html
      });
      
      console.log(`Email sent successfully to ${options.to}`);
      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }

  async sendPasswordResetEmail(email: string, resetLink: string): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; }
          .content { padding: 20px 0; }
          .button { 
            display: inline-block; 
            background: #007bff; 
            color: white; 
            padding: 12px 24px; 
            text-decoration: none; 
            border-radius: 6px; 
            margin: 20px 0;
          }
          .footer { font-size: 12px; color: #666; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset</h1>
          </div>
          <div class="content">
            <p>Hello,</p>
            <p>We received a request to reset your password for your BookBridge account.</p>
            <p>Click the button below to reset your password:</p>
            <a href="${resetLink}" class="button">Reset Password</a>
            <p>This link will expire in 1 hour for security reasons.</p>
            <p>If you didn't request a password reset, you can safely ignore this email.</p>
          </div>
          <div class="footer">
            <p>If you're having trouble clicking the button, copy and paste this URL into your browser: ${resetLink}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Reset Your BookBridge Password',
      html
    });
  }

  async sendAuthorInvitation(email: string, organizationName: string, inviteLink: string): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; }
          .content { padding: 20px 0; }
          .button { 
            display: inline-block; 
            background: #007bff; 
            color: white; 
            padding: 12px 24px; 
            text-decoration: none; 
            border-radius: 6px; 
            margin: 20px 0;
          }
          .footer { font-size: 12px; color: #666; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Author Invitation</h1>
          </div>
          <div class="content">
            <p>Hello,</p>
            <p>You've been invited to join <strong>${organizationName}</strong> as an author on our publishing platform.</p>
            <p>This invitation gives you access to:</p>
            <ul>
              <li>Advanced writing tools and AI assistance</li>
              <li>Collaborative editing features</li>
              <li>Publishing and distribution support</li>
              <li>Reader engagement analytics</li>
            </ul>
            <p>Click the button below to accept your invitation and get started:</p>
            <a href="${inviteLink}" class="button">Accept Invitation</a>
            <p>If you have any questions, please contact the organization administrator.</p>
          </div>
          <div class="footer">
            <p>This invitation was sent by ${organizationName}. If you didn't expect this email, you can safely ignore it.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: `Invitation to join ${organizationName}`,
      html
    });
  }

  isConfigured(): boolean {
    return this.transporter !== null;
  }

  getConfiguredService(): string {
    if (process.env.SENDGRID_API_KEY) return 'SendGrid';
    if (process.env.GMAIL_USER) return 'Gmail';
    if (process.env.OUTLOOK_USER) return 'Outlook';
    if (process.env.SMTP_HOST) return 'Custom SMTP';
    return 'None';
  }
}

export const emailService = new EmailService();