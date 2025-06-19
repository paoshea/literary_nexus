import { db } from './db';
import { users, books, chapters, userSubscriptions, organizationMemberships, organizations } from '@shared/schema';
import { sql } from 'drizzle-orm';

interface SeedDataConfig {
  userCount: number;
  timeRangeMonths: number;
  booksPerUser: number;
  chaptersPerBook: number;
}

class AnalyticsDataSeeder {
  private config: SeedDataConfig = {
    userCount: 150,
    timeRangeMonths: 24,
    booksPerUser: 3,
    chaptersPerBook: 8
  };

  async seedComprehensiveData(): Promise<void> {
    console.log('🌱 Starting comprehensive analytics data seeding...');
    
    try {
      // Seed historical users with realistic growth patterns
      await this.seedHistoricalUsers();
      
      // Seed subscription data with tier distribution
      await this.seedSubscriptionData();
      
      // Seed content creation data
      await this.seedContentData();
      
      // Seed engagement metrics
      await this.seedEngagementData();
      
      console.log('✅ Analytics data seeding completed successfully!');
    } catch (error) {
      console.error('❌ Error seeding analytics data:', error);
      throw error;
    }
  }

  private async seedHistoricalUsers(): Promise<void> {
    console.log('📊 Seeding historical user data...');
    
    const baseDate = new Date();
    baseDate.setMonth(baseDate.getMonth() - this.config.timeRangeMonths);
    
    const userBatches = [];
    const subscriptionTiers = ['free', 'reader', 'author', 'self_publisher', 'publisher'];
    const tierWeights = [0.4, 0.25, 0.2, 0.1, 0.05]; // Distribution weights
    
    for (let i = 0; i < this.config.userCount; i++) {
      // Create realistic growth curve - accelerating over time
      const progressRatio = i / this.config.userCount;
      const timeOffset = Math.floor(progressRatio * progressRatio * this.config.timeRangeMonths * 30); // Days
      
      const userDate = new Date(baseDate);
      userDate.setDate(userDate.getDate() + timeOffset);
      
      // Add some randomness to registration times
      userDate.setHours(
        Math.floor(Math.random() * 24),
        Math.floor(Math.random() * 60),
        Math.floor(Math.random() * 60)
      );
      
      // Select subscription tier based on weights
      const tierIndex = this.weightedRandomSelect(tierWeights);
      const tier = subscriptionTiers[tierIndex];
      
      // Determine user type
      const isAuthor = tier === 'author' || tier === 'self_publisher' || tier === 'publisher' || Math.random() < 0.3;
      const isFoundingAuthor = i < 25 && isAuthor; // First 25 authors are founding
      const isFoundingReader = i < 50 && !isAuthor; // First 50 non-authors are founding readers
      
      userBatches.push({
        id: `seed_user_${i + 1000}`,
        email: `analytics_user_${i}@example.com`,
        firstName: `User${i}`,
        lastName: `Analytics`,
        subscriptionTier: tier,
        isAuthor,
        isFoundingAuthor,
        isFoundingReader,
        lifetimeMembership: (tier === 'publisher' && Math.random() < 0.3),
        createdAt: userDate,
        updatedAt: userDate
      });
      
      // Process in batches of 50
      if (userBatches.length === 50 || i === this.config.userCount - 1) {
        await db.insert(users).values(userBatches).onConflictDoNothing();
        userBatches.length = 0;
      }
    }
    
    console.log(`✅ Seeded ${this.config.userCount} historical users`);
  }

  private async seedSubscriptionData(): Promise<void> {
    console.log('💳 Seeding subscription data...');
    
    // Get all seeded users
    const seededUsers = await db.select().from(users).where(sql`email LIKE 'analytics_user_%@example.com'`);
    
    const subscriptionBatches = [];
    
    for (const user of seededUsers) {
      if (user.subscriptionTier === 'free') continue;
      
      // Create subscription start date near user registration
      const startDate = new Date(user.createdAt);
      startDate.setDate(startDate.getDate() + Math.floor(Math.random() * 30)); // Within 30 days
      
      // Calculate pricing based on tier
      const pricing = {
        reader: 4.99,
        author: 12.99,
        self_publisher: 24.99,
        publisher: 49.99
      };
      
      const monthlyPrice = pricing[user.subscriptionTier as keyof typeof pricing] || 0;
      
      subscriptionBatches.push({
        userId: user.id,
        tier: user.subscriptionTier,
        status: Math.random() < 0.9 ? 'active' : 'cancelled', // 90% active rate
        monthlyPrice: monthlyPrice.toString(),
        startDate,
        nextBillingDate: new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000),
        createdAt: startDate
      });
      
      // Process in batches
      if (subscriptionBatches.length === 50 || user === seededUsers[seededUsers.length - 1]) {
        await db.insert(userSubscriptions).values(subscriptionBatches).onConflictDoNothing();
        subscriptionBatches.length = 0;
      }
    }
    
    console.log(`✅ Seeded subscription data for ${seededUsers.length} users`);
  }

  private async seedContentData(): Promise<void> {
    console.log('📚 Seeding content creation data...');
    
    // Get author users
    const authorUsers = await db.select().from(users).where(sql`email LIKE 'analytics_user_%@example.com' AND is_author = true`);
    
    const bookBatches = [];
    const chapterBatches = [];
    
    for (const author of authorUsers) {
      const booksCount = Math.floor(Math.random() * this.config.booksPerUser) + 1;
      
      for (let bookIndex = 0; bookIndex < booksCount; bookIndex++) {
        // Create book date after user registration
        const bookDate = new Date(author.createdAt);
        bookDate.setDate(bookDate.getDate() + (bookIndex * 45) + Math.floor(Math.random() * 30));
        
        const statuses = ['draft', 'in_progress', 'completed', 'published'];
        const statusWeights = [0.2, 0.3, 0.3, 0.2];
        const status = statuses[this.weightedRandomSelect(statusWeights)];
        
        const bookId = parseInt(`${author.id.slice(-3)}${bookIndex + 1}`);
        
        const book = {
          id: bookId,
          title: `Analytics Book ${bookIndex + 1} by ${author.firstName}`,
          description: `A sample book for analytics testing purposes`,
          authorUserId: author.id,
          status,
          genre: ['Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Sci-Fi'][Math.floor(Math.random() * 5)],
          isPublic: status === 'published',
          createdAt: bookDate,
          updatedAt: bookDate
        };
        
        bookBatches.push(book);
        
        // Create chapters for this book
        const chaptersCount = Math.floor(Math.random() * this.config.chaptersPerBook) + 3;
        
        for (let chapterIndex = 0; chapterIndex < chaptersCount; chapterIndex++) {
          const chapterDate = new Date(bookDate);
          chapterDate.setDate(chapterDate.getDate() + (chapterIndex * 7)); // Weekly chapters
          
          // Generate realistic content length
          const contentLength = Math.floor(Math.random() * 2000) + 500; // 500-2500 chars
          const content = 'Lorem ipsum '.repeat(Math.floor(contentLength / 12));
          
          chapterBatches.push({
            bookId,
            title: `Chapter ${chapterIndex + 1}`,
            content: content.substring(0, contentLength),
            orderIndex: chapterIndex + 1,
            isPublished: status === 'published' || Math.random() < 0.7,
            createdAt: chapterDate,
            updatedAt: chapterDate
          });
        }
      }
    }
    
    // Insert books in batches
    const bookChunks = this.chunkArray(bookBatches, 50);
    for (const chunk of bookChunks) {
      await db.insert(books).values(chunk).onConflictDoNothing();
    }
    
    // Insert chapters in batches
    const chapterChunks = this.chunkArray(chapterBatches, 100);
    for (const chunk of chapterChunks) {
      await db.insert(chapters).values(chunk).onConflictDoNothing();
    }
    
    console.log(`✅ Seeded ${bookBatches.length} books and ${chapterBatches.length} chapters`);
  }

  private async seedEngagementData(): Promise<void> {
    console.log('📈 Seeding engagement metrics...');
    
    // Create some organizations for publisher users
    const publisherUsers = await db.select().from(users).where(sql`email LIKE 'analytics_user_%@example.com' AND subscription_tier = 'publisher'`);
    
    const orgBatches = [];
    const membershipBatches = [];
    
    for (let i = 0; i < publisherUsers.length; i++) {
      const publisher = publisherUsers[i];
      
      const org = {
        id: parseInt(`9${i + 100}`),
        name: `Analytics Publishing House ${i + 1}`,
        description: `Publishing organization for analytics testing`,
        type: 'publisher' as const,
        createdBy: publisher.id,
        createdAt: publisher.createdAt
      };
      
      orgBatches.push(org);
      
      // Add publisher as organization owner
      membershipBatches.push({
        organizationId: org.id,
        userId: publisher.id,
        role: 'owner' as const,
        permissions: {},
        invitedBy: publisher.id,
        createdAt: publisher.createdAt
      });
      
      // Add some authors to this organization
      const orgAuthors = await db.select().from(users)
        .where(sql`email LIKE 'analytics_user_%@example.com' AND subscription_tier IN ('author', 'self_publisher')`)
        .limit(Math.floor(Math.random() * 5) + 2);
      
      for (const author of orgAuthors) {
        membershipBatches.push({
          organizationId: org.id,
          userId: author.id,
          role: 'member' as const,
          permissions: {},
          invitedBy: publisher.id,
          createdAt: new Date(Math.max(publisher.createdAt.getTime(), author.createdAt.getTime()))
        });
      }
    }
    
    // Insert organizations and memberships
    if (orgBatches.length > 0) {
      await db.insert(organizations).values(orgBatches).onConflictDoNothing();
      await db.insert(organizationMemberships).values(membershipBatches).onConflictDoNothing();
    }
    
    console.log(`✅ Seeded ${orgBatches.length} organizations with ${membershipBatches.length} memberships`);
  }

  // Helper methods
  private weightedRandomSelect(weights: number[]): number {
    const random = Math.random();
    let sum = 0;
    
    for (let i = 0; i < weights.length; i++) {
      sum += weights[i];
      if (random <= sum) return i;
    }
    
    return weights.length - 1;
  }

  private chunkArray<T>(array: T[], chunkSize: number): T[][] {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  }

  // Generate realistic revenue data based on seeded subscriptions
  async getRevenueProjections(): Promise<any[]> {
    const revenueData = [];
    const baseDate = new Date();
    baseDate.setMonth(baseDate.getMonth() - this.config.timeRangeMonths);
    
    for (let month = 0; month < this.config.timeRangeMonths; month++) {
      const monthDate = new Date(baseDate);
      monthDate.setMonth(monthDate.getMonth() + month);
      
      // Get user count at this point in time
      const userCount = await db.select({ count: sql`count(*)` })
        .from(users)
        .where(sql`created_at <= ${monthDate} AND email LIKE 'analytics_user_%@example.com'`);
      
      const users = Number(userCount[0]?.count || 0);
      
      // Calculate estimated revenue based on tier distribution
      const estimatedRevenue = this.calculateMonthlyRevenue(users, month);
      
      revenueData.push({
        month: monthDate.toISOString().slice(0, 7), // YYYY-MM format
        users,
        revenue: estimatedRevenue,
        growth: month > 0 ? ((users - (revenueData[month - 1]?.users || 0)) / Math.max(revenueData[month - 1]?.users || 1, 1)) * 100 : 0
      });
    }
    
    return revenueData;
  }

  private calculateMonthlyRevenue(userCount: number, monthIndex: number): number {
    // Base conversion rates that improve over time
    const conversionRate = 0.6 + (monthIndex * 0.01); // Starts at 60%, improves 1% per month
    const paidUsers = Math.floor(userCount * conversionRate);
    
    // Average revenue per user increases over time as users upgrade
    const baseArpu = 15; // Starting ARPU
    const arpuGrowth = 1 + (monthIndex * 0.02); // 2% monthly ARPU growth
    const currentArpu = baseArpu * arpuGrowth;
    
    return Math.floor(paidUsers * currentArpu);
  }

  // Clean up method for development
  async cleanSeedData(): Promise<void> {
    console.log('🧹 Cleaning up seed data...');
    
    try {
      await db.delete(organizationMemberships).where(sql`user_id IN (SELECT id FROM users WHERE email LIKE 'analytics_user_%@example.com')`);
      await db.delete(organizations).where(sql`created_by IN (SELECT id FROM users WHERE email LIKE 'analytics_user_%@example.com')`);
      await db.delete(chapters).where(sql`book_id IN (SELECT id FROM books WHERE author_user_id IN (SELECT id FROM users WHERE email LIKE 'analytics_user_%@example.com'))`);
      await db.delete(books).where(sql`author_user_id IN (SELECT id FROM users WHERE email LIKE 'analytics_user_%@example.com')`);
      await db.delete(userSubscriptions).where(sql`user_id IN (SELECT id FROM users WHERE email LIKE 'analytics_user_%@example.com')`);
      await db.delete(users).where(sql`email LIKE 'analytics_user_%@example.com'`);
      
      console.log('✅ Seed data cleanup completed');
    } catch (error) {
      console.error('❌ Error cleaning seed data:', error);
      throw error;
    }
  }
}

export const analyticsDataSeeder = new AnalyticsDataSeeder();