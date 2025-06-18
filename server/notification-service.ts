import { storage } from './storage';
import { InsertNotification } from '@shared/schema';
import { emailService } from './email-service';

export class NotificationService {
  private static readonly PLATFORM_OWNER_EMAIL = 'philip.a.oshea@gmail.com';

  /**
   * Get Platform Owner user ID
   */
  private async getPlatformOwnerId(): Promise<string | null> {
    try {
      const platformOwner = await storage.getUserByEmail(NotificationService.PLATFORM_OWNER_EMAIL);
      return platformOwner?.id || null;
    } catch (error) {
      console.error('Error fetching platform owner:', error);
      return null;
    }
  }

  /**
   * Send email notification if user has email notifications enabled
   */
  private async sendEmailNotification(userId: string, title: string, content: string, actionUrl?: string): Promise<void> {
    try {
      const user = await storage.getUser(userId);
      if (!user?.email) {
        console.warn('User email not found, skipping email notification');
        return;
      }

      // Check if user has email notifications enabled (default to true for Platform Owner)
      const emailNotificationsEnabled = user.id === await this.getPlatformOwnerId() 
        ? (user.emailNotifications !== false) // Default true for Platform Owner
        : (user.emailNotifications === true);

      if (!emailNotificationsEnabled) {
        console.log('Email notifications disabled for user, skipping email');
        return;
      }

      // Create detailed notification context based on type
      const isNewUser = title.includes('New User') || title.includes('New Founding Member');
      const isFamilyBook = title.includes('Family Book');
      const isPlatformEvent = title.includes('System') || title.includes('Platform') || title.includes('Maintenance');
      
      let notificationDetails = '';
      
      if (isNewUser) {
        notificationDetails = `
          <div style="background: #f0f9ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h4 style="color: #0369a1; margin: 0 0 10px 0;">Notification Details:</h4>
            <ul style="color: #0369a1; margin: 0; padding-left: 20px;">
              <li><strong>Event:</strong> New user registration</li>
              <li><strong>Trigger:</strong> User completed signup process</li>
              <li><strong>Impact:</strong> Platform community growth</li>
              <li><strong>Action Required:</strong> None - automatic welcome email sent</li>
            </ul>
          </div>
        `;
      } else if (isFamilyBook) {
        notificationDetails = `
          <div style="background: #f0fdf4; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h4 style="color: #16a34a; margin: 0 0 10px 0;">Notification Details:</h4>
            <ul style="color: #16a34a; margin: 0; padding-left: 20px;">
              <li><strong>Event:</strong> Family Book contribution</li>
              <li><strong>Trigger:</strong> Founding member added new quote</li>
              <li><strong>Impact:</strong> Collaborative content enrichment</li>
              <li><strong>Action Required:</strong> Review contribution if desired</li>
            </ul>
          </div>
        `;
      } else if (isPlatformEvent) {
        notificationDetails = `
          <div style="background: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h4 style="color: #d97706; margin: 0 0 10px 0;">Notification Details:</h4>
            <ul style="color: #d97706; margin: 0; padding-left: 20px;">
              <li><strong>Event:</strong> Platform system activity</li>
              <li><strong>Trigger:</strong> Automated system process</li>
              <li><strong>Impact:</strong> Platform functionality or performance</li>
              <li><strong>Action Required:</strong> Review system status if needed</li>
            </ul>
          </div>
        `;
      }
      
      // Add timestamp and platform status
      notificationDetails += `
        <div style="background: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0; border: 1px solid #e2e8f0;">
          <h4 style="color: #64748b; margin: 0 0 10px 0;">Additional Information:</h4>
          <ul style="color: #64748b; margin: 0; padding-left: 20px; font-size: 14px;">
            <li><strong>Timestamp:</strong> ${new Date().toLocaleString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric', 
              hour: '2-digit', 
              minute: '2-digit',
              timeZoneName: 'short'
            })}</li>
            <li><strong>Platform Status:</strong> Operational</li>
            <li><strong>Notification ID:</strong> ${Date.now()}</li>
            ${actionUrl ? `<li><strong>Direct Link:</strong> <a href="${actionUrl}" style="color: #1e40af;">${actionUrl}</a></li>` : ''}
          </ul>
        </div>
      `;
      
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1e40af; color: white; padding: 20px; text-align: center;">
            <h1 style="margin: 0;">BookBridge Platform</h1>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">Platform Owner Notification</p>
          </div>
          <div style="padding: 30px; background: #f8fafc;">
            <h2 style="color: #1e293b; margin-top: 0;">${title}</h2>
            <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #1e40af;">
              <p style="color: #475569; line-height: 1.6; margin: 0;">${content}</p>
            </div>
            ${notificationDetails}
            ${actionUrl ? `
              <div style="text-align: center; margin: 30px 0;">
                <a href="${actionUrl}" style="background: #1e40af; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 500;">View in Platform</a>
              </div>
            ` : ''}
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
            <p style="color: #64748b; font-size: 14px; margin: 0;">
              You received this notification because you have email notifications enabled in your BookBridge settings.
              <br>
              <a href="/account/settings" style="color: #1e40af;">Manage notification preferences</a>
            </p>
          </div>
        </div>
      `;

      await emailService.sendEmail({
        to: user.email,
        subject: `BookBridge: ${title}`,
        html: emailHtml
      });

      console.log(`Email notification sent to ${user.email}: ${title}`);
    } catch (error) {
      console.error('Failed to send email notification:', error);
    }
  }

  /**
   * Build detailed notification context based on content and metadata
   */
  private buildNotificationDetails(title: string, content: string, actionUrl?: string): string {
    // Extract notification type from title
    const isNewUser = title.includes('New User') || title.includes('New Founding Member');
    const isFamilyBook = title.includes('Family Book');
    const isPlatformEvent = title.includes('System') || title.includes('Platform') || title.includes('Maintenance');
    
    let details = '';
    
    if (isNewUser) {
      details = `
        <div style="background: #f0f9ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h4 style="color: #0369a1; margin: 0 0 10px 0;">Notification Details:</h4>
          <ul style="color: #0369a1; margin: 0; padding-left: 20px;">
            <li><strong>Event:</strong> New user registration</li>
            <li><strong>Trigger:</strong> User completed signup process</li>
            <li><strong>Impact:</strong> Platform community growth</li>
            <li><strong>Action Required:</strong> None - automatic welcome email sent</li>
          </ul>
        </div>
      `;
    } else if (isFamilyBook) {
      details = `
        <div style="background: #f0fdf4; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h4 style="color: #16a34a; margin: 0 0 10px 0;">Notification Details:</h4>
          <ul style="color: #16a34a; margin: 0; padding-left: 20px;">
            <li><strong>Event:</strong> Family Book contribution</li>
            <li><strong>Trigger:</strong> Founding member added new quote</li>
            <li><strong>Impact:</strong> Collaborative content enrichment</li>
            <li><strong>Action Required:</strong> Review contribution if desired</li>
          </ul>
        </div>
      `;
    } else if (isPlatformEvent) {
      details = `
        <div style="background: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <h4 style="color: #d97706; margin: 0 0 10px 0;">Notification Details:</h4>
          <ul style="color: #d97706; margin: 0; padding-left: 20px;">
            <li><strong>Event:</strong> Platform system activity</li>
            <li><strong>Trigger:</strong> Automated system process</li>
            <li><strong>Impact:</strong> Platform functionality or performance</li>
            <li><strong>Action Required:</strong> Review system status if needed</li>
          </ul>
        </div>
      `;
    }
    
    // Add timestamp and platform status
    details += `
      <div style="background: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0; border: 1px solid #e2e8f0;">
        <h4 style="color: #64748b; margin: 0 0 10px 0;">Additional Information:</h4>
        <ul style="color: #64748b; margin: 0; padding-left: 20px; font-size: 14px;">
          <li><strong>Timestamp:</strong> ${new Date().toLocaleString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit',
            timeZoneName: 'short'
          })}</li>
          <li><strong>Platform Status:</strong> Operational</li>
          <li><strong>Notification ID:</strong> ${Date.now()}</li>
          ${actionUrl ? `<li><strong>Direct Link:</strong> <a href="${actionUrl}" style="color: #1e40af;">${actionUrl}</a></li>` : ''}
        </ul>
      </div>
    `;
    
    return details;
  }

  /**
   * Send notification to Platform Owner about new user signup
   */
  async notifyNewUserSignup(newUser: { 
    id: string; 
    email: string; 
    firstName?: string; 
    lastName?: string;
    isFoundingAuthor?: boolean;
    foundingMemberNumber?: number;
  }): Promise<void> {
    try {
      const platformOwnerId = await this.getPlatformOwnerId();
      if (!platformOwnerId) {
        console.warn('Platform owner not found, skipping new user notification');
        return;
      }

      const displayName = newUser.firstName && newUser.lastName 
        ? `${newUser.firstName} ${newUser.lastName}`
        : newUser.email;

      const isFoundingMember = newUser.isFoundingAuthor && newUser.foundingMemberNumber;
      
      const title = isFoundingMember 
        ? `🌟 New Founding Member Joined!`
        : `👋 New User Signup`;

      const content = isFoundingMember
        ? `${displayName} just joined as Founding Author #${newUser.foundingMemberNumber}! Welcome to the founding member community.`
        : `${displayName} (${newUser.email}) has successfully signed up for BookBridge. Platform now has a new community member!`;

      const notification: InsertNotification = {
        userId: platformOwnerId,
        type: 'new_user_signup',
        title,
        content,
        actionUrl: '/platform-owner-analytics',
        metadata: {
          newUserId: newUser.id,
          userEmail: newUser.email,
          userName: displayName,
          isFoundingMember: !!isFoundingMember,
          foundingMemberNumber: newUser.foundingMemberNumber
        }
      };

      await storage.createNotification(notification);
      
      // Send email notification if enabled
      await this.sendEmailNotification(platformOwnerId, title, content, '/platform-owner-analytics');
      
      console.log(`📧 Platform owner notified of new user signup: ${newUser.email}`);
    } catch (error) {
      console.error('Error sending new user signup notification:', error);
    }
  }

  /**
   * Send notification to Platform Owner about Family Book contribution
   */
  async notifyFamilyBookContribution(contribution: {
    userId: string;
    userName: string;
    quoteText: string;
    author?: string;
    bookId: number;
    bookTitle: string;
  }): Promise<void> {
    try {
      const platformOwnerId = await this.getPlatformOwnerId();
      if (!platformOwnerId) {
        console.warn('Platform owner not found, skipping Family Book notification');
        return;
      }

      // Don't notify if the platform owner is the one making the contribution
      if (contribution.userId === platformOwnerId) {
        return;
      }

      const truncatedQuote = contribution.quoteText.length > 100 
        ? `${contribution.quoteText.substring(0, 100)}...`
        : contribution.quoteText;

      const title = `📚 New Family Book Quote`;
      const content = `${contribution.userName} added a new quote to the ${contribution.bookTitle}: "${truncatedQuote}" ${contribution.author ? `by ${contribution.author}` : ''}`;

      const notification: InsertNotification = {
        userId: platformOwnerId,
        type: 'family_book_contribution',
        title,
        content,
        actionUrl: `/community`,
        metadata: {
          contributorId: contribution.userId,
          contributorName: contribution.userName,
          bookId: contribution.bookId,
          bookTitle: contribution.bookTitle,
          quoteText: contribution.quoteText,
          quoteAuthor: contribution.author
        }
      };

      await storage.createNotification(notification);
      
      // Send email notification if enabled
      await this.sendEmailNotification(platformOwnerId, title, content, '/community');
      
      console.log(`📧 Platform owner notified of Family Book contribution by: ${contribution.userName}`);
    } catch (error) {
      console.error('Error sending Family Book contribution notification:', error);
    }
  }

  /**
   * Send notification to Platform Owner about significant platform events
   */
  async notifyPlatformEvent(event: {
    type: 'milestone_reached' | 'system_alert' | 'feature_request';
    title: string;
    content: string;
    actionUrl?: string;
    metadata?: any;
  }): Promise<void> {
    try {
      const platformOwnerId = await this.getPlatformOwnerId();
      if (!platformOwnerId) {
        console.warn('Platform owner not found, skipping platform event notification');
        return;
      }

      const notification: InsertNotification = {
        userId: platformOwnerId,
        type: 'author_activity', // Using existing type for platform events
        title: event.title,
        content: event.content,
        actionUrl: event.actionUrl || '/platform-owner-analytics',
        metadata: {
          eventType: event.type,
          ...event.metadata
        }
      };

      await storage.createNotification(notification);
      
      // Send email notification if enabled
      await this.sendEmailNotification(platformOwnerId, event.title, event.content, event.actionUrl);
      
      console.log(`📧 Platform owner notified of platform event: ${event.type}`);
    } catch (error) {
      console.error('Error sending platform event notification:', error);
    }
  }
}

export const notificationService = new NotificationService();