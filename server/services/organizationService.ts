import { eq, and, desc } from 'drizzle-orm';
import { db } from '../db';
import { 
  organizations, 
  organizationMemberships, 
  users, 
  subscriptionPlans,
  type Organization,
  type OrganizationMembership,
  type User
} from '../../shared/schema';

export interface OrganizationWithMembers extends Organization {
  memberCount: number;
  members?: Array<OrganizationMembership & { user: User }>;
}

export interface CreateOrganizationData {
  name: string;
  type: 'publisher' | 'independent_author';
  slug: string;
  domain?: string;
  billingEmail: string;
  subscriptionTier?: string;
  settings?: Record<string, any>;
  ownerId: string;
}

export interface OrganizationSettings {
  branding?: {
    logo?: string;
    primaryColor?: string;
    secondaryColor?: string;
    customCSS?: string;
    customFavicon?: string;
  };
  features?: {
    whiteLabel?: boolean;
    customDomain?: boolean;
    apiAccess?: boolean;
    ssoEnabled?: boolean;
  };
  limits?: {
    maxAuthors?: number;
    maxBooks?: number;
    maxReaders?: number;
    storageGB?: number;
  };
  integrations?: {
    webhookUrl?: string;
    // SECURITY: apiKeys removed - use secure organizationApiKeys table instead
  };
}

export class OrganizationService {
  
  /**
   * Create a new organization with owner membership
   */
  async createOrganization(data: CreateOrganizationData): Promise<Organization> {
    const [organization] = await db.insert(organizations).values({
      name: data.name,
      type: data.type,
      slug: data.slug,
      domain: data.domain,
      billingEmail: data.billingEmail,
      subscriptionTier: data.subscriptionTier || 'starter',
      subscriptionStatus: 'active',
      settings: data.settings || {}
    }).returning();

    // Add owner membership
    await db.insert(organizationMemberships).values({
      organizationId: organization.id,
      userId: data.ownerId,
      role: 'owner',
      permissions: this.getDefaultPermissions('owner')
    });

    // Update user's primary organization
    await db.update(users)
      .set({ primaryOrganizationId: organization.id })
      .where(eq(users.id, data.ownerId));

    return organization;
  }

  /**
   * Get organization by ID with member count
   */
  async getOrganization(organizationId: number): Promise<OrganizationWithMembers | null> {
    const [org] = await db.select().from(organizations)
      .where(eq(organizations.id, organizationId));

    if (!org) return null;

    const memberCount = await this.getMemberCount(organizationId);
    
    return {
      ...org,
      memberCount
    };
  }

  /**
   * Get organization by slug for white-label support
   */
  async getOrganizationBySlug(slug: string): Promise<Organization | null> {
    const [org] = await db.select().from(organizations)
      .where(eq(organizations.slug, slug));

    return org || null;
  }

  /**
   * Get organization by custom domain
   */
  async getOrganizationByDomain(domain: string): Promise<Organization | null> {
    const [org] = await db.select().from(organizations)
      .where(eq(organizations.domain, domain));

    return org || null;
  }

  /**
   * Get organizations for a user with role information
   */
  async getUserOrganizations(userId: string): Promise<Array<Organization & { role: string; memberCount: number }>> {
    const memberships = await db.select({
      organization: organizations,
      role: organizationMemberships.role
    })
    .from(organizationMemberships)
    .innerJoin(organizations, eq(organizationMemberships.organizationId, organizations.id))
    .where(eq(organizationMemberships.userId, userId));

    const result = [];
    for (const membership of memberships) {
      const memberCount = await this.getMemberCount(membership.organization.id);
      result.push({
        ...membership.organization,
        role: membership.role,
        memberCount
      });
    }

    return result;
  }

  /**
   * Update organization settings for white-label branding
   */
  async updateOrganizationSettings(
    organizationId: number, 
    settings: OrganizationSettings,
    userId: string
  ): Promise<Organization> {
    // Verify user has admin access
    await this.verifyAdminAccess(organizationId, userId);

    const [updated] = await db.update(organizations)
      .set({ 
        settings: settings,
        updatedAt: new Date()
      })
      .where(eq(organizations.id, organizationId))
      .returning();

    return updated;
  }

  /**
   * Update core organization settings (name, type, billingEmail)
   */
  async updateCoreOrganizationSettings(
    organizationId: number,
    updates: {
      name?: string;
      type?: 'publisher' | 'independent_author';
      billingEmail?: string;
    },
    userId: string
  ): Promise<Organization> {
    await this.verifyAdminAccess(organizationId, userId);

    const updateData: any = {
      updatedAt: new Date()
    };

    if (updates.name) updateData.name = updates.name;
    if (updates.type) updateData.type = updates.type;
    if (updates.billingEmail) updateData.billingEmail = updates.billingEmail;

    const [updated] = await db.update(organizations)
      .set(updateData)
      .where(eq(organizations.id, organizationId))
      .returning();

    return updated;
  }

  /**
   * Update organization custom domain
   */
  async updateCustomDomain(
    organizationId: number, 
    domain: string,
    userId: string
  ): Promise<Organization> {
    await this.verifyAdminAccess(organizationId, userId);

    // Check if domain is already taken
    const existing = await this.getOrganizationByDomain(domain);
    if (existing && existing.id !== organizationId) {
      throw new Error('Domain is already in use by another organization');
    }

    const [updated] = await db.update(organizations)
      .set({ 
        domain,
        updatedAt: new Date()
      })
      .where(eq(organizations.id, organizationId))
      .returning();

    return updated;
  }

  /**
   * Invite a user to join the organization
   */
  async inviteUser(
    organizationId: number,
    email: string,
    role: 'admin' | 'author' | 'reader',
    invitedBy: string
  ): Promise<{ success: boolean; membership?: OrganizationMembership; message: string }> {
    // Verify inviter has admin access
    await this.verifyAdminAccess(organizationId, invitedBy);

    // Check if user exists
    const [existingUser] = await db.select().from(users)
      .where(eq(users.email, email));

    if (!existingUser) {
      return {
        success: false,
        message: 'User with this email does not exist. They need to create an account first.'
      };
    }

    // Check if user is already a member
    const [existingMembership] = await db.select().from(organizationMemberships)
      .where(
        and(
          eq(organizationMemberships.organizationId, organizationId),
          eq(organizationMemberships.userId, existingUser.id)
        )
      );

    if (existingMembership) {
      return {
        success: false,
        message: 'User is already a member of this organization'
      };
    }

    // Create membership
    const [membership] = await db.insert(organizationMemberships).values({
      organizationId,
      userId: existingUser.id,
      role,
      permissions: this.getDefaultPermissions(role),
      invitedBy
    }).returning();

    return {
      success: true,
      membership,
      message: 'User successfully added to organization'
    };
  }

  /**
   * Remove a user from the organization
   */
  async removeUser(
    organizationId: number,
    userId: string,
    removedBy: string
  ): Promise<boolean> {
    // Verify remover has admin access
    await this.verifyAdminAccess(organizationId, removedBy);

    // Can't remove organization owner
    const [membership] = await db.select().from(organizationMemberships)
      .where(
        and(
          eq(organizationMemberships.organizationId, organizationId),
          eq(organizationMemberships.userId, userId)
        )
      );

    if (membership?.role === 'owner') {
      throw new Error('Cannot remove organization owner');
    }

    await db.delete(organizationMemberships)
      .where(
        and(
          eq(organizationMemberships.organizationId, organizationId),
          eq(organizationMemberships.userId, userId)
        )
      );

    return true;
  }

  /**
   * Update user role in organization
   */
  async updateUserRole(
    organizationId: number,
    userId: string,
    newRole: 'admin' | 'author' | 'reader',
    updatedBy: string
  ): Promise<OrganizationMembership> {
    await this.verifyAdminAccess(organizationId, updatedBy);

    const [updated] = await db.update(organizationMemberships)
      .set({ 
        role: newRole,
        permissions: this.getDefaultPermissions(newRole)
      })
      .where(
        and(
          eq(organizationMemberships.organizationId, organizationId),
          eq(organizationMemberships.userId, userId)
        )
      )
      .returning();

    return updated;
  }

  /**
   * Get organization members with user details
   */
  async getOrganizationMembers(organizationId: number): Promise<Array<OrganizationMembership & { user: User }>> {
    return await db.select({
      id: organizationMemberships.id,
      organizationId: organizationMemberships.organizationId,
      userId: organizationMemberships.userId,
      role: organizationMemberships.role,
      permissions: organizationMemberships.permissions,
      invitedBy: organizationMemberships.invitedBy,
      joinedAt: organizationMemberships.joinedAt,
      createdAt: organizationMemberships.createdAt,
      user: users
    })
    .from(organizationMemberships)
    .innerJoin(users, eq(organizationMemberships.userId, users.id))
    .where(eq(organizationMemberships.organizationId, organizationId))
    .orderBy(desc(organizationMemberships.joinedAt));
  }

  /**
   * Check if user has access to organization
   */
  async hasOrganizationAccess(organizationId: number, userId: string): Promise<boolean> {
    const [membership] = await db.select().from(organizationMemberships)
      .where(
        and(
          eq(organizationMemberships.organizationId, organizationId),
          eq(organizationMemberships.userId, userId)
        )
      );

    return !!membership;
  }

  /**
   * Get user's role in organization
   */
  async getUserRole(organizationId: number, userId: string): Promise<string | null> {
    const [membership] = await db.select().from(organizationMemberships)
      .where(
        and(
          eq(organizationMemberships.organizationId, organizationId),
          eq(organizationMemberships.userId, userId)
        )
      );

    return membership?.role || null;
  }

  /**
   * Verify user has admin access to organization
   */
  private async verifyAdminAccess(organizationId: number, userId: string): Promise<void> {
    const role = await this.getUserRole(organizationId, userId);
    if (!role || !['owner', 'admin'].includes(role)) {
      throw new Error('Insufficient permissions: Admin access required');
    }
  }

  /**
   * Get member count for organization
   */
  private async getMemberCount(organizationId: number): Promise<number> {
    const members = await db.select().from(organizationMemberships)
      .where(eq(organizationMemberships.organizationId, organizationId));
    
    return members.length;
  }

  /**
   * Get default permissions for role
   */
  private getDefaultPermissions(role: string): Record<string, any> {
    const permissions: Record<string, any> = {
      owner: {
        organization: { read: true, write: true, delete: true },
        members: { read: true, write: true, delete: true },
        books: { read: true, write: true, delete: true },
        analytics: { read: true, write: true },
        billing: { read: true, write: true },
        settings: { read: true, write: true },
        api: { read: true, write: true }
      },
      admin: {
        organization: { read: true, write: true, delete: false },
        members: { read: true, write: true, delete: true },
        books: { read: true, write: true, delete: true },
        analytics: { read: true, write: false },
        billing: { read: true, write: false },
        settings: { read: true, write: true },
        api: { read: true, write: false }
      },
      author: {
        organization: { read: true, write: false, delete: false },
        members: { read: true, write: false, delete: false },
        books: { read: true, write: true, delete: false },
        analytics: { read: true, write: false },
        billing: { read: false, write: false },
        settings: { read: true, write: false },
        api: { read: true, write: false }
      },
      reader: {
        organization: { read: true, write: false, delete: false },
        members: { read: true, write: false, delete: false },
        books: { read: true, write: false, delete: false },
        analytics: { read: false, write: false },
        billing: { read: false, write: false },
        settings: { read: false, write: false },
        api: { read: false, write: false }
      }
    };

    return permissions[role] || permissions.reader;
  }

  /**
   * Get all organizations for platform admin
   */
  async getAllOrganizations(): Promise<OrganizationWithMembers[]> {
    const orgs = await db.select().from(organizations)
      .orderBy(desc(organizations.createdAt));

    const result = [];
    for (const org of orgs) {
      const memberCount = await this.getMemberCount(org.id);
      result.push({
        ...org,
        memberCount
      });
    }

    return result;
  }

  /**
   * Update organization subscription tier
   */
  async updateSubscriptionTier(
    organizationId: number, 
    tier: string,
    status?: string
  ): Promise<Organization> {
    const [updated] = await db.update(organizations)
      .set({ 
        subscriptionTier: tier,
        subscriptionStatus: status || 'active',
        updatedAt: new Date()
      })
      .where(eq(organizations.id, organizationId))
      .returning();

    return updated;
  }
}

export const organizationService = new OrganizationService();