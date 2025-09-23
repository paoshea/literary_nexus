import { db } from "./db";
import { bookClubs, bookClubMemberships, bookClubDiscussions, bookClubReplies, bookClubEvents, bookClubEventAttendees, bookClubActivities } from "../shared/schema";
import { eq, and, or, desc, asc, count, sql, ilike } from "drizzle-orm";

// Type for the custom club search results
type ClubSearchResult = {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  privacy: string;
  maxMembers: number | null;
  creatorId: string;
  currentBookId: number | null;
  readingSchedule: any;
  guidelines: string | null;
  status: string;
  createdAt: Date;
  memberCount: number;
  activityScore: number;
  isUserMember: boolean;
  userRole: string;
  lastActivityAt: string;
};

export class CompleteBookClubsService {
  
  // Advanced Club Discovery with Analytics
  async searchClubsAdvanced(filters: {
    query?: string;
    category?: string;
    privacy?: string;
    sortBy?: 'members' | 'activity' | 'created' | 'alphabetical';
    minMembers?: number;
    maxMembers?: number;
    activeOnly?: boolean;
    userId?: string;
  }) {
    try {
      let query = db.select({
        id: bookClubs.id,
        name: bookClubs.name,
        description: bookClubs.description,
        category: bookClubs.category,
        privacy: bookClubs.privacy,
        maxMembers: bookClubs.maxMembers,
        creatorId: bookClubs.creatorId,
        currentBookId: bookClubs.currentBookId,
        readingSchedule: bookClubs.readingSchedule,
        guidelines: bookClubs.guidelines,
        status: bookClubs.status,
        createdAt: bookClubs.createdAt,
        memberCount: sql<number>`(SELECT COUNT(*) FROM ${bookClubMemberships} WHERE club_id = ${bookClubs.id} AND is_active = true)`,
        activityScore: sql<number>`(SELECT COUNT(*) FROM ${bookClubActivities} WHERE club_id = ${bookClubs.id} AND created_at > NOW() - INTERVAL '30 days')`,
        isUserMember: filters.userId ? sql<boolean>`EXISTS(SELECT 1 FROM ${bookClubMemberships} WHERE club_id = ${bookClubs.id} AND user_id = ${filters.userId} AND is_active = true)` : sql<boolean>`false`,
        userRole: filters.userId ? sql<string>`(SELECT role FROM ${bookClubMemberships} WHERE club_id = ${bookClubs.id} AND user_id = ${filters.userId} AND is_active = true LIMIT 1)` : sql<string>`null`,
        lastActivityAt: sql<string>`(SELECT MAX(created_at) FROM ${bookClubActivities} WHERE club_id = ${bookClubs.id})`
      })
      .from(bookClubs);

      // Apply filters
      const conditions = [];
      
      if (filters.activeOnly !== false) {
        conditions.push(eq(bookClubs.status, 'active'));
      }
      
      if (filters.query) {
        conditions.push(
          or(
            ilike(bookClubs.name, `%${filters.query}%`),
            ilike(bookClubs.description, `%${filters.query}%`)
          )
        );
      }
      
      if (filters.category) {
        conditions.push(eq(bookClubs.category, filters.category));
      }
      
      if (filters.privacy) {
        conditions.push(eq(bookClubs.privacy, filters.privacy));
      }
      
      // For non-authenticated users, only show public clubs
      if (!filters.userId) {
        conditions.push(eq(bookClubs.privacy, 'public'));
      }

      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }

      // Apply sorting
      switch (filters.sortBy) {
        case 'members':
          query = query.orderBy(desc(sql`member_count`));
          break;
        case 'activity':
          query = query.orderBy(desc(sql`activity_score`));
          break;
        case 'alphabetical':
          query = query.orderBy(asc(bookClubs.name));
          break;
        case 'created':
        default:
          query = query.orderBy(desc(bookClubs.createdAt));
          break;
      }

      const clubs: ClubSearchResult[] = await query.limit(50);
      
      // Post-process filtering for member count ranges
      return clubs.filter(club => {
        const memberCount = Number(club.memberCount);
        if (filters.minMembers && memberCount < filters.minMembers) return false;
        if (filters.maxMembers && memberCount > filters.maxMembers) return false;
        return true;
      });

    } catch (error) {
      console.error('Error in advanced club search:', error);
      return [];
    }
  }

  // Club Analytics Dashboard
  async getClubAnalytics(clubId: number, userId: string) {
    try {
      const analytics = await db.select({
        totalMembers: sql<number>`COUNT(DISTINCT ${bookClubMemberships}.id)`,
        activeMembers: sql<number>`COUNT(DISTINCT CASE WHEN ${bookClubMemberships}.last_active_at > NOW() - INTERVAL '7 days' THEN ${bookClubMemberships}.id END)`,
        totalDiscussions: sql<number>`COUNT(DISTINCT ${bookClubDiscussions}.id)`,
        totalReplies: sql<number>`COUNT(DISTINCT ${bookClubReplies}.id)`,
        upcomingEvents: sql<number>`COUNT(DISTINCT CASE WHEN ${bookClubEvents}.scheduled_at > NOW() THEN ${bookClubEvents}.id END)`,
        completedEvents: sql<number>`COUNT(DISTINCT CASE WHEN ${bookClubEvents}.status = 'completed' THEN ${bookClubEvents}.id END)`,
        avgReadingProgress: sql<number>`AVG(${bookClubMemberships}.reading_progress)`,
        clubAgeInDays: sql<number>`EXTRACT(DAYS FROM NOW() - ${bookClubs}.created_at)`
      })
      .from(bookClubs)
      .leftJoin(bookClubMemberships, eq(bookClubs.id, bookClubMemberships.clubId))
      .leftJoin(bookClubDiscussions, eq(bookClubs.id, bookClubDiscussions.clubId))
      .leftJoin(bookClubReplies, eq(bookClubDiscussions.id, bookClubReplies.discussionId))
      .leftJoin(bookClubEvents, eq(bookClubs.id, bookClubEvents.clubId))
      .where(eq(bookClubs.id, clubId))
      .groupBy(bookClubs.id);

      return analytics[0] || null;
    } catch (error) {
      console.error('Error fetching club analytics:', error);
      return null;
    }
  }

  // Discussion Management
  async createDiscussion(clubId: number, userId: string, data: {
    title: string;
    content: string;
    discussionType?: string;
    chapterReference?: string;
    isPinned?: boolean;
  }) {
    try {
      const [discussion] = await db.insert(bookClubDiscussions).values({
        clubId,
        userId,
        title: data.title,
        content: data.content,
        discussionType: data.discussionType || 'general',
        chapterReference: data.chapterReference,
        isPinned: data.isPinned || false
      }).returning();

      // Log activity
      await db.insert(bookClubActivities).values({
        clubId,
        userId,
        activityType: 'discussion',
        activityData: { discussionId: discussion.id, title: data.title }
      });

      return discussion;
    } catch (error) {
      console.error('Error creating discussion:', error);
      throw error;
    }
  }

  async getClubDiscussions(clubId: number, filters?: {
    type?: string;
    chapter?: string;
    pinnedOnly?: boolean;
    limit?: number;
  }) {
    try {
      let query = db.select({
        id: bookClubDiscussions.id,
        title: bookClubDiscussions.title,
        content: bookClubDiscussions.content,
        discussionType: bookClubDiscussions.discussionType,
        chapterReference: bookClubDiscussions.chapterReference,
        isPinned: bookClubDiscussions.isPinned,
        isLocked: bookClubDiscussions.isLocked,
        likeCount: bookClubDiscussions.likeCount,
        replyCount: bookClubDiscussions.replyCount,
        createdAt: bookClubDiscussions.createdAt,
        userId: bookClubDiscussions.userId,
        authorName: sql<string>`COALESCE(users.first_name || ' ' || users.last_name, users.email)`,
        lastReplyAt: sql<string>`(SELECT MAX(created_at) FROM ${bookClubReplies} WHERE discussion_id = ${bookClubDiscussions.id})`
      })
      .from(bookClubDiscussions)
      .leftJoin(sql`users`, eq(bookClubDiscussions.userId, sql`users.id`))
      .where(eq(bookClubDiscussions.clubId, clubId));

      if (filters?.type) {
        query = query.where(eq(bookClubDiscussions.discussionType, filters.type));
      }
      
      if (filters?.chapter) {
        query = query.where(eq(bookClubDiscussions.chapterReference, filters.chapter));
      }
      
      if (filters?.pinnedOnly) {
        query = query.where(eq(bookClubDiscussions.isPinned, true));
      }

      query = query.orderBy(
        desc(bookClubDiscussions.isPinned),
        desc(bookClubDiscussions.createdAt)
      );

      if (filters?.limit) {
        query = query.limit(filters.limit);
      }

      return await query;
    } catch (error) {
      console.error('Error fetching discussions:', error);
      return [];
    }
  }

  // Event Management
  async createEvent(clubId: number, creatorId: string, eventData: {
    title: string;
    description?: string;
    eventType: string;
    scheduledAt: Date;
    duration?: number;
    maxAttendees?: number;
    meetingUrl?: string;
  }) {
    try {
      const [event] = await db.insert(bookClubEvents).values({
        clubId,
        creatorId,
        title: eventData.title,
        description: eventData.description,
        eventType: eventData.eventType,
        scheduledAt: eventData.scheduledAt,
        duration: eventData.duration || 60,
        maxAttendees: eventData.maxAttendees,
        meetingUrl: eventData.meetingUrl,
        status: 'scheduled'
      }).returning();

      // Log activity
      await db.insert(bookClubActivities).values({
        clubId,
        userId: creatorId,
        activityType: 'event_created',
        activityData: { eventId: event.id, title: eventData.title, scheduledAt: eventData.scheduledAt }
      });

      return event;
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  }

  async getClubEvents(clubId: number, filters?: {
    upcoming?: boolean;
    eventType?: string;
    limit?: number;
  }) {
    try {
      let query = db.select({
        id: bookClubEvents.id,
        title: bookClubEvents.title,
        description: bookClubEvents.description,
        eventType: bookClubEvents.eventType,
        scheduledAt: bookClubEvents.scheduledAt,
        duration: bookClubEvents.duration,
        maxAttendees: bookClubEvents.maxAttendees,
        meetingUrl: bookClubEvents.meetingUrl,
        status: bookClubEvents.status,
        createdAt: bookClubEvents.createdAt,
        creatorId: bookClubEvents.creatorId,
        attendeeCount: sql<number>`(SELECT COUNT(*) FROM ${bookClubEventAttendees} WHERE event_id = ${bookClubEvents.id} AND rsvp_status = 'attending')`
      })
      .from(bookClubEvents)
      .where(eq(bookClubEvents.clubId, clubId));

      if (filters?.upcoming) {
        query = query.where(sql`${bookClubEvents.scheduledAt} > NOW()`);
      }
      
      if (filters?.eventType) {
        query = query.where(eq(bookClubEvents.eventType, filters.eventType));
      }

      query = query.orderBy(asc(bookClubEvents.scheduledAt));

      if (filters?.limit) {
        query = query.limit(filters.limit);
      }

      return await query;
    } catch (error) {
      console.error('Error fetching events:', error);
      return [];
    }
  }

  // RSVP Management
  async rsvpToEvent(eventId: number, userId: string, status: 'attending' | 'maybe' | 'not_attending') {
    try {
      // Check if RSVP already exists
      const existing = await db.select()
        .from(bookClubEventAttendees)
        .where(and(
          eq(bookClubEventAttendees.eventId, eventId),
          eq(bookClubEventAttendees.userId, userId)
        ));

      if (existing.length > 0) {
        // Update existing RSVP
        await db.update(bookClubEventAttendees)
          .set({ rsvpStatus: status })
          .where(and(
            eq(bookClubEventAttendees.eventId, eventId),
            eq(bookClubEventAttendees.userId, userId)
          ));
      } else {
        // Create new RSVP
        await db.insert(bookClubEventAttendees).values({
          eventId,
          userId,
          rsvpStatus: status
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Error managing RSVP:', error);
      throw error;
    }
  }

  // Reading Progress Management
  async updateReadingProgress(clubId: number, userId: string, progress: number) {
    try {
      await db.update(bookClubMemberships)
        .set({ 
          readingProgress: Math.max(0, Math.min(100, progress)),
          lastActiveAt: new Date()
        })
        .where(and(
          eq(bookClubMemberships.clubId, clubId),
          eq(bookClubMemberships.userId, userId)
        ));

      // Log activity if significant progress made
      if (progress > 0 && progress % 25 === 0) {
        await db.insert(bookClubActivities).values({
          clubId,
          userId,
          activityType: 'reading_progress',
          activityData: { progress, milestone: true }
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Error updating reading progress:', error);
      throw error;
    }
  }

  // Member Management & Permissions
  async updateMemberRole(clubId: number, targetUserId: string, newRole: 'admin' | 'moderator' | 'member', adminUserId: string) {
    try {
      // Check if admin user has permission
      const adminMembership = await db.select()
        .from(bookClubMemberships)
        .where(and(
          eq(bookClubMemberships.clubId, clubId),
          eq(bookClubMemberships.userId, adminUserId),
          eq(bookClubMemberships.role, 'admin')
        ));

      if (adminMembership.length === 0) {
        throw new Error('Insufficient permissions');
      }

      await db.update(bookClubMemberships)
        .set({ role: newRole })
        .where(and(
          eq(bookClubMemberships.clubId, clubId),
          eq(bookClubMemberships.userId, targetUserId)
        ));

      // Log activity
      await db.insert(bookClubActivities).values({
        clubId,
        userId: adminUserId,
        activityType: 'role_change',
        activityData: { targetUserId, newRole, previousRole: 'member' }
      });

      return { success: true };
    } catch (error) {
      console.error('Error updating member role:', error);
      throw error;
    }
  }

  // Activity Feed
  async getClubActivityFeed(clubId: number, limit: number = 20) {
    try {
      const activities = await db.select({
        id: bookClubActivities.id,
        activityType: bookClubActivities.activityType,
        activityData: bookClubActivities.activityData,
        createdAt: bookClubActivities.createdAt,
        userId: bookClubActivities.userId,
        userName: sql<string>`COALESCE(users.first_name || ' ' || users.last_name, users.email)`
      })
      .from(bookClubActivities)
      .leftJoin(sql`users`, eq(bookClubActivities.userId, sql`users.id`))
      .where(eq(bookClubActivities.clubId, clubId))
      .orderBy(desc(bookClubActivities.createdAt))
      .limit(limit);

      return activities;
    } catch (error) {
      console.error('Error fetching activity feed:', error);
      return [];
    }
  }
}

export const completeBookClubsService = new CompleteBookClubsService();