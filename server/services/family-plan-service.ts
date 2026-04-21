import { db } from '../db';
import { 
  familyAccounts, 
  familyMembers, 
  parentalControls, 
  familyAiCreditUsage,
  familyReadingActivity,
  educationalTutorSessions,
  familyInvitations,
  users,
  type FamilyAccount,
  type FamilyMember,
  type ParentalControls,
  type InsertFamilyAccount,
  type InsertFamilyMember,
  type InsertParentalControls,
} from '@shared/schema';
import { eq, and, desc, sql, gte, lte } from 'drizzle-orm';
import crypto from 'crypto';

const FAMILY_PLAN_PRICE = 1999; // $19.99 in cents
const MONTHLY_CREDITS = 1000;
const MAX_MEMBERS = 6;

export class FamilyPlanService {
  async createFamily(ownerId: string, name: string, billingEmail?: string): Promise<FamilyAccount> {
    const existingFamily = await this.getUserFamily(ownerId);
    if (existingFamily) {
      throw new Error('User already belongs to a family');
    }

    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    nextMonth.setDate(1);
    nextMonth.setHours(0, 0, 0, 0);

    const [family] = await db
      .insert(familyAccounts)
      .values({
        ownerId,
        name,
        billingEmail: billingEmail || undefined,
        status: 'active',
        monthlyCredits: MONTHLY_CREDITS,
        creditsResetDate: nextMonth,
      })
      .returning();

    await db.insert(familyMembers).values({
      familyId: family.id,
      userId: ownerId,
      role: 'owner',
      ageGroup: 'adult',
      isActive: true,
    });

    return family;
  }

  async getFamily(familyId: number): Promise<FamilyAccount | null> {
    const [family] = await db
      .select()
      .from(familyAccounts)
      .where(eq(familyAccounts.id, familyId))
      .limit(1);
    return family || null;
  }

  async getUserFamily(userId: string): Promise<{ family: FamilyAccount; membership: FamilyMember } | null> {
    const result = await db
      .select({
        family: familyAccounts,
        membership: familyMembers,
      })
      .from(familyMembers)
      .innerJoin(familyAccounts, eq(familyMembers.familyId, familyAccounts.id))
      .where(and(
        eq(familyMembers.userId, userId),
        eq(familyMembers.isActive, true)
      ))
      .limit(1);

    return result[0] || null;
  }

  async getFamilyMembers(familyId: number): Promise<(FamilyMember & { user: any })[]> {
    const members = await db
      .select({
        member: familyMembers,
        user: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(familyMembers)
      .innerJoin(users, eq(familyMembers.userId, users.id))
      .where(and(
        eq(familyMembers.familyId, familyId),
        eq(familyMembers.isActive, true)
      ))
      .orderBy(familyMembers.role, familyMembers.joinedAt);

    return members.map((m: { member: FamilyMember; user: any }) => ({ ...m.member, user: m.user }));
  }

  async inviteMember(
    familyId: number, 
    invitedBy: string, 
    email: string, 
    role: string = 'member',
    ageGroup?: string
  ): Promise<{ token: string; expiresAt: Date }> {
    const family = await this.getFamily(familyId);
    if (!family) {
      throw new Error('Family not found');
    }

    const members = await this.getFamilyMembers(familyId);
    if (members.length >= MAX_MEMBERS) {
      throw new Error('Family has reached maximum member limit');
    }

    const existingInvite = await db
      .select()
      .from(familyInvitations)
      .where(and(
        eq(familyInvitations.familyId, familyId),
        eq(familyInvitations.inviteeEmail, email),
        eq(familyInvitations.status, 'pending')
      ))
      .limit(1);

    if (existingInvite.length > 0) {
      throw new Error('An invitation is already pending for this email');
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await db.insert(familyInvitations).values({
      familyId,
      invitedByUserId: invitedBy,
      inviteeEmail: email,
      inviteeRole: role,
      inviteeAgeGroup: ageGroup,
      token,
      expiresAt,
    });

    return { token, expiresAt };
  }

  async acceptInvitation(token: string, userId: string): Promise<FamilyMember> {
    const [invitation] = await db
      .select()
      .from(familyInvitations)
      .where(and(
        eq(familyInvitations.token, token),
        eq(familyInvitations.status, 'pending')
      ))
      .limit(1);

    if (!invitation) {
      throw new Error('Invalid or expired invitation');
    }

    if (new Date() > invitation.expiresAt) {
      await db
        .update(familyInvitations)
        .set({ status: 'expired' })
        .where(eq(familyInvitations.id, invitation.id));
      throw new Error('Invitation has expired');
    }

    const existingFamily = await this.getUserFamily(userId);
    if (existingFamily) {
      throw new Error('User already belongs to a family');
    }

    const family = await this.getFamily(invitation.familyId);
    if (!family) {
      throw new Error('Family no longer exists');
    }

    const currentMembers = await this.getFamilyMembers(invitation.familyId);
    const maxMembers = family.maxMembers ?? 6;
    if (currentMembers.length >= maxMembers) {
      throw new Error(`Family has reached maximum capacity of ${maxMembers} members`);
    }

    const [member] = await db.insert(familyMembers).values({
      familyId: invitation.familyId,
      userId,
      role: invitation.inviteeRole || 'member',
      ageGroup: invitation.inviteeAgeGroup,
      invitedBy: invitation.invitedByUserId,
      invitedAt: invitation.createdAt,
      isActive: true,
    }).returning();

    await db
      .update(familyInvitations)
      .set({ status: 'accepted', acceptedAt: new Date() })
      .where(eq(familyInvitations.id, invitation.id));

    if (invitation.inviteeRole === 'child' || invitation.inviteeAgeGroup === 'child') {
      await db.insert(parentalControls).values({
        familyId: invitation.familyId,
        childUserId: userId,
        parentUserId: invitation.invitedByUserId,
        isEnabled: true,
      });
    }

    return member;
  }

  async removeMember(familyId: number, userId: string, removedBy: string): Promise<void> {
    const family = await this.getFamily(familyId);
    if (!family) {
      throw new Error('Family not found');
    }

    if (family.ownerId === userId) {
      throw new Error('Cannot remove the family owner');
    }

    await db
      .update(familyMembers)
      .set({ isActive: false, leftAt: new Date() })
      .where(and(
        eq(familyMembers.familyId, familyId),
        eq(familyMembers.userId, userId)
      ));

    await db
      .delete(parentalControls)
      .where(and(
        eq(parentalControls.familyId, familyId),
        eq(parentalControls.childUserId, userId)
      ));
  }

  async updateParentalControls(
    familyId: number, 
    childUserId: string, 
    parentUserId: string,
    updates: Partial<ParentalControls>
  ): Promise<ParentalControls> {
    const [existing] = await db
      .select()
      .from(parentalControls)
      .where(and(
        eq(parentalControls.familyId, familyId),
        eq(parentalControls.childUserId, childUserId)
      ))
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(parentalControls)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(parentalControls.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(parentalControls)
        .values({
          familyId,
          childUserId,
          parentUserId,
          ...updates,
        })
        .returning();
      return created;
    }
  }

  async getParentalControls(familyId: number, childUserId: string): Promise<ParentalControls | null> {
    const [controls] = await db
      .select()
      .from(parentalControls)
      .where(and(
        eq(parentalControls.familyId, familyId),
        eq(parentalControls.childUserId, childUserId)
      ))
      .limit(1);
    return controls || null;
  }

  async useCredits(familyId: number, userId: string, credits: number, featureType: string, description?: string): Promise<{ success: boolean; remainingCredits: number }> {
    const family = await this.getFamily(familyId);
    if (!family) {
      throw new Error('Family not found');
    }

    await this.checkAndResetCredits(familyId);

    const currentUsage = family.creditsUsedThisMonth || 0;
    const available = (family.monthlyCredits || MONTHLY_CREDITS) - currentUsage;

    if (credits > available) {
      return { success: false, remainingCredits: available };
    }

    const controls = await this.getParentalControls(familyId, userId);
    if (controls?.dailyAiCreditsLimit) {
      const todayUsage = await this.getTodayCreditUsage(familyId, userId);
      if (todayUsage + credits > controls.dailyAiCreditsLimit) {
        return { success: false, remainingCredits: controls.dailyAiCreditsLimit - todayUsage };
      }
    }

    await db.insert(familyAiCreditUsage).values({
      familyId,
      userId,
      creditsUsed: credits,
      featureType,
      description,
    });

    await db
      .update(familyAccounts)
      .set({ 
        creditsUsedThisMonth: currentUsage + credits,
        updatedAt: new Date(),
      })
      .where(eq(familyAccounts.id, familyId));

    return { success: true, remainingCredits: available - credits };
  }

  async getCreditUsage(familyId: number, startDate?: Date, endDate?: Date) {
    let query = db
      .select({
        usage: familyAiCreditUsage,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
        },
      })
      .from(familyAiCreditUsage)
      .innerJoin(users, eq(familyAiCreditUsage.userId, users.id))
      .where(eq(familyAiCreditUsage.familyId, familyId));

    const results = await query.orderBy(desc(familyAiCreditUsage.createdAt));
    return results;
  }

  private async getTodayCreditUsage(familyId: number, userId: string): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = await db
      .select({ total: sql<number>`COALESCE(SUM(${familyAiCreditUsage.creditsUsed}), 0)` })
      .from(familyAiCreditUsage)
      .where(and(
        eq(familyAiCreditUsage.familyId, familyId),
        eq(familyAiCreditUsage.userId, userId),
        gte(familyAiCreditUsage.createdAt, today)
      ));

    return result[0]?.total || 0;
  }

  private async checkAndResetCredits(familyId: number): Promise<void> {
    const family = await this.getFamily(familyId);
    if (!family?.creditsResetDate) return;

    if (new Date() >= family.creditsResetDate) {
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      nextMonth.setDate(1);
      nextMonth.setHours(0, 0, 0, 0);

      await db
        .update(familyAccounts)
        .set({
          creditsUsedThisMonth: 0,
          creditsResetDate: nextMonth,
          updatedAt: new Date(),
        })
        .where(eq(familyAccounts.id, familyId));
    }
  }

  async logReadingActivity(
    familyId: number,
    userId: string,
    activityType: string,
    bookId?: number,
    metadata?: Record<string, any>
  ): Promise<void> {
    await db.insert(familyReadingActivity).values({
      familyId,
      userId,
      bookId,
      activityType,
      metadata,
      ...metadata,
    });
  }

  async getReadingActivity(familyId: number, userId?: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    let whereCondition = and(
      eq(familyReadingActivity.familyId, familyId),
      gte(familyReadingActivity.createdAt, startDate)
    );

    if (userId) {
      whereCondition = and(whereCondition, eq(familyReadingActivity.userId, userId));
    }

    const activities = await db
      .select()
      .from(familyReadingActivity)
      .where(whereCondition)
      .orderBy(desc(familyReadingActivity.createdAt));

    return activities;
  }

  async getFamilyDashboard(familyId: number) {
    const family = await this.getFamily(familyId);
    if (!family) {
      throw new Error('Family not found');
    }

    const members = await this.getFamilyMembers(familyId);
    const creditUsage = await this.getCreditUsage(familyId);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentActivity = await db
      .select()
      .from(familyReadingActivity)
      .where(and(
        eq(familyReadingActivity.familyId, familyId),
        gte(familyReadingActivity.createdAt, thirtyDaysAgo)
      ))
      .orderBy(desc(familyReadingActivity.createdAt))
      .limit(50);

    const usageByMember = creditUsage.reduce((acc: Record<string, any>, item: { usage: any; user: any }) => {
      const userId = item.user.id;
      if (!acc[userId]) {
        acc[userId] = { 
          user: item.user, 
          totalCredits: 0,
          byFeature: {} as Record<string, number>
        };
      }
      acc[userId].totalCredits += item.usage.creditsUsed;
      const feature = item.usage.featureType;
      acc[userId].byFeature[feature] = (acc[userId].byFeature[feature] || 0) + item.usage.creditsUsed;
      return acc;
    }, {} as Record<string, any>);

    return {
      family: {
        ...family,
        creditsRemaining: (family.monthlyCredits || MONTHLY_CREDITS) - (family.creditsUsedThisMonth || 0),
      },
      members,
      creditStats: {
        total: family.monthlyCredits || MONTHLY_CREDITS,
        used: family.creditsUsedThisMonth || 0,
        remaining: (family.monthlyCredits || MONTHLY_CREDITS) - (family.creditsUsedThisMonth || 0),
        byMember: Object.values(usageByMember),
      },
      recentActivity,
    };
  }

  async cancelFamily(familyId: number, ownerId: string): Promise<void> {
    const family = await this.getFamily(familyId);
    if (!family) {
      throw new Error('Family not found');
    }

    if (family.ownerId !== ownerId) {
      throw new Error('Only the family owner can cancel the subscription');
    }

    await db
      .update(familyAccounts)
      .set({ 
        status: 'cancelled', 
        cancelledAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(familyAccounts.id, familyId));
  }
}

export const familyPlanService = new FamilyPlanService();
