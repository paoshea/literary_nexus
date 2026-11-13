import { writeNotification } from "./notification-writer";
import { db } from "./db";
import { 
  users, 
  bookClubs, 
  bookClubMemberships, 
  bookClubActivities,
  notifications,
  type User 
} from "../shared/schema";
import { eq, and } from "drizzle-orm";

export class FoundingBookClubService {
  private static readonly FOUNDING_CLUB_NAME = "Family Book of Quotes";
  private static readonly FOUNDING_CLUB_DESCRIPTION = "A special club for our Founding Members to share wisdom, create quotes, and reflect on the literary treasures within our quote repository. This is your home for meaningful conversations and inspirational exchanges.";

  /**
   * Initialize the Family Book of Quotes club for Founding Members
   */
  async initializeFoundingClub(): Promise<void> {
    try {
      // Check if the founding club already exists
      const existingClub = await db.select()
        .from(bookClubs)
        .where(eq(bookClubs.name, FoundingBookClubService.FOUNDING_CLUB_NAME))
        .limit(1);

      let clubId: number;

      if (existingClub.length === 0) {
        // Create the founding club
        const [newClub] = await db.insert(bookClubs).values({
          name: FoundingBookClubService.FOUNDING_CLUB_NAME,
          description: FoundingBookClubService.FOUNDING_CLUB_DESCRIPTION,
          privacy: 'private',
          category: 'special',
          maxMembers: 1000, // High limit for all founding members
          creatorId: 'system', // System-created club
          status: 'active',
          guidelines: `Welcome to the Family Book of Quotes! 

This exclusive club is for our valued Founding Members. Here you can:

✨ Create and share your own inspirational quotes
📚 Reflect on quotes from our growing repository  
💭 Engage in meaningful discussions about wisdom and literature
🌟 Connect with fellow book lovers and founding community members

Guidelines:
- Share quotes that inspire, educate, or provoke thoughtful discussion
- Be respectful and constructive in all interactions
- Feel free to discuss the stories behind your favorite quotes
- Help build our collective library of wisdom

Remember: Every quote shared here becomes part of our literary family's legacy!`,
          readingSchedule: {
            type: 'ongoing',
            description: 'Continuous quote sharing and reflection',
            flexible: true
          }
        }).returning();

        clubId = newClub.id;
        
        // Log club creation
        await db.insert(bookClubActivities).values({
          clubId: newClub.id,
          userId: 'system',
          activityType: 'create_club',
          activityData: { 
            clubName: FoundingBookClubService.FOUNDING_CLUB_NAME,
            special: true,
            founding: true
          }
        });

        console.log(`✅ Created Family Book of Quotes club (ID: ${clubId})`);
      } else {
        clubId = existingClub[0].id;
        console.log(`ℹ️ Family Book of Quotes club already exists (ID: ${clubId})`);
      }

      // Add all Founding Members to the club
      await this.addFoundingMembersToClub(clubId);

    } catch (error) {
      console.error('❌ Error initializing Founding Book Club:', error);
      throw error;
    }
  }

  /**
   * Add all Founding Members to the Family Book of Quotes club
   */
  private async addFoundingMembersToClub(clubId: number): Promise<void> {
    try {
      // Get all founding members (users with isFoundingReader = true)
      const foundingMembers = await db.select()
        .from(users)
        .where(eq(users.isFoundingReader, true));

      console.log(`📋 Found ${foundingMembers.length} Founding Members to add to the club`);

      for (const member of foundingMembers) {
        try {
          // Check if already a member
          const existingMembership = await db.select()
            .from(bookClubMemberships)
            .where(and(
              eq(bookClubMemberships.clubId, clubId),
              eq(bookClubMemberships.userId, member.id)
            ))
            .limit(1);

          if (existingMembership.length === 0) {
            // Add as member
            await db.insert(bookClubMemberships).values({
              clubId,
              userId: member.id,
              role: 'member',
              isActive: true
            });

            // Log membership activity
            await db.insert(bookClubActivities).values({
              clubId,
              userId: member.id,
              activityType: 'auto_join',
              activityData: { 
                reason: 'founding_member_privilege',
                automatic: true
              }
            });

            // Send welcome notification
            await this.sendWelcomeNotification(member, clubId);

            console.log(`✅ Added ${member.firstName} ${member.lastName} to Family Book of Quotes`);
          } else {
            console.log(`ℹ️ ${member.firstName} ${member.lastName} already a member`);
          }
        } catch (memberError) {
          console.error(`❌ Error adding member ${member.id}:`, memberError);
          // Continue with other members
        }
      }

      console.log(`🎉 Successfully processed all Founding Members for the Family Book of Quotes club`);
    } catch (error) {
      console.error('❌ Error adding founding members to club:', error);
      throw error;
    }
  }

  /**
   * Send welcome notification to new Family Book of Quotes members
   */
  private async sendWelcomeNotification(user: User, clubId: number): Promise<void> {
    try {
      const notificationData = {
        userId: user.id,
        type: 'book_club_welcome',
        title: 'Welcome to the Family Book of Quotes!',
        message: `Dear ${user.firstName},

Welcome to our exclusive Family Book of Quotes club! As a valued Founding Member, you now have access to this special community space.

🌟 What you can do:
• Create and share your own inspirational quotes
• Reflect on quotes from our growing repository
• Connect with fellow Founding Members
• Participate in meaningful literary discussions

Your voice and wisdom help build our collective library of inspiration. We encourage you to start by exploring existing quotes and sharing your own thoughts.

Happy quoting!
The BookBridge Team`,
        data: JSON.stringify({
          clubId,
          clubName: FoundingBookClubService.FOUNDING_CLUB_NAME,
          membershipType: 'founding_privilege',
          action: 'visit_club',
          actionUrl: '/book-clubs'
        }),
        priority: 'high',
        category: 'community'
      };

      await writeNotification(db, notificationData);
      
      console.log(`📧 Sent welcome notification to ${user.firstName} ${user.lastName}`);
    } catch (error) {
      console.error(`❌ Error sending notification to ${user.id}:`, error);
      // Don't throw - notification failure shouldn't block membership
    }
  }

  /**
   * Get the Family Book of Quotes club information
   */
  async getFoundingClub(): Promise<any> {
    try {
      const [club] = await db.select()
        .from(bookClubs)
        .where(eq(bookClubs.name, FoundingBookClubService.FOUNDING_CLUB_NAME))
        .limit(1);

      return club;
    } catch (error) {
      console.error('❌ Error getting founding club:', error);
      return null;
    }
  }

  /**
   * Check if a user is a member of the Family Book of Quotes club
   */
  async isFoundingClubMember(userId: string): Promise<boolean> {
    try {
      const club = await this.getFoundingClub();
      if (!club) return false;

      const membership = await db.select()
        .from(bookClubMemberships)
        .where(and(
          eq(bookClubMemberships.clubId, club.id),
          eq(bookClubMemberships.userId, userId)
        ))
        .limit(1);

      return membership.length > 0;
    } catch (error) {
      console.error('❌ Error checking founding club membership:', error);
      return false;
    }
  }
}

export const foundingBookClubService = new FoundingBookClubService();