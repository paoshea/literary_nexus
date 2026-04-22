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
  text?: string;
  from?: string;
  attachments?: Array<{
    filename: string;
    content: string; // Base64 encoded content
    contentType?: string;
  }>;
}

class EmailService {
  private transporter: any;
  
  constructor() {
    this.setupTransporter();
    console.log('Email service initialized with provider:', this.getConfiguredService());
  }

  private setupTransporter() {
    // Gmail configuration (primary email service)
    if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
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
      
      const mailOptions: any = {
        from: options.from || defaultFrom,
        to: options.to,
        subject: options.subject,
        html: options.html
      };

      if (options.text) {
        mailOptions.text = options.text;
      }

      if (options.attachments) {
        mailOptions.attachments = options.attachments.map(attachment => ({
          filename: attachment.filename,
          content: attachment.content,
          encoding: 'base64',
          contentType: attachment.contentType
        }));
      }

      await this.transporter.sendMail(mailOptions);
      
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

  async sendReferralInvitation(
    toEmail: string,
    inviterName: string,
    referralLink: string,
    personalMessage?: string
  ): Promise<boolean> {
    const safeMessage = personalMessage ? personalMessage.replace(/[<>]/g, '') : '';
    const html = `
      <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
        <div style="max-width:600px;margin:0 auto;padding:20px;">
          <div style="background:#1a2332;color:#fff;padding:24px;border-radius:8px;text-align:center;">
            <h1 style="margin:0;font-family:Georgia,serif;">You're invited to BookBridge</h1>
          </div>
          <div style="padding:24px 0;">
            <p>Hi there,</p>
            <p><strong>${inviterName}</strong> thought you'd love BookBridge — an AI-enhanced literary platform for readers, authors, and publishers.</p>
            ${safeMessage ? `<blockquote style="border-left:4px solid #D4A574;padding:12px 16px;background:#FBF7F0;color:#444;font-style:italic;">${safeMessage}</blockquote>` : ''}
            <p>As a member you'll get:</p>
            <ul>
              <li>AI writing assistance & a personal CV studio</li>
              <li>Reading challenges, book clubs and live author Q&amp;As</li>
              <li>A daily AI credit allowance — completely free</li>
            </ul>
            <p style="text-align:center;margin:32px 0;">
              <a href="${referralLink}" style="display:inline-block;background:#D4A574;color:#1a2332;padding:14px 32px;text-decoration:none;border-radius:6px;font-weight:bold;">Join BookBridge</a>
            </p>
            <p style="font-size:13px;color:#666;">Or paste this link into your browser:<br>${referralLink}</p>
          </div>
        </div>
      </body></html>`;
    return this.sendEmail({ to: toEmail, subject: `${inviterName} invited you to BookBridge`, html });
  }

  async sendReferralConversionNotice(
    founderEmail: string,
    founderName: string,
    newUserDescriptor: string,
    pointsEarned: number,
    totalPoints: number
  ): Promise<boolean> {
    const html = `
      <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
        <div style="max-width:600px;margin:0 auto;padding:20px;">
          <div style="background:#10b981;color:#fff;padding:24px;border-radius:8px;text-align:center;">
            <h1 style="margin:0;">🎉 Your referral converted!</h1>
          </div>
          <div style="padding:24px 0;">
            <p>Hi ${founderName},</p>
            <p>Great news — <strong>${newUserDescriptor}</strong> just signed up using your referral link!</p>
            <div style="background:#F0FDF4;border:1px solid #86EFAC;border-radius:8px;padding:20px;text-align:center;margin:24px 0;">
              <div style="font-size:14px;color:#065F46;">You earned</div>
              <div style="font-size:36px;font-weight:bold;color:#10b981;margin:8px 0;">+${pointsEarned} points</div>
              <div style="font-size:13px;color:#065F46;">Lifetime total: <strong>${totalPoints.toLocaleString()}</strong></div>
            </div>
            <p>Keep sharing — every signup unlocks rewards on the founders leaderboard.</p>
          </div>
        </div>
      </body></html>`;
    return this.sendEmail({ to: founderEmail, subject: `Your BookBridge referral just converted (+${pointsEarned} pts)`, html });
  }

  async sendAchievementUnlocked(
    toEmail: string,
    userName: string,
    achievementName: string,
    achievementDescription: string
  ): Promise<boolean> {
    const html = `
      <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
        <div style="max-width:600px;margin:0 auto;padding:20px;">
          <div style="background:linear-gradient(135deg,#D4A574,#B8860B);color:#fff;padding:32px;border-radius:8px;text-align:center;">
            <div style="font-size:48px;">🏆</div>
            <h1 style="margin:8px 0 0;font-family:Georgia,serif;">Achievement Unlocked</h1>
          </div>
          <div style="padding:24px 0;text-align:center;">
            <p style="font-size:14px;color:#888;text-transform:uppercase;letter-spacing:2px;margin:0;">${userName}, you earned</p>
            <h2 style="font-family:Georgia,serif;color:#1a2332;margin:8px 0;">${achievementName}</h2>
            <p style="color:#666;font-size:15px;">${achievementDescription}</p>
            <p style="margin-top:32px;"><a href="${process.env.APP_URL || ''}/achievements" style="background:#1a2332;color:#fff;padding:12px 28px;text-decoration:none;border-radius:6px;">View All Achievements</a></p>
          </div>
        </div>
      </body></html>`;
    return this.sendEmail({ to: toEmail, subject: `🏆 Achievement unlocked: ${achievementName}`, html });
  }

  async sendPartnerPublishFailure(
    toEmail: string,
    args: {
      bookTitle: string;
      partnerLabel: string;
      reason: string;
      authFailure?: boolean;
      actionUrl?: string;
    }
  ): Promise<boolean> {
    const safeReason = (args.reason || 'Unknown error').replace(/[<>]/g, '');
    const safeTitle = (args.bookTitle || 'your book').replace(/[<>]/g, '');
    const safePartner = (args.partnerLabel || 'the distribution partner').replace(/[<>]/g, '');
    const action = args.actionUrl || `${process.env.APP_URL || ''}/self-publishing-marketplace`;
    const credLine = args.authFailure
      ? `<p style="background:#FEF3C7;border-left:4px solid #F59E0B;padding:10px 14px;color:#7C2D12;">Your saved ${safePartner} credentials look invalid — reconnect the partner before retrying.</p>`
      : '';
    const html = `
      <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
        <div style="max-width:600px;margin:0 auto;padding:20px;">
          <div style="background:#B91C1C;color:#fff;padding:24px;border-radius:8px;text-align:center;">
            <h1 style="margin:0;">Re-publish failed</h1>
          </div>
          <div style="padding:24px 0;">
            <p>Hi,</p>
            <p>We tried to re-publish <strong>${safeTitle}</strong> to <strong>${safePartner}</strong>, but the partner returned an error:</p>
            <blockquote style="border-left:4px solid #B91C1C;padding:12px 16px;background:#FEF2F2;color:#7F1D1D;">${safeReason}</blockquote>
            ${credLine}
            <p style="margin-top:24px;text-align:center;">
              <a href="${action}" style="display:inline-block;background:#1a2332;color:#fff;padding:12px 28px;text-decoration:none;border-radius:6px;">Open the External Listings panel</a>
            </p>
            <p style="font-size:13px;color:#666;">No action is required if you've already retried successfully — this notice covers the most recent failure only.</p>
          </div>
        </div>
      </body></html>`;
    return this.sendEmail({
      to: toEmail,
      subject: `Re-publish to ${safePartner} failed for "${safeTitle}"`,
      html,
    });
  }

  async sendPartnerPublishDigest(
    toEmail: string,
    items: Array<{
      bookTitle: string;
      partnerLabel: string;
      outcome: 'success' | 'failure' | 'queued' | string;
      message: string;
      listingUrl?: string | null;
      externalId?: string | null;
      authFailure?: boolean | null;
    }>
  ): Promise<boolean> {
    if (items.length === 0) return false;
    const success = items.filter(i => i.outcome === 'success').length;
    const failure = items.filter(i => i.outcome === 'failure').length;
    const queued  = items.filter(i => i.outcome === 'queued').length;
    const escape = (s: string) => String(s ?? '').replace(/[<>]/g, '');
    const rows = items.map(i => {
      const dot =
        i.outcome === 'success' ? '#10b981' :
        i.outcome === 'failure' ? '#B91C1C' : '#F59E0B';
      const link = i.listingUrl
        ? `<a href="${escape(i.listingUrl)}" style="color:#1a2332;">view listing</a>`
        : '';
      const ext = i.externalId ? ` (${escape(i.externalId)})` : '';
      return `<tr>
        <td style="padding:8px 12px;border-bottom:1px solid #eee;">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${dot};margin-right:6px;"></span>
          <strong>${escape(i.bookTitle)}</strong> &mdash; ${escape(i.partnerLabel)} ${ext}
          <div style="color:#555;font-size:13px;">${escape(i.message)} ${link}</div>
        </td>
      </tr>`;
    }).join('');
    const action = `${process.env.APP_URL || ''}/self-publishing-marketplace`;
    const html = `
      <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;line-height:1.5;color:#333;">
        <div style="max-width:640px;margin:0 auto;padding:20px;">
          <div style="background:#1a2332;color:#fff;padding:20px;border-radius:8px;text-align:center;">
            <h1 style="margin:0;">Daily re-publish digest</h1>
            <div style="font-size:13px;opacity:.85;margin-top:6px;">
              ${success} succeeded &middot; ${failure} failed &middot; ${queued} queued
            </div>
          </div>
          <div style="padding:16px 0;">
            <table style="width:100%;border-collapse:collapse;">${rows}</table>
            <p style="margin-top:16px;text-align:center;">
              <a href="${action}" style="display:inline-block;background:#1a2332;color:#fff;padding:10px 22px;text-decoration:none;border-radius:6px;">Open the External Listings panel</a>
            </p>
            <p style="font-size:12px;color:#666;">You're receiving this because partner publish notifications are batched into a daily digest. Adjust this in your notification settings.</p>
          </div>
        </div>
      </body></html>`;
    return this.sendEmail({
      to: toEmail,
      subject: `Re-publish digest: ${success} ok, ${failure} failed${queued ? `, ${queued} queued` : ''}`,
      html,
    });
  }

  async sendStreakMilestone(
    toEmail: string,
    userName: string,
    streakDays: number,
    milestoneLabel: string
  ): Promise<boolean> {
    const html = `
      <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
        <div style="max-width:600px;margin:0 auto;padding:20px;">
          <div style="background:#EF4444;color:#fff;padding:32px;border-radius:8px;text-align:center;">
            <div style="font-size:56px;">🔥</div>
            <h1 style="margin:8px 0 0;">${streakDays}-Day Streak!</h1>
          </div>
          <div style="padding:24px 0;text-align:center;">
            <p>Hi ${userName},</p>
            <p style="font-size:18px;">You've hit the <strong>${milestoneLabel}</strong> milestone — that's ${streakDays} days in a row.</p>
            <p style="color:#666;">Keep the streak alive and unlock bigger rewards.</p>
            <p style="margin-top:24px;"><a href="${process.env.APP_URL || ''}/dashboard" style="background:#EF4444;color:#fff;padding:12px 28px;text-decoration:none;border-radius:6px;">Open BookBridge</a></p>
          </div>
        </div>
      </body></html>`;
    return this.sendEmail({ to: toEmail, subject: `🔥 ${streakDays}-day streak — ${milestoneLabel}!`, html });
  }

  async sendFamilyQuoteExport(
    recipient: string,
    subject: string,
    exportData: {
      filename: string;
      content: string; // Base64 encoded file content
      format: 'pdf' | 'excel' | 'csv';
      totalQuotes: number;
    }
  ): Promise<boolean> {
    
    // Get MIME type based on format
    const mimeTypes = {
      pdf: 'application/pdf',
      excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      csv: 'text/csv'
    };

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">BookBridge Family Quote Export</h2>
        
        <p>Hello!</p>
        
        <p>Your Family Book of Quotes export is ready! This export contains <strong>${exportData.totalQuotes} quotes</strong> from your family's collection.</p>
        
        <p>The export is attached as a ${exportData.format.toUpperCase()} file for easy viewing and sharing.</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #374151;">Export Details:</h3>
          <ul style="color: #6b7280;">
            <li><strong>Format:</strong> ${exportData.format.toUpperCase()}</li>
            <li><strong>Total Quotes:</strong> ${exportData.totalQuotes}</li>
            <li><strong>Generated:</strong> ${new Date().toLocaleDateString()}</li>
          </ul>
        </div>
        
        <p>Thank you for using BookBridge to preserve and share your family's favorite quotes!</p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
          Best regards,<br>
          The BookBridge Team
        </p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="color: #9ca3af; font-size: 12px;">
          This email was sent from your BookBridge Repository. If you have any questions, please contact our support team.
        </p>
      </div>
    `;

    const textContent = `
BookBridge Family Quote Export

Hello!

Your Family Book of Quotes export is ready! This export contains ${exportData.totalQuotes} quotes from your family's collection.

The export is attached as a ${exportData.format.toUpperCase()} file for easy viewing and sharing.

Export Details:
- Format: ${exportData.format.toUpperCase()}
- Total Quotes: ${exportData.totalQuotes}
- Generated: ${new Date().toLocaleDateString()}

Thank you for using BookBridge to preserve and share your family's favorite quotes!

Best regards,
The BookBridge Team

---
This email was sent from your BookBridge Repository. If you have any questions, please contact our support team.
    `;

    return this.sendEmail({
      to: recipient,
      subject: subject,
      html: htmlContent,
      text: textContent,
      attachments: [
        {
          filename: exportData.filename,
          content: exportData.content,
          contentType: mimeTypes[exportData.format]
        }
      ]
    });
  }

  getConfiguredService(): string {
    if (process.env.GMAIL_USER) return 'Gmail';
    if (process.env.OUTLOOK_USER) return 'Outlook';
    if (process.env.SMTP_HOST) return 'Custom SMTP';
    return 'None';
  }
}

export const emailService = new EmailService();