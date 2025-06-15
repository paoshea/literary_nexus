import { storage } from './storage';
import { InsertNotification } from '@shared/schema';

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
      console.log(`📧 Platform owner notified of platform event: ${event.type}`);
    } catch (error) {
      console.error('Error sending platform event notification:', error);
    }
  }
}

export const notificationService = new NotificationService();