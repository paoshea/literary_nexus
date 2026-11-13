import { writeNotification } from "./notification-writer";
import { db } from './db';
import {
  users,
  books,
  chapters,
  bookSales,
  bookReviews,
  readingProgress,
  notifications,
  activityLogs,
  forumPosts,
  forumLikes,
  bookClubs,
  bookClubMemberships,
  userWritingStats,
  writingMoodEntries,
  collaborationSessions,
  liveSessions,
  tags,
  aiConversations,
  aiMessages,
  collaborativeAchievements,
  organizations,
  marketingCampaigns,
  familyAccounts,
  familyMembers,
  photoStories,
  bulletJournalEntries,
  readingGoals,
  readingSessions,
} from '@shared/schema';
import { eq, sql, like, or, and, inArray } from 'drizzle-orm';

const SEED_EMAIL_DOMAIN = '@seed.bookbridge.com';
const SEED_ID_PREFIX = 'seed_';
const SEED_ISBN_PREFIX = 'SEED-ISBN-';
const SEED_SLUG_PREFIX = 'seed-';

interface SeedResult {
  created: number;
  skipped: number;
  entity: string;
}

interface SeedSummary {
  success: boolean;
  message: string;
  recordsCreated: Record<string, number>;
  recordsSkipped: Record<string, number>;
  totalCreated: number;
  totalSkipped: number;
}

interface ClearSummary {
  success: boolean;
  message: string;
  recordsDeleted: Record<string, number>;
  totalDeleted: number;
}

const SAMPLE_AUTHORS = [
  { id: `${SEED_ID_PREFIX}author_1`, firstName: 'Sarah', lastName: 'Mitchell', email: `sarah.mitchell${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}author_2`, firstName: 'James', lastName: 'Chen', email: `james.chen${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}author_3`, firstName: 'Elena', lastName: 'Rodriguez', email: `elena.rodriguez${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}author_4`, firstName: 'Marcus', lastName: 'Williams', email: `marcus.williams${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}author_5`, firstName: 'Priya', lastName: 'Sharma', email: `priya.sharma${SEED_EMAIL_DOMAIN}` },
];

const SAMPLE_READERS = [
  { id: `${SEED_ID_PREFIX}reader_1`, firstName: 'Alex', lastName: 'Thompson', email: `alex.thompson${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}reader_2`, firstName: 'Jordan', lastName: 'Lee', email: `jordan.lee${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}reader_3`, firstName: 'Casey', lastName: 'Brown', email: `casey.brown${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}reader_4`, firstName: 'Morgan', lastName: 'Davis', email: `morgan.davis${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}reader_5`, firstName: 'Taylor', lastName: 'Wilson', email: `taylor.wilson${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}reader_6`, firstName: 'Riley', lastName: 'Garcia', email: `riley.garcia${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}reader_7`, firstName: 'Quinn', lastName: 'Martinez', email: `quinn.martinez${SEED_EMAIL_DOMAIN}` },
  { id: `${SEED_ID_PREFIX}reader_8`, firstName: 'Avery', lastName: 'Johnson', email: `avery.johnson${SEED_EMAIL_DOMAIN}` },
];

const BOOK_CATEGORIES = ['Fiction', 'Non-Fiction', 'Science Fiction', 'Romance', 'Mystery', 'Biography', 'Self-Help', 'Fantasy'];

class ComprehensiveSeedManager {
  private createdBookIds: number[] = [];
  private createdChapterIds: number[] = [];
  private createdUserIds: string[] = [];
  private results: SeedResult[] = [];

  async checkSeedDataExists(): Promise<boolean> {
    const seedUsers = await db.select({ id: users.id })
      .from(users)
      .where(like(users.id, `${SEED_ID_PREFIX}%`))
      .limit(1);
    return seedUsers.length > 0;
  }

  async runFullSeed(): Promise<SeedSummary> {
    console.log('🌱 Starting comprehensive data seeding for BookBridge...\n');
    
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot seed database in production environment');
    }

    this.results = [];
    
    try {
      await this.seedUsers();
      await this.seedOrganizations();
      await this.seedBooks();
      await this.seedChapters();
      await this.seedBookSales();
      await this.seedBookReviews();
      await this.seedReadingProgress();
      await this.seedForumContent();
      await this.seedBookClubs();
      await this.seedGamificationData();
      await this.seedCollaborationSessions();
      await this.seedLiveSessions();
      await this.seedTags();
      await this.seedAIConversations();
      await this.seedMarketingCampaigns();
      await this.seedFamilyAccounts();
      await this.seedPhotoStories();
      await this.seedReadingGoalsAndSessions();
      await this.seedNotifications();
      await this.seedQuotesAndJournals();
      await this.seedActivityLogs();
      
      const summary = this.generateSummary();
      console.log('\n✅ Comprehensive data seeding completed successfully!');
      console.log('📊 Database is now populated with sample data for all features.');
      
      return summary;
    } catch (error) {
      console.error('❌ Error during comprehensive seeding:', error);
      throw error;
    }
  }

  private generateSummary(): SeedSummary {
    const recordsCreated: Record<string, number> = {};
    const recordsSkipped: Record<string, number> = {};
    let totalCreated = 0;
    let totalSkipped = 0;

    for (const result of this.results) {
      recordsCreated[result.entity] = result.created;
      recordsSkipped[result.entity] = result.skipped;
      totalCreated += result.created;
      totalSkipped += result.skipped;
    }

    return {
      success: true,
      message: `Seeding completed: ${totalCreated} records created, ${totalSkipped} records skipped (already exist)`,
      recordsCreated,
      recordsSkipped,
      totalCreated,
      totalSkipped,
    };
  }

  private async seedUsers(): Promise<void> {
    console.log('👥 Seeding users...');
    let created = 0;
    let skipped = 0;
    
    const authorUsers = SAMPLE_AUTHORS.map((a, i) => ({
      ...a,
      subscriptionTier: i === 0 ? 'publisher' : i < 3 ? 'self_publisher' : 'author',
      isAuthor: true,
      isFoundingAuthor: i < 2,
      isFoundingReader: false,
      platformRole: 'author',
      totalPoints: Math.floor(Math.random() * 5000) + 1000,
      currentStreak: Math.floor(Math.random() * 30) + 1,
      longestStreak: Math.floor(Math.random() * 100) + 30,
      totalWordsWritten: Math.floor(Math.random() * 100000) + 10000,
    }));

    const readerUsers = SAMPLE_READERS.map((r, i) => ({
      ...r,
      subscriptionTier: i < 2 ? 'reader' : 'free',
      isAuthor: false,
      isFoundingAuthor: false,
      isFoundingReader: i < 3,
      platformRole: 'user',
      totalPoints: Math.floor(Math.random() * 2000) + 100,
      currentStreak: Math.floor(Math.random() * 15) + 1,
      longestStreak: Math.floor(Math.random() * 50) + 10,
      totalWordsWritten: 0,
    }));

    const allUsers = [...authorUsers, ...readerUsers];

    for (const user of allUsers) {
      const existing = await db.select({ id: users.id })
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      
      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await db.insert(users).values({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          subscriptionTier: user.subscriptionTier,
          isAuthor: user.isAuthor,
          isFoundingAuthor: user.isFoundingAuthor,
          isFoundingReader: user.isFoundingReader,
          platformRole: user.platformRole,
          totalPoints: user.totalPoints,
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
          totalWordsWritten: user.totalWordsWritten,
          emailNotifications: true,
          createdAt: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000),
        });
        this.createdUserIds.push(user.id);
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'users', created, skipped });
    console.log(`  ✓ Created ${created} users, skipped ${skipped}`);
  }

  private async seedOrganizations(): Promise<void> {
    console.log('🏢 Seeding organizations...');
    let created = 0;
    let skipped = 0;
    
    const orgs = [
      { name: 'Seed Stellar Publishing', type: 'publisher', slug: `${SEED_SLUG_PREFIX}stellar-publishing`, billingEmail: `billing${SEED_EMAIL_DOMAIN}` },
      { name: 'Seed Indie Collective', type: 'independent_author', slug: `${SEED_SLUG_PREFIX}indie-collective`, billingEmail: `admin${SEED_EMAIL_DOMAIN}` },
      { name: 'Seed Literary Dreams', type: 'publisher', slug: `${SEED_SLUG_PREFIX}literary-dreams`, billingEmail: `finance${SEED_EMAIL_DOMAIN}` },
    ];

    for (const org of orgs) {
      const existing = await db.select({ id: organizations.id })
        .from(organizations)
        .where(eq(organizations.slug, org.slug))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await db.insert(organizations).values({
          name: org.name,
          type: org.type,
          slug: org.slug,
          billingEmail: org.billingEmail,
          subscriptionTier: 'professional',
          subscriptionStatus: 'active',
        });
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'organizations', created, skipped });
    console.log(`  ✓ Created ${created} organizations, skipped ${skipped}`);
  }

  private async seedBooks(): Promise<void> {
    console.log('📚 Seeding books...');
    let created = 0;
    let skipped = 0;
    
    const sampleBooks = [
      { title: 'Seed: The Digital Revolution', author: 'Sarah Mitchell', isbn: `${SEED_ISBN_PREFIX}001`, category: 'Non-Fiction', price: '24.99', status: 'published' },
      { title: 'Seed: Whispers of Tomorrow', author: 'James Chen', isbn: `${SEED_ISBN_PREFIX}002`, category: 'Science Fiction', price: '18.99', status: 'published' },
      { title: 'Seed: Hearts Entwined', author: 'Elena Rodriguez', isbn: `${SEED_ISBN_PREFIX}003`, category: 'Romance', price: '14.99', status: 'published' },
      { title: 'Seed: Mystery of Blackwood', author: 'Marcus Williams', isbn: `${SEED_ISBN_PREFIX}004`, category: 'Mystery', price: '19.99', status: 'published' },
      { title: 'Seed: Journey to Self', author: 'Priya Sharma', isbn: `${SEED_ISBN_PREFIX}005`, category: 'Self-Help', price: '22.99', status: 'published' },
      { title: 'Seed: Echoes of the Past', author: 'Sarah Mitchell', isbn: `${SEED_ISBN_PREFIX}006`, category: 'Fiction', price: '16.99', status: 'published' },
      { title: 'Seed: The Quantum Paradox', author: 'James Chen', isbn: `${SEED_ISBN_PREFIX}007`, category: 'Science Fiction', price: '21.99', status: 'draft' },
      { title: 'Seed: Summer Dreams', author: 'Elena Rodriguez', isbn: `${SEED_ISBN_PREFIX}008`, category: 'Romance', price: '12.99', status: 'published' },
      { title: 'Seed: Code of Honor', author: 'Marcus Williams', isbn: `${SEED_ISBN_PREFIX}009`, category: 'Thriller', price: '17.99', status: 'under_review' },
      { title: 'Seed: Mindful Living', author: 'Priya Sharma', isbn: `${SEED_ISBN_PREFIX}010`, category: 'Self-Help', price: '25.99', status: 'published' },
      { title: 'Seed: The Last Kingdom', author: 'Sarah Mitchell', isbn: `${SEED_ISBN_PREFIX}011`, category: 'Fantasy', price: '20.99', status: 'published' },
      { title: 'Seed: Beyond the Stars', author: 'James Chen', isbn: `${SEED_ISBN_PREFIX}012`, category: 'Science Fiction', price: '19.99', status: 'published' },
    ];

    for (let i = 0; i < sampleBooks.length; i++) {
      const book = sampleBooks[i];
      const authorIndex = i % SAMPLE_AUTHORS.length;
      
      const existing = await db.select({ id: books.id })
        .from(books)
        .where(eq(books.isbn, book.isbn))
        .limit(1);

      if (existing.length > 0) {
        this.createdBookIds.push(existing[0].id);
        skipped++;
        continue;
      }

      try {
        const result = await db.insert(books).values({
          title: book.title,
          authorId: SAMPLE_AUTHORS[authorIndex].id,
          isbn: book.isbn,
          category: book.category,
          genre: BOOK_CATEGORIES[i % BOOK_CATEGORIES.length],
          price: book.price,
          status: book.status,
          description: `A compelling ${book.category.toLowerCase()} book that explores fascinating themes and captivates readers.`,
          totalWordCount: Math.floor(Math.random() * 80000) + 40000,
          publishedAt: book.status === 'published' ? new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) : null,
          createdAt: new Date(Date.now() - Math.random() * 400 * 24 * 60 * 60 * 1000),
        }).returning();
        
        if (result[0]) {
          this.createdBookIds.push(result[0].id);
          created++;
        }
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'books', created, skipped });
    console.log(`  ✓ Created ${created} books, skipped ${skipped}`);
  }

  private async seedChapters(): Promise<void> {
    console.log('📖 Seeding chapters...');
    let created = 0;
    let skipped = 0;

    for (const bookId of this.createdBookIds) {
      const existingChapters = await db.select({ id: chapters.id })
        .from(chapters)
        .where(eq(chapters.bookId, bookId))
        .limit(1);

      if (existingChapters.length > 0) {
        skipped += 5;
        continue;
      }

      const chapterCount = Math.floor(Math.random() * 8) + 5;
      
      for (let i = 1; i <= chapterCount; i++) {
        try {
          const result = await db.insert(chapters).values({
            bookId,
            title: `Chapter ${i}: ${this.generateChapterTitle(i)}`,
            content: this.generateChapterContent(i),
            chapterNumber: i,
            wordCount: Math.floor(Math.random() * 5000) + 2000,
            status: i <= 3 ? 'published' : 'draft',
          }).returning();
          
          if (result[0]) {
            this.createdChapterIds.push(result[0].id);
            created++;
          }
        } catch (e) {
          skipped++;
        }
      }
    }
    
    this.results.push({ entity: 'chapters', created, skipped });
    console.log(`  ✓ Created ${created} chapters, skipped ${skipped}`);
  }

  private async seedBookSales(): Promise<void> {
    console.log('💰 Seeding book sales...');
    let created = 0;
    let skipped = 0;

    for (const bookId of this.createdBookIds.slice(0, 8)) {
      const existingSales = await db.select({ id: bookSales.id })
        .from(bookSales)
        .where(eq(bookSales.bookId, bookId))
        .limit(1);

      if (existingSales.length > 0) {
        skipped += 5;
        continue;
      }

      const salesCount = Math.floor(Math.random() * 10) + 3;
      
      for (let i = 0; i < salesCount; i++) {
        const buyerIndex = Math.floor(Math.random() * SAMPLE_READERS.length);
        try {
          await db.insert(bookSales).values({
            bookId,
            buyerId: SAMPLE_READERS[buyerIndex].id,
            amount: (Math.random() * 20 + 5).toFixed(2),
            currency: 'USD',
            saleType: Math.random() > 0.3 ? 'purchase' : 'subscription',
            status: 'completed',
            createdAt: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000),
          });
          created++;
        } catch (e) {
          skipped++;
        }
      }
    }
    
    this.results.push({ entity: 'bookSales', created, skipped });
    console.log(`  ✓ Created ${created} sales records, skipped ${skipped}`);
  }

  private async seedBookReviews(): Promise<void> {
    console.log('⭐ Seeding book reviews...');
    let created = 0;
    let skipped = 0;

    const reviewTexts = [
      "An absolutely captivating read! Couldn't put it down.",
      "Well-written with compelling characters and an engaging plot.",
      "A thought-provoking book that stays with you long after reading.",
      "The author's unique voice shines through in every chapter.",
      "Highly recommended for fans of this genre.",
      "A masterpiece of storytelling that exceeded my expectations.",
      "Engaging from start to finish with unexpected twists.",
      "Beautifully crafted prose that draws you into the world.",
    ];

    for (const bookId of this.createdBookIds.slice(0, 8)) {
      const existingReviews = await db.select({ id: bookReviews.id })
        .from(bookReviews)
        .where(eq(bookReviews.bookId, bookId))
        .limit(1);

      if (existingReviews.length > 0) {
        skipped += 3;
        continue;
      }

      const reviewCount = Math.floor(Math.random() * 5) + 2;
      
      for (let i = 0; i < reviewCount; i++) {
        const readerIndex = Math.floor(Math.random() * SAMPLE_READERS.length);
        try {
          await db.insert(bookReviews).values({
            bookId,
            userId: SAMPLE_READERS[readerIndex].id,
            rating: Math.floor(Math.random() * 2) + 4,
            content: reviewTexts[Math.floor(Math.random() * reviewTexts.length)],
            isVerifiedPurchase: Math.random() > 0.3,
            helpfulVotes: Math.floor(Math.random() * 50),
            createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
          });
          created++;
        } catch (e) {
          skipped++;
        }
      }
    }
    
    this.results.push({ entity: 'bookReviews', created, skipped });
    console.log(`  ✓ Created ${created} reviews, skipped ${skipped}`);
  }

  private async seedReadingProgress(): Promise<void> {
    console.log('📊 Seeding reading progress...');
    let created = 0;
    let skipped = 0;

    for (const reader of SAMPLE_READERS.slice(0, 6)) {
      const booksToRead = this.createdBookIds.slice(0, Math.floor(Math.random() * 4) + 2);
      
      for (const bookId of booksToRead) {
        const existing = await db.select({ id: readingProgress.id })
          .from(readingProgress)
          .where(and(eq(readingProgress.userId, reader.id), eq(readingProgress.bookId, bookId)))
          .limit(1);

        if (existing.length > 0) {
          skipped++;
          continue;
        }

        try {
          await db.insert(readingProgress).values({
            userId: reader.id,
            bookId,
            currentChapter: Math.floor(Math.random() * 5) + 1,
            percentComplete: Math.floor(Math.random() * 100),
            lastReadAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
          });
          created++;
        } catch (e) {
          skipped++;
        }
      }
    }
    
    this.results.push({ entity: 'readingProgress', created, skipped });
    console.log(`  ✓ Created ${created} reading progress records, skipped ${skipped}`);
  }

  private async seedForumContent(): Promise<void> {
    console.log('💬 Seeding forum content...');
    let created = 0;
    let skipped = 0;

    const forumTopics = [
      { title: 'Seed: Best writing tips for new authors', category: 'writing' },
      { title: 'Seed: Favorite books of 2024', category: 'recommendations' },
      { title: 'Seed: How to overcome writer\'s block', category: 'writing' },
      { title: 'Seed: Book club discussion: The Digital Revolution', category: 'discussion' },
      { title: 'Seed: Self-publishing vs traditional publishing', category: 'publishing' },
      { title: 'Seed: Character development techniques', category: 'writing' },
    ];

    for (let i = 0; i < forumTopics.length; i++) {
      const topic = forumTopics[i];
      const authorIndex = i % SAMPLE_AUTHORS.length;
      
      const existing = await db.select({ id: forumPosts.id })
        .from(forumPosts)
        .where(eq(forumPosts.title, topic.title))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        const result = await db.insert(forumPosts).values({
          authorId: SAMPLE_AUTHORS[authorIndex].id,
          title: topic.title,
          content: `This is a discussion about ${topic.title.toLowerCase().replace('seed: ', '')}. Share your thoughts and experiences!`,
          category: topic.category,
          viewCount: Math.floor(Math.random() * 500) + 50,
          isSticky: i === 0,
          createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000),
        }).returning();

        if (result[0]) {
          const readerIndex = Math.floor(Math.random() * SAMPLE_READERS.length);
          await db.insert(forumLikes).values({
            postId: result[0].id,
            userId: SAMPLE_READERS[readerIndex].id,
          }).onConflictDoNothing();
        }
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'forumPosts', created, skipped });
    console.log(`  ✓ Created ${created} forum posts, skipped ${skipped}`);
  }

  private async seedBookClubs(): Promise<void> {
    console.log('📚 Seeding book clubs...');
    let created = 0;
    let skipped = 0;

    const clubs = [
      { name: 'Seed: Science Fiction Enthusiasts', description: 'A club for lovers of science fiction literature', genre: 'Science Fiction' },
      { name: 'Seed: Romance Readers United', description: 'Discussing the best romance novels together', genre: 'Romance' },
      { name: 'Seed: Mystery Solvers Club', description: 'For those who love a good mystery', genre: 'Mystery' },
      { name: 'Seed: Literary Fiction Society', description: 'Exploring literary fiction and its depths', genre: 'Literary Fiction' },
    ];

    for (let i = 0; i < clubs.length; i++) {
      const club = clubs[i];
      const ownerIndex = i % SAMPLE_AUTHORS.length;

      const existing = await db.select({ id: bookClubs.id })
        .from(bookClubs)
        .where(eq(bookClubs.name, club.name))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        const result = await db.insert(bookClubs).values({
          name: club.name,
          description: club.description,
          ownerId: SAMPLE_AUTHORS[ownerIndex].id,
          genre: club.genre,
          isPublic: true,
          memberCount: Math.floor(Math.random() * 50) + 10,
          createdAt: new Date(Date.now() - Math.random() * 120 * 24 * 60 * 60 * 1000),
        }).returning();

        if (result[0]) {
          for (let j = 0; j < 3; j++) {
            const memberIndex = (i + j) % SAMPLE_READERS.length;
            await db.insert(bookClubMemberships).values({
              clubId: result[0].id,
              userId: SAMPLE_READERS[memberIndex].id,
              role: j === 0 ? 'moderator' : 'member',
              joinedAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000),
            }).onConflictDoNothing();
          }
        }
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'bookClubs', created, skipped });
    console.log(`  ✓ Created ${created} book clubs, skipped ${skipped}`);
  }

  private async seedGamificationData(): Promise<void> {
    console.log('🎮 Seeding gamification data...');
    let created = 0;
    let skipped = 0;

    for (const author of SAMPLE_AUTHORS) {
      const existing = await db.select({ id: userWritingStats.id })
        .from(userWritingStats)
        .where(eq(userWritingStats.userId, author.id))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await db.insert(userWritingStats).values({
          userId: author.id,
          dailyWordCount: Math.floor(Math.random() * 2000) + 500,
          weeklyWordCount: Math.floor(Math.random() * 10000) + 3000,
          monthlyWordCount: Math.floor(Math.random() * 40000) + 10000,
          totalWordCount: Math.floor(Math.random() * 100000) + 20000,
          currentStreak: Math.floor(Math.random() * 30) + 1,
          longestStreak: Math.floor(Math.random() * 100) + 30,
          lastWritingDate: new Date(),
        });
        created++;

        await db.insert(writingMoodEntries).values({
          userId: author.id,
          mood: ['focused', 'creative', 'inspired', 'productive'][Math.floor(Math.random() * 4)],
          wordCount: Math.floor(Math.random() * 2000) + 500,
          notes: 'Great writing session today!',
          createdAt: new Date(),
        }).onConflictDoNothing();
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'gamification', created, skipped });
    console.log(`  ✓ Created ${created} gamification records, skipped ${skipped}`);
  }

  private async seedCollaborationSessions(): Promise<void> {
    console.log('🤝 Seeding collaboration sessions...');
    let created = 0;
    let skipped = 0;

    const sessions = [
      { title: 'Seed: Chapter 5 Collaboration', type: 'editing' },
      { title: 'Seed: Plot Development Session', type: 'brainstorming' },
      { title: 'Seed: Character Review', type: 'review' },
    ];

    for (let i = 0; i < sessions.length; i++) {
      const session = sessions[i];
      const bookId = this.createdBookIds[i % this.createdBookIds.length];
      
      if (!bookId) continue;

      const existing = await db.select({ id: collaborationSessions.id })
        .from(collaborationSessions)
        .where(eq(collaborationSessions.title, session.title))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await db.insert(collaborationSessions).values({
          bookId,
          title: session.title,
          status: 'active',
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        });
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'collaborationSessions', created, skipped });
    console.log(`  ✓ Created ${created} collaboration sessions, skipped ${skipped}`);
  }

  private async seedLiveSessions(): Promise<void> {
    console.log('🎥 Seeding live sessions...');
    let created = 0;
    let skipped = 0;

    const liveSessionData = [
      { title: 'Seed: Writing Workshop - Character Development', type: 'workshop' },
      { title: 'Seed: Author Q&A with Sarah Mitchell', type: 'qa' },
      { title: 'Seed: Live Reading: Whispers of Tomorrow', type: 'reading' },
    ];

    for (let i = 0; i < liveSessionData.length; i++) {
      const sessionData = liveSessionData[i];
      const hostIndex = i % SAMPLE_AUTHORS.length;
      
      const existing = await db.select({ id: liveSessions.id })
        .from(liveSessions)
        .where(eq(liveSessions.title, sessionData.title))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await db.insert(liveSessions).values({
          authorId: SAMPLE_AUTHORS[hostIndex].id,
          title: sessionData.title,
          description: `Join us for this exciting ${sessionData.type} session!`,
          scheduledAt: new Date(Date.now() + (i + 1) * 7 * 24 * 60 * 60 * 1000),
          status: 'scheduled',
          maxAttendees: Math.floor(Math.random() * 50) + 20,
        });
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'liveSessions', created, skipped });
    console.log(`  ✓ Created ${created} live sessions, skipped ${skipped}`);
  }

  private async seedTags(): Promise<void> {
    console.log('🏷️ Seeding tags...');
    let created = 0;
    let skipped = 0;

    const tagNames = [
      'seed-bestseller', 'seed-new-release', 'seed-award-winner',
      'seed-staff-pick', 'seed-trending', 'seed-classic',
      'seed-must-read', 'seed-hidden-gem'
    ];

    for (const tagName of tagNames) {
      const existing = await db.select({ id: tags.id })
        .from(tags)
        .where(eq(tags.name, tagName))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await db.insert(tags).values({
          name: tagName,
          category: 'book',
          color: this.getRandomColor(),
          usageCount: Math.floor(Math.random() * 100) + 10,
        });
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'tags', created, skipped });
    console.log(`  ✓ Created ${created} tags, skipped ${skipped}`);
  }

  private async seedAIConversations(): Promise<void> {
    console.log('🤖 Seeding AI conversations...');
    let created = 0;
    let skipped = 0;

    for (let i = 0; i < 3; i++) {
      const authorIndex = i % SAMPLE_AUTHORS.length;
      const title = `Seed: Writing Assistant Session ${i + 1}`;
      
      const existing = await db.select({ id: aiConversations.id })
        .from(aiConversations)
        .where(eq(aiConversations.title, title))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        const result = await db.insert(aiConversations).values({
          userId: SAMPLE_AUTHORS[authorIndex].id,
          title,
          context: 'writing_assistant',
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        }).returning();

        if (result[0]) {
          await db.insert(aiMessages).values([
            {
              conversationId: result[0].id,
              role: 'user',
              content: 'Help me improve my opening paragraph',
              createdAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
            },
            {
              conversationId: result[0].id,
              role: 'assistant',
              content: 'I\'d be happy to help! Please share your opening paragraph and I\'ll provide suggestions.',
              createdAt: new Date(),
            },
          ]);
        }
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'aiConversations', created, skipped });
    console.log(`  ✓ Created ${created} AI conversations, skipped ${skipped}`);
  }

  private async seedMarketingCampaigns(): Promise<void> {
    console.log('📣 Seeding marketing campaigns...');
    let created = 0;
    let skipped = 0;

    const campaigns = [
      { name: 'Seed: Summer Reading Promotion', type: 'seasonal' },
      { name: 'Seed: New Author Spotlight', type: 'promotional' },
      { name: 'Seed: Holiday Book Bundle', type: 'bundle' },
    ];

    for (let i = 0; i < campaigns.length; i++) {
      const campaign = campaigns[i];
      
      const existing = await db.select({ id: marketingCampaigns.id })
        .from(marketingCampaigns)
        .where(eq(marketingCampaigns.name, campaign.name))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await db.insert(marketingCampaigns).values({
          name: campaign.name,
          type: campaign.type,
          status: i === 0 ? 'active' : 'scheduled',
          startDate: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + (i + 1) * 30 * 24 * 60 * 60 * 1000),
          budget: (Math.random() * 5000 + 1000).toFixed(2),
        });
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'marketingCampaigns', created, skipped });
    console.log(`  ✓ Created ${created} marketing campaigns, skipped ${skipped}`);
  }

  private async seedFamilyAccounts(): Promise<void> {
    console.log('👨‍👩‍👧‍👦 Seeding family accounts...');
    let created = 0;
    let skipped = 0;

    const parentId = SAMPLE_READERS[0].id;
    const familyName = 'Seed: Thompson Family';
    
    const existing = await db.select({ id: familyAccounts.id })
      .from(familyAccounts)
      .where(eq(familyAccounts.name, familyName))
      .limit(1);

    if (existing.length > 0) {
      this.results.push({ entity: 'familyAccounts', created: 0, skipped: 1 });
      console.log(`  ✓ Created 0 family accounts, skipped 1`);
      return;
    }

    try {
      const result = await db.insert(familyAccounts).values({
        name: familyName,
        ownerId: parentId,
        maxMembers: 5,
        sharedCredits: 100,
        createdAt: new Date(),
      }).returning();

      if (result[0]) {
        await db.insert(familyMembers).values([
          {
            familyId: result[0].id,
            userId: SAMPLE_READERS[1].id,
            role: 'parent',
          },
          {
            familyId: result[0].id,
            userId: SAMPLE_READERS[2].id,
            role: 'child',
          },
        ]).onConflictDoNothing();
      }
      created++;
    } catch (e) {
      skipped++;
    }
    
    this.results.push({ entity: 'familyAccounts', created, skipped });
    console.log(`  ✓ Created ${created} family accounts, skipped ${skipped}`);
  }

  private async seedPhotoStories(): Promise<void> {
    console.log('📸 Seeding photo stories...');
    let created = 0;
    let skipped = 0;

    const stories = [
      { title: 'Seed: Behind the Scenes of My New Novel', description: 'A glimpse into my writing process' },
      { title: 'Seed: Book Launch Event Photos', description: 'Celebrating the release of my latest book' },
    ];

    for (let i = 0; i < stories.length; i++) {
      const story = stories[i];
      const authorIndex = i % SAMPLE_AUTHORS.length;
      
      const existing = await db.select({ id: photoStories.id })
        .from(photoStories)
        .where(eq(photoStories.title, story.title))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await db.insert(photoStories).values({
          userId: SAMPLE_AUTHORS[authorIndex].id,
          title: story.title,
          description: story.description,
          template: 'modern',
          status: 'published',
          createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000),
        });
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'photoStories', created, skipped });
    console.log(`  ✓ Created ${created} photo stories, skipped ${skipped}`);
  }

  private async seedReadingGoalsAndSessions(): Promise<void> {
    console.log('📚 Seeding reading goals and sessions...');
    let goalsCreated = 0;
    let goalsSkipped = 0;
    let sessionsCreated = 0;
    let sessionsSkipped = 0;

    const goalTypes = ['books', 'pages', 'time', 'streak'] as const;
    const moods = ['excited', 'engaged', 'neutral', 'tired', 'distracted'] as const;

    // Seed reading goals for readers
    for (const reader of SAMPLE_READERS) {
      const goalTitle = `Seed: Monthly Reading Goal for ${reader.firstName}`;
      
      const existing = await db.select({ id: readingGoals.id })
        .from(readingGoals)
        .where(eq(readingGoals.title, goalTitle))
        .limit(1);

      if (existing.length > 0) {
        goalsSkipped++;
      } else {
        try {
          const goalType = goalTypes[Math.floor(Math.random() * goalTypes.length)];
          const targetValue = goalType === 'books' ? Math.floor(Math.random() * 5) + 1 :
                             goalType === 'pages' ? Math.floor(Math.random() * 200) + 50 :
                             goalType === 'time' ? Math.floor(Math.random() * 30) + 10 :
                             Math.floor(Math.random() * 14) + 7;
          
          await db.insert(readingGoals).values({
            userId: reader.id,
            title: goalTitle,
            description: `Seed goal: Read more this month`,
            type: goalType,
            targetValue,
            currentProgress: Math.floor(targetValue * Math.random() * 0.8),
            deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            status: 'active',
            createdAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
          });
          goalsCreated++;
        } catch (e) {
          goalsSkipped++;
        }
      }

      // Seed reading sessions for each reader (only if we have seed books)
      if (this.createdBookIds.length > 0) {
        for (let i = 0; i < Math.min(3, this.createdBookIds.length); i++) {
          const sessionDate = new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000);
          
          try {
            await db.insert(readingSessions).values({
              userId: reader.id,
              bookId: this.createdBookIds[i % this.createdBookIds.length],
              pagesRead: Math.floor(Math.random() * 50) + 10,
              duration: Math.floor(Math.random() * 3600) + 900, // 15-75 minutes in seconds
              sessionStart: sessionDate,
              createdAt: sessionDate,
            });
            sessionsCreated++;
          } catch (e) {
            sessionsSkipped++;
          }
        }
      }
    }
    
    this.results.push({ entity: 'readingGoals', created: goalsCreated, skipped: goalsSkipped });
    this.results.push({ entity: 'readingSessions', created: sessionsCreated, skipped: sessionsSkipped });
    console.log(`  ✓ Created ${goalsCreated} reading goals, skipped ${goalsSkipped}`);
    console.log(`  ✓ Created ${sessionsCreated} reading sessions, skipped ${sessionsSkipped}`);
  }

  private async seedNotifications(): Promise<void> {
    console.log('🔔 Seeding notifications...');
    let created = 0;
    let skipped = 0;

    const notificationTypes = [
      { type: 'new_follower', title: 'New Follower', message: 'You have a new follower!' },
      { type: 'book_published', title: 'Book Published', message: 'Your book has been published successfully.' },
      { type: 'review_received', title: 'New Review', message: 'Someone left a review on your book.' },
      { type: 'achievement_unlocked', title: 'Achievement Unlocked', message: 'Congratulations! You\'ve earned a new badge.' },
    ];

    const allSeedUsers = [...SAMPLE_AUTHORS, ...SAMPLE_READERS];

    for (const user of allSeedUsers.slice(0, 8)) {
      for (let i = 0; i < 2; i++) {
        const notif = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
        
        try {
          await writeNotification(db, {
            userId: user.id,
            type: notif.type,
            title: `Seed: ${notif.title}`,
            message: notif.message,
            isRead: Math.random() > 0.5,
            createdAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
          });
          created++;
        } catch (e) {
          skipped++;
        }
      }
    }
    
    this.results.push({ entity: 'notifications', created, skipped });
    console.log(`  ✓ Created ${created} notifications, skipped ${skipped}`);
  }

  private async seedQuotesAndJournals(): Promise<void> {
    console.log('📝 Seeding journal entries...');
    let created = 0;
    let skipped = 0;

    for (let i = 0; i < 3; i++) {
      const authorIndex = i % SAMPLE_AUTHORS.length;
      const seedContent = `[SEED] Daily Writing Reflection ${i + 1}: Today I made significant progress on my manuscript. The characters are really coming to life!`;
      const entryDate = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const existing = await db.select({ id: bulletJournalEntries.id })
        .from(bulletJournalEntries)
        .where(and(
          eq(bulletJournalEntries.userId, SAMPLE_AUTHORS[authorIndex].id),
          like(bulletJournalEntries.content, '[SEED]%')
        ))
        .limit(1);

      if (existing.length > 0) {
        skipped++;
        continue;
      }

      try {
        await db.insert(bulletJournalEntries).values({
          userId: SAMPLE_AUTHORS[authorIndex].id,
          content: seedContent,
          entryType: 'note',
          entryDate,
          mood: 'productive',
          createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
        });
        created++;
      } catch (e) {
        skipped++;
      }
    }
    
    this.results.push({ entity: 'journalEntries', created, skipped });
    console.log(`  ✓ Created ${created} journal entries, skipped ${skipped}`);
  }

  private async seedActivityLogs(): Promise<void> {
    console.log('📋 Seeding activity logs...');
    let created = 0;
    let skipped = 0;

    const activityTypes = ['write', 'read', 'login', 'comment', 'like', 'share'];
    const allSeedUsers = [...SAMPLE_AUTHORS, ...SAMPLE_READERS];

    for (const user of allSeedUsers.slice(0, 8)) {
      for (let i = 0; i < 3; i++) {
        try {
          await db.insert(activityLogs).values({
            userId: user.id,
            activityType: activityTypes[Math.floor(Math.random() * activityTypes.length)],
            entityType: 'book',
            entityId: this.createdBookIds[Math.floor(Math.random() * Math.min(this.createdBookIds.length, 5))] || 1,
            value: Math.floor(Math.random() * 1000) + 100,
            metadata: { source: 'seed_data', seedVersion: '1.0' },
            createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
          });
          created++;
        } catch (e) {
          skipped++;
        }
      }
    }
    
    this.results.push({ entity: 'activityLogs', created, skipped });
    console.log(`  ✓ Created ${created} activity logs, skipped ${skipped}`);
  }

  private generateChapterTitle(chapterNum: number): string {
    const titles = [
      'The Beginning', 'Rising Action', 'The Discovery', 'Turning Point',
      'The Challenge', 'New Horizons', 'The Revelation', 'Climax',
      'Resolution', 'Epilogue', 'First Steps', 'Unexpected Allies'
    ];
    return titles[chapterNum % titles.length];
  }

  private generateChapterContent(chapterNum: number): string {
    return `# Chapter ${chapterNum}

This is the content for chapter ${chapterNum}. It contains engaging narrative that draws readers into the story.

## Section 1

The characters in this chapter face new challenges that test their resolve and push them toward growth.

## Conclusion

This chapter ends with a compelling hook that encourages readers to continue to the next section.`;
  }

  private getRandomColor(): string {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}

export async function clearSeedData(): Promise<ClearSummary> {
  console.log('🧹 Starting seed data cleanup...\n');
  
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Cannot clear seed data in production environment');
  }

  const recordsDeleted: Record<string, number> = {};
  let totalDeleted = 0;

  try {
    const seedUserIds = await db.select({ id: users.id })
      .from(users)
      .where(like(users.id, `${SEED_ID_PREFIX}%`));
    
    const userIdList = seedUserIds.map((u: { id: string }) => u.id);

    if (userIdList.length === 0) {
      return {
        success: true,
        message: 'No seed data found to delete',
        recordsDeleted: {},
        totalDeleted: 0,
      };
    }

    const seedBookIds = await db.select({ id: books.id })
      .from(books)
      .where(like(books.isbn, `${SEED_ISBN_PREFIX}%`));
    
    const bookIdList = seedBookIds.map((b: { id: number }) => b.id);

    console.log('🔄 Deleting activity logs...');
    const activityResult = await db.delete(activityLogs)
      .where(inArray(activityLogs.userId, userIdList));
    recordsDeleted['activityLogs'] = activityResult.rowCount || 0;
    totalDeleted += recordsDeleted['activityLogs'];

    console.log('🔄 Deleting notifications...');
    const notifResult = await db.delete(notifications)
      .where(or(
        inArray(notifications.userId, userIdList),
        like(notifications.title, 'Seed:%')
      ));
    recordsDeleted['notifications'] = notifResult.rowCount || 0;
    totalDeleted += recordsDeleted['notifications'];

    console.log('🔄 Deleting journal entries...');
    const journalResult = await db.delete(bulletJournalEntries)
      .where(or(
        inArray(bulletJournalEntries.userId, userIdList),
        like(bulletJournalEntries.content, '[SEED]%')
      ));
    recordsDeleted['journalEntries'] = journalResult.rowCount || 0;
    totalDeleted += recordsDeleted['journalEntries'];

    console.log('🔄 Deleting photo stories...');
    const photoResult = await db.delete(photoStories)
      .where(or(
        inArray(photoStories.userId, userIdList),
        like(photoStories.title, 'Seed:%')
      ));
    recordsDeleted['photoStories'] = photoResult.rowCount || 0;
    totalDeleted += recordsDeleted['photoStories'];

    console.log('🔄 Deleting reading goals...');
    const goalsResult = await db.delete(readingGoals)
      .where(or(
        inArray(readingGoals.userId, userIdList),
        like(readingGoals.title, 'Seed:%')
      ));
    recordsDeleted['readingGoals'] = goalsResult.rowCount || 0;
    totalDeleted += recordsDeleted['readingGoals'];

    console.log('🔄 Deleting reading sessions...');
    const sessionsResult = await db.delete(readingSessions)
      .where(inArray(readingSessions.userId, userIdList));
    recordsDeleted['readingSessions'] = sessionsResult.rowCount || 0;
    totalDeleted += recordsDeleted['readingSessions'];

    console.log('🔄 Deleting family data...');
    const familyAccountIds = await db.select({ id: familyAccounts.id })
      .from(familyAccounts)
      .where(like(familyAccounts.name, 'Seed:%'));
    
    if (familyAccountIds.length > 0) {
      await db.delete(familyMembers)
        .where(inArray(familyMembers.familyId, familyAccountIds.map((f: { id: number }) => f.id)));
      const familyResult = await db.delete(familyAccounts)
        .where(inArray(familyAccounts.id, familyAccountIds.map((f: { id: number }) => f.id)));
      recordsDeleted['familyAccounts'] = familyResult.rowCount || 0;
    } else {
      recordsDeleted['familyAccounts'] = 0;
    }
    totalDeleted += recordsDeleted['familyAccounts'];

    console.log('🔄 Deleting marketing campaigns...');
    const marketingResult = await db.delete(marketingCampaigns)
      .where(like(marketingCampaigns.name, 'Seed:%'));
    recordsDeleted['marketingCampaigns'] = marketingResult.rowCount || 0;
    totalDeleted += recordsDeleted['marketingCampaigns'];

    console.log('🔄 Deleting AI conversations...');
    const aiConvIds = await db.select({ id: aiConversations.id })
      .from(aiConversations)
      .where(like(aiConversations.title, 'Seed:%'));
    
    if (aiConvIds.length > 0) {
      await db.delete(aiMessages)
        .where(inArray(aiMessages.conversationId, aiConvIds.map((c: { id: number }) => c.id)));
      const aiResult = await db.delete(aiConversations)
        .where(inArray(aiConversations.id, aiConvIds.map((c: { id: number }) => c.id)));
      recordsDeleted['aiConversations'] = aiResult.rowCount || 0;
    } else {
      recordsDeleted['aiConversations'] = 0;
    }
    totalDeleted += recordsDeleted['aiConversations'];

    console.log('🔄 Deleting tags...');
    const tagsResult = await db.delete(tags)
      .where(like(tags.name, 'seed-%'));
    recordsDeleted['tags'] = tagsResult.rowCount || 0;
    totalDeleted += recordsDeleted['tags'];

    console.log('🔄 Deleting live sessions...');
    const liveResult = await db.delete(liveSessions)
      .where(or(
        inArray(liveSessions.authorId, userIdList),
        like(liveSessions.title, 'Seed:%')
      ));
    recordsDeleted['liveSessions'] = liveResult.rowCount || 0;
    totalDeleted += recordsDeleted['liveSessions'];

    console.log('🔄 Deleting collaboration sessions...');
    const collabResult = await db.delete(collaborationSessions)
      .where(like(collaborationSessions.title, 'Seed:%'));
    recordsDeleted['collaborationSessions'] = collabResult.rowCount || 0;
    totalDeleted += recordsDeleted['collaborationSessions'];

    console.log('🔄 Deleting gamification data...');
    const statsResult = await db.delete(userWritingStats)
      .where(inArray(userWritingStats.userId, userIdList));
    recordsDeleted['writingStats'] = statsResult.rowCount || 0;
    totalDeleted += recordsDeleted['writingStats'];

    const moodResult = await db.delete(writingMoodEntries)
      .where(inArray(writingMoodEntries.userId, userIdList));
    recordsDeleted['moodEntries'] = moodResult.rowCount || 0;
    totalDeleted += recordsDeleted['moodEntries'];

    console.log('🔄 Deleting book club data...');
    const clubIds = await db.select({ id: bookClubs.id })
      .from(bookClubs)
      .where(like(bookClubs.name, 'Seed:%'));
    
    if (clubIds.length > 0) {
      await db.delete(bookClubMemberships)
        .where(inArray(bookClubMemberships.clubId, clubIds.map((c: { id: number }) => c.id)));
      const clubResult = await db.delete(bookClubs)
        .where(inArray(bookClubs.id, clubIds.map((c: { id: number }) => c.id)));
      recordsDeleted['bookClubs'] = clubResult.rowCount || 0;
    } else {
      recordsDeleted['bookClubs'] = 0;
    }
    totalDeleted += recordsDeleted['bookClubs'];

    console.log('🔄 Deleting forum content...');
    const forumIds = await db.select({ id: forumPosts.id })
      .from(forumPosts)
      .where(like(forumPosts.title, 'Seed:%'));
    
    if (forumIds.length > 0) {
      await db.delete(forumLikes)
        .where(inArray(forumLikes.postId, forumIds.map((f: { id: number }) => f.id)));
      const forumResult = await db.delete(forumPosts)
        .where(inArray(forumPosts.id, forumIds.map((f: { id: number }) => f.id)));
      recordsDeleted['forumPosts'] = forumResult.rowCount || 0;
    } else {
      recordsDeleted['forumPosts'] = 0;
    }
    totalDeleted += recordsDeleted['forumPosts'];

    console.log('🔄 Deleting reading progress...');
    const progressResult = await db.delete(readingProgress)
      .where(inArray(readingProgress.userId, userIdList));
    recordsDeleted['readingProgress'] = progressResult.rowCount || 0;
    totalDeleted += recordsDeleted['readingProgress'];

    console.log('🔄 Deleting reviews...');
    const reviewsResult = await db.delete(bookReviews)
      .where(inArray(bookReviews.userId, userIdList));
    recordsDeleted['bookReviews'] = reviewsResult.rowCount || 0;
    totalDeleted += recordsDeleted['bookReviews'];

    console.log('🔄 Deleting sales...');
    const salesResult = await db.delete(bookSales)
      .where(inArray(bookSales.buyerId, userIdList));
    recordsDeleted['bookSales'] = salesResult.rowCount || 0;
    totalDeleted += recordsDeleted['bookSales'];

    if (bookIdList.length > 0) {
      console.log('🔄 Deleting chapters...');
      const chaptersResult = await db.delete(chapters)
        .where(inArray(chapters.bookId, bookIdList));
      recordsDeleted['chapters'] = chaptersResult.rowCount || 0;
      totalDeleted += recordsDeleted['chapters'];

      console.log('🔄 Deleting books...');
      const booksResult = await db.delete(books)
        .where(inArray(books.id, bookIdList));
      recordsDeleted['books'] = booksResult.rowCount || 0;
      totalDeleted += recordsDeleted['books'];
    }

    console.log('🔄 Deleting organizations...');
    const orgsResult = await db.delete(organizations)
      .where(like(organizations.slug, `${SEED_SLUG_PREFIX}%`));
    recordsDeleted['organizations'] = orgsResult.rowCount || 0;
    totalDeleted += recordsDeleted['organizations'];

    console.log('🔄 Deleting users...');
    const usersResult = await db.delete(users)
      .where(inArray(users.id, userIdList));
    recordsDeleted['users'] = usersResult.rowCount || 0;
    totalDeleted += recordsDeleted['users'];

    console.log('\n✅ Seed data cleanup completed successfully!');
    
    return {
      success: true,
      message: `Successfully deleted ${totalDeleted} seed records`,
      recordsDeleted,
      totalDeleted,
    };
  } catch (error) {
    console.error('❌ Error during seed data cleanup:', error);
    throw error;
  }
}

export async function runComprehensiveSeed(): Promise<SeedSummary> {
  const seeder = new ComprehensiveSeedManager();
  return await seeder.runFullSeed();
}

export async function checkSeedStatus(): Promise<{ 
  hasSeedData: boolean; 
  seedUsersCount: number;
  seedBooksCount: number;
  seedOrganizationsCount: number;
}> {
  const seedUsers = await db.select({ id: users.id })
    .from(users)
    .where(like(users.id, `${SEED_ID_PREFIX}%`));
  
  const seedBooks = await db.select({ id: books.id })
    .from(books)
    .where(like(books.isbn, `${SEED_ISBN_PREFIX}%`));
  
  const seedOrgs = await db.select({ id: organizations.id })
    .from(organizations)
    .where(like(organizations.slug, `${SEED_SLUG_PREFIX}%`));
  
  return {
    hasSeedData: seedUsers.length > 0 || seedBooks.length > 0 || seedOrgs.length > 0,
    seedUsersCount: seedUsers.length,
    seedBooksCount: seedBooks.length,
    seedOrganizationsCount: seedOrgs.length,
  };
}

export const comprehensiveSeedManager = new ComprehensiveSeedManager();
