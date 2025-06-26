import nodemailer from "nodemailer";
import { db } from "./db";
import { users } from "../shared/schema";
import { eq, and, inArray } from "drizzle-orm";

export interface BroadcastRequest {
  subject: string;
  content: string;
  recipientType: "all" | "tier" | "founding_members" | "platform_owners" | "custom";
  tierFilter?: string;
  customEmails?: string;
  includeUnsubscribed: boolean;
  sendTestFirst: boolean;
}

export interface UserStats {
  totalUsers: number;
  byTier: Record<string, number>;
  foundingMembers: number;
  platformOwners: number;
}

export class EmailBroadcastService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Configure Gmail SMTP
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || process.env.GMAIL_USER,
        pass: process.env.EMAIL_PASS || process.env.GMAIL_PASS
      }
    });
  }

  async getUserStats(): Promise<UserStats> {
    const allUsers = await db.select({
      subscriptionTier: users.subscriptionTier,
      isFoundingAuthor: users.isFoundingAuthor,
      platformRole: users.platformRole
    }).from(users);

    const stats: UserStats = {
      totalUsers: allUsers.length,
      byTier: {},
      foundingMembers: 0,
      platformOwners: 0
    };

    allUsers.forEach((user: any) => {
      // Count by tier
      const tier = user.subscriptionTier || 'free';
      stats.byTier[tier] = (stats.byTier[tier] || 0) + 1;

      // Count founding members
      if (user.isFoundingAuthor) {
        stats.foundingMembers++;
      }

      // Count platform owners
      if (user.platformRole === 'platform_owner') {
        stats.platformOwners++;
      }
    });

    return stats;
  }

  async getRecipients(request: BroadcastRequest): Promise<{ email: string; firstName?: string; lastName?: string }[]> {
    let whereConditions: any[] = [];

    switch (request.recipientType) {
      case "all":
        // No additional filters for all users
        break;
      
      case "tier":
        if (request.tierFilter) {
          whereConditions.push(eq(users.subscriptionTier, request.tierFilter));
        }
        break;
      
      case "founding_members":
        whereConditions.push(eq(users.isFoundingAuthor, true));
        break;
      
      case "platform_owners":
        whereConditions.push(eq(users.platformRole, 'platform_owner'));
        break;
      
      case "custom":
        if (request.customEmails) {
          const emailList = request.customEmails
            .split('\n')
            .map(email => email.trim())
            .filter(email => email.length > 0);
          whereConditions.push(inArray(users.email, emailList));
        }
        break;
    }

    // Exclude unsubscribed users unless specifically requested
    if (!request.includeUnsubscribed) {
      // Add email notification preference check if implemented
      // whereConditions.push(eq(users.emailNotifications, true));
    }

    const recipients = await db.select({
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName
    }).from(users)
    .where(whereConditions.length > 0 ? and(...whereConditions) : undefined);

    return recipients;
  }

  async sendTestEmail(request: BroadcastRequest, testEmail: string): Promise<void> {
    const htmlContent = this.generateEmailHTML(request.subject, request.content, "Test User");

    const mailOptions = {
      from: process.env.EMAIL_USER || process.env.GMAIL_USER,
      to: testEmail,
      subject: `[TEST] ${request.subject}`,
      html: htmlContent,
      text: request.content
    };

    await this.transporter.sendMail(mailOptions);
  }

  async sendBroadcast(request: BroadcastRequest): Promise<{ recipientCount: number; successCount: number; failureCount: number }> {
    const recipients = await this.getRecipients(request);
    let successCount = 0;
    let failureCount = 0;

    for (const recipient of recipients) {
      try {
        const personalizedContent = this.generateEmailHTML(
          request.subject, 
          request.content, 
          recipient.firstName || "BookBridge User"
        );

        const mailOptions = {
          from: process.env.EMAIL_USER || process.env.GMAIL_USER,
          to: recipient.email,
          subject: request.subject,
          html: personalizedContent,
          text: request.content
        };

        await this.transporter.sendMail(mailOptions);
        successCount++;

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Failed to send email to ${recipient.email}:`, error);
        failureCount++;
      }
    }

    // Log broadcast activity
    await this.logBroadcastActivity(request, recipients.length, successCount, failureCount);

    return {
      recipientCount: recipients.length,
      successCount,
      failureCount
    };
  }

  private generateEmailHTML(subject: string, content: string, recipientName: string): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${subject}</title>
    <style>
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            max-width: 600px; 
            margin: 0 auto; 
            padding: 20px; 
        }
        .header { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            padding: 30px 20px; 
            text-align: center; 
            border-radius: 10px 10px 0 0; 
        }
        .logo { 
            font-size: 28px; 
            font-weight: bold; 
            margin-bottom: 10px; 
        }
        .content { 
            background: white; 
            padding: 30px; 
            border-radius: 0 0 10px 10px; 
            box-shadow: 0 4px 6px rgba(0,0,0,0.1); 
        }
        .greeting { 
            font-size: 18px; 
            margin-bottom: 20px; 
            color: #667eea; 
        }
        .message { 
            white-space: pre-line; 
            margin: 20px 0; 
            line-height: 1.8; 
        }
        .footer { 
            margin-top: 30px; 
            padding-top: 20px; 
            border-top: 1px solid #eee; 
            color: #666; 
            font-size: 14px; 
            text-align: center; 
        }
        .cta-button { 
            display: inline-block; 
            background: #667eea; 
            color: white; 
            padding: 12px 24px; 
            text-decoration: none; 
            border-radius: 6px; 
            margin: 20px 0; 
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">📚 BookBridge</div>
        <div>Platform Update from the Team</div>
    </div>
    
    <div class="content">
        <div class="greeting">Hello ${recipientName}!</div>
        
        <div class="message">${content}</div>
        
        <div style="text-align: center;">
            <a href="${process.env.FRONTEND_URL || 'https://bookbridge.replit.app'}" class="cta-button">
                Visit BookBridge Platform
            </a>
        </div>
    </div>
    
    <div class="footer">
        <p>This email was sent from the BookBridge Platform.</p>
        <p>© 2025 BookBridge. All rights reserved.</p>
    </div>
</body>
</html>`;
  }

  private async logBroadcastActivity(
    request: BroadcastRequest, 
    recipientCount: number, 
    successCount: number, 
    failureCount: number
  ): Promise<void> {
    // Log to database or file for audit trail
    console.log(`Email Broadcast Log:`, {
      timestamp: new Date().toISOString(),
      subject: request.subject,
      recipientType: request.recipientType,
      recipientCount,
      successCount,
      failureCount,
      tierFilter: request.tierFilter
    });
  }
}

export const emailBroadcastService = new EmailBroadcastService();