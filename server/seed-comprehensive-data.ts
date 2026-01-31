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
} from '@shared/schema';
import { eq, sql } from 'drizzle-orm';

const OWNER_USER_ID = 'platform_owner_1';
const SAMPLE_AUTHORS = [
  { id: 'author_1', firstName: 'Sarah', lastName: 'Mitchell', email: 'sarah.mitchell@bookbridge.com' },
  { id: 'author_2', firstName: 'James', lastName: 'Chen', email: 'james.chen@bookbridge.com' },
  { id: 'author_3', firstName: 'Elena', lastName: 'Rodriguez', email: 'elena.rodriguez@bookbridge.com' },
  { id: 'author_4', firstName: 'Marcus', lastName: 'Williams', email: 'marcus.williams@bookbridge.com' },
  { id: 'author_5', firstName: 'Priya', lastName: 'Sharma', email: 'priya.sharma@bookbridge.com' },
];

const SAMPLE_READERS = [
  { id: 'reader_1', firstName: 'Alex', lastName: 'Thompson', email: 'alex.thompson@email.com' },
  { id: 'reader_2', firstName: 'Jordan', lastName: 'Lee', email: 'jordan.lee@email.com' },
  { id: 'reader_3', firstName: 'Casey', lastName: 'Brown', email: 'casey.brown@email.com' },
  { id: 'reader_4', firstName: 'Morgan', lastName: 'Davis', email: 'morgan.davis@email.com' },
  { id: 'reader_5', firstName: 'Taylor', lastName: 'Wilson', email: 'taylor.wilson@email.com' },
  { id: 'reader_6', firstName: 'Riley', lastName: 'Garcia', email: 'riley.garcia@email.com' },
  { id: 'reader_7', firstName: 'Quinn', lastName: 'Martinez', email: 'quinn.martinez@email.com' },
  { id: 'reader_8', firstName: 'Avery', lastName: 'Johnson', email: 'avery.johnson@email.com' },
];

const BOOK_CATEGORIES = ['Fiction', 'Non-Fiction', 'Science Fiction', 'Romance', 'Mystery', 'Biography', 'Self-Help', 'Fantasy'];
const GENRES = ['Literary Fiction', 'Thriller', 'Historical', 'Contemporary', 'Young Adult', 'Horror', 'Adventure', 'Drama'];

class ComprehensiveSeedManager {
  private createdBookIds: number[] = [];
  private createdChapterIds: number[] = [];
  private createdUserIds: string[] = [];

  async runFullSeed(): Promise<void> {
    console.log('🌱 Starting comprehensive data seeding for BookBridge...\n');
    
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
      // await this.seedMarketplaceContent(); // Table not available
      await this.seedFamilyAccounts();
      await this.seedPhotoStories();
      await this.seedNotifications();
      await this.seedQuotesAndJournals();
      await this.seedActivityLogs();
      
      console.log('\n✅ Comprehensive data seeding completed successfully!');
      console.log('📊 Database is now populated with sample data for all features.');
    } catch (error) {
      console.error('❌ Error during comprehensive seeding:', error);
      throw error;
    }
  }

  private async seedUsers(): Promise<void> {
    console.log('👥 Seeding users...');
    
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
        }).onConflictDoNothing();
        this.createdUserIds.push(user.id);
      } catch (e) {
        console.log(`  User ${user.email} already exists, skipping...`);
      }
    }
    console.log(`  ✓ Created/verified ${allUsers.length} users`);
  }

  private async seedOrganizations(): Promise<void> {
    console.log('🏢 Seeding organizations...');
    
    const orgs = [
      { name: 'Stellar Publishing House', type: 'publisher', slug: 'stellar-publishing', billingEmail: 'billing@stellar-pub.com' },
      { name: 'Indie Authors Collective', type: 'independent_author', slug: 'indie-collective', billingEmail: 'admin@indie-collective.com' },
      { name: 'Literary Dreams Press', type: 'publisher', slug: 'literary-dreams', billingEmail: 'finance@literary-dreams.com' },
    ];

    for (const org of orgs) {
      try {
        await db.insert(organizations).values({
          name: org.name,
          type: org.type,
          slug: org.slug,
          billingEmail: org.billingEmail,
          subscriptionTier: 'professional',
          subscriptionStatus: 'active',
        }).onConflictDoNothing();
      } catch (e) {
        console.log(`  Organization ${org.name} already exists, skipping...`);
      }
    }
    console.log(`  ✓ Created/verified ${orgs.length} organizations`);
  }

  private async seedBooks(): Promise<void> {
    console.log('📚 Seeding books...');
    
    const sampleBooks = [
      { title: 'The Digital Revolution', author: 'Sarah Mitchell', isbn: 'ISBN-001-2024', category: 'Non-Fiction', price: '24.99', status: 'published' },
      { title: 'Whispers of Tomorrow', author: 'James Chen', isbn: 'ISBN-002-2024', category: 'Science Fiction', price: '18.99', status: 'published' },
      { title: 'Hearts Entwined', author: 'Elena Rodriguez', isbn: 'ISBN-003-2024', category: 'Romance', price: '14.99', status: 'published' },
      { title: 'The Mystery of Blackwood Manor', author: 'Marcus Williams', isbn: 'ISBN-004-2024', category: 'Mystery', price: '19.99', status: 'published' },
      { title: 'Journey to Self', author: 'Priya Sharma', isbn: 'ISBN-005-2024', category: 'Self-Help', price: '22.99', status: 'published' },
      { title: 'Echoes of the Past', author: 'Sarah Mitchell', isbn: 'ISBN-006-2024', category: 'Fiction', price: '16.99', status: 'published' },
      { title: 'The Quantum Paradox', author: 'James Chen', isbn: 'ISBN-007-2024', category: 'Science Fiction', price: '21.99', status: 'draft' },
      { title: 'Summer Dreams', author: 'Elena Rodriguez', isbn: 'ISBN-008-2024', category: 'Romance', price: '12.99', status: 'published' },
      { title: 'Code of Honor', author: 'Marcus Williams', isbn: 'ISBN-009-2024', category: 'Thriller', price: '17.99', status: 'under_review' },
      { title: 'Mindful Living', author: 'Priya Sharma', isbn: 'ISBN-010-2024', category: 'Self-Help', price: '25.99', status: 'published' },
      { title: 'The Last Kingdom', author: 'Sarah Mitchell', isbn: 'ISBN-011-2024', category: 'Fantasy', price: '20.99', status: 'published' },
      { title: 'Beyond the Stars', author: 'James Chen', isbn: 'ISBN-012-2024', category: 'Science Fiction', price: '19.99', status: 'published' },
    ];

    for (let i = 0; i < sampleBooks.length; i++) {
      const book = sampleBooks[i];
      const authorIndex = i % SAMPLE_AUTHORS.length;
      
      try {
        const result = await db.insert(books).values({
          isbn: book.isbn,
          title: book.title,
          author: book.author,
          description: `An engaging ${book.category.toLowerCase()} book that captivates readers with its compelling narrative and thought-provoking themes. A must-read for fans of the genre.`,
          category: book.category,
          genre: GENRES[i % GENRES.length],
          price: book.price,
          status: book.status,
          visibility: 'public',
          authorUserId: SAMPLE_AUTHORS[authorIndex].id,
          wordCount: Math.floor(Math.random() * 80000) + 40000,
          totalSales: Math.floor(Math.random() * 500) + 50,
          totalRevenue: String(Math.floor(Math.random() * 5000) + 500),
          averageRating: String((Math.random() * 1.5 + 3.5).toFixed(2)),
          reviewCount: Math.floor(Math.random() * 100) + 10,
          bookViews: Math.floor(Math.random() * 5000) + 500,
          isFeatured: i < 3,
          marketplaceStatus: book.status === 'published' ? 'published' : 'draft',
          publishedAt: book.status === 'published' ? new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) : null,
        }).onConflictDoNothing().returning();
        
        if (result.length > 0) {
          this.createdBookIds.push(result[0].id);
        }
      } catch (e) {
        console.log(`  Book "${book.title}" may already exist, skipping...`);
      }
    }
    console.log(`  ✓ Created/verified ${sampleBooks.length} books`);
  }

  private async seedChapters(): Promise<void> {
    console.log('📖 Seeding chapters...');
    
    const existingBooks = await db.select({ id: books.id, title: books.title }).from(books).limit(10);
    
    for (const book of existingBooks) {
      const chapterCount = Math.floor(Math.random() * 8) + 5;
      
      for (let i = 1; i <= chapterCount; i++) {
        try {
          const result = await db.insert(chapters).values({
            bookId: book.id,
            title: `Chapter ${i}: ${this.getChapterTitle(i)}`,
            content: this.generateChapterContent(i, book.title),
            chapterNumber: i,
            wordCount: Math.floor(Math.random() * 5000) + 2000,
            isPublished: true,
            sourceFormat: 'markdown',
            chapterColor: this.getRandomColor(),
            editingStatus: 'available',
          }).onConflictDoNothing().returning();
          
          if (result.length > 0) {
            this.createdChapterIds.push(result[0].id);
          }
        } catch (e) {
          // Chapter already exists
        }
      }
    }
    console.log(`  ✓ Seeded chapters for ${existingBooks.length} books`);
  }

  private async seedBookSales(): Promise<void> {
    console.log('💰 Seeding book sales...');
    
    const existingBooks = await db.select({ id: books.id, authorUserId: books.authorUserId, price: books.price }).from(books).limit(10);
    
    let salesCount = 0;
    for (const book of existingBooks) {
      if (!book.authorUserId || !book.price) continue;
      
      const numSales = Math.floor(Math.random() * 20) + 5;
      
      for (let i = 0; i < numSales; i++) {
        const buyerId = SAMPLE_READERS[i % SAMPLE_READERS.length].id;
        const salePrice = parseFloat(book.price);
        const platformFee = salePrice * 0.2;
        const authorRevenue = salePrice - platformFee;
        
        try {
          await db.insert(bookSales).values({
            bookId: book.id,
            buyerId,
            sellerId: book.authorUserId,
            salePrice: String(salePrice),
            platformFee: String(platformFee),
            authorRevenue: String(authorRevenue),
            paymentMethod: 'stripe',
            paymentStatus: 'completed',
            transactionId: `txn_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            purchaseDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
          });
          salesCount++;
        } catch (e) {
          // Sale may already exist
        }
      }
    }
    console.log(`  ✓ Created ${salesCount} book sales`);
  }

  private async seedBookReviews(): Promise<void> {
    console.log('⭐ Seeding book reviews...');
    
    const existingBooks = await db.select({ id: books.id }).from(books).limit(10);
    
    const reviewTitles = [
      'Absolutely loved it!', 'Great read', 'Couldn\'t put it down', 'Highly recommended',
      'A masterpiece', 'Well written', 'Engaging story', 'Perfect for the genre',
    ];
    
    let reviewCount = 0;
    for (const book of existingBooks) {
      const numReviews = Math.floor(Math.random() * 5) + 2;
      
      for (let i = 0; i < numReviews; i++) {
        try {
          await db.insert(bookReviews).values({
            bookId: book.id,
            userId: SAMPLE_READERS[i % SAMPLE_READERS.length].id,
            rating: Math.floor(Math.random() * 2) + 4,
            title: reviewTitles[Math.floor(Math.random() * reviewTitles.length)],
            content: 'This book exceeded my expectations. The author has a wonderful way of drawing you into the story and keeping you engaged throughout. Highly recommended for anyone who enjoys this genre.',
            isVerifiedPurchase: true,
            helpfulVotes: Math.floor(Math.random() * 50),
            status: 'published',
          }).onConflictDoNothing();
          reviewCount++;
        } catch (e) {
          // Review may already exist
        }
      }
    }
    console.log(`  ✓ Created ${reviewCount} book reviews`);
  }

  private async seedReadingProgress(): Promise<void> {
    console.log('📊 Seeding reading progress...');
    
    const existingBooks = await db.select({ id: books.id }).from(books).limit(10);
    
    let progressCount = 0;
    for (const reader of SAMPLE_READERS) {
      const booksToRead = existingBooks.slice(0, Math.floor(Math.random() * 5) + 2);
      
      for (const book of booksToRead) {
        try {
          await db.insert(readingProgress).values({
            userId: reader.id,
            bookId: book.id,
            currentChapter: Math.floor(Math.random() * 10) + 1,
            totalChapters: 15,
            currentPage: Math.floor(Math.random() * 200) + 1,
            totalPages: 350,
            progressPercentage: String((Math.random() * 80 + 10).toFixed(2)),
            timeSpent: Math.floor(Math.random() * 7200) + 600,
            readingSpeed: Math.floor(Math.random() * 100) + 200,
            lastReadAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
          }).onConflictDoNothing();
          progressCount++;
        } catch (e) {
          // Progress may already exist
        }
      }
    }
    console.log(`  ✓ Created ${progressCount} reading progress records`);
  }

  private async seedForumContent(): Promise<void> {
    console.log('💬 Seeding forum content...');
    
    const topics = [
      { title: 'Tips for new authors', content: 'What advice would you give to someone just starting their writing journey? I\'d love to hear from experienced authors!' },
      { title: 'Favorite books of 2024', content: 'Let\'s share our favorite reads from this year. Mine was "The Digital Revolution" - absolutely captivating!' },
      { title: 'Writing productivity tips', content: 'How do you stay productive while writing? I struggle with consistency and would appreciate any tips.' },
      { title: 'Book club recommendations', content: 'Looking for active book clubs to join. Any recommendations for mystery/thriller focused clubs?' },
      { title: 'Self-publishing vs traditional', content: 'What are your thoughts on self-publishing versus going the traditional route? Pros and cons?' },
    ];

    for (let i = 0; i < topics.length; i++) {
      const topic = topics[i];
      const authorId = i < SAMPLE_AUTHORS.length ? SAMPLE_AUTHORS[i].id : SAMPLE_READERS[0].id;
      
      try {
        const result = await db.insert(forumPosts).values({
          userId: authorId,
          title: topic.title,
          content: topic.content,
          category: 'general',
          isPinned: i === 0,
          isLocked: false,
          viewCount: Math.floor(Math.random() * 500) + 50,
          replyCount: Math.floor(Math.random() * 20) + 2,
          likeCount: Math.floor(Math.random() * 50) + 5,
        }).returning();

        if (result.length > 0) {
          for (let j = 0; j < 3; j++) {
            await db.insert(forumLikes).values({
              postId: result[0].id,
              userId: SAMPLE_READERS[j % SAMPLE_READERS.length].id,
              isLike: true,
            }).onConflictDoNothing();
          }
        }
      } catch (e) {
        // Post may already exist
      }
    }
    console.log(`  ✓ Created ${topics.length} forum posts with likes`);
  }

  private async seedBookClubs(): Promise<void> {
    console.log('📚 Seeding book clubs...');
    
    const clubs = [
      { name: 'Mystery Lovers Club', description: 'For fans of mystery and thriller novels', genre: 'Mystery' },
      { name: 'Sci-Fi Explorers', description: 'Exploring the universe one book at a time', genre: 'Science Fiction' },
      { name: 'Romance Readers', description: 'A community for romance enthusiasts', genre: 'Romance' },
      { name: 'Literary Fiction Society', description: 'Deep discussions on literary works', genre: 'Literary Fiction' },
    ];

    for (let i = 0; i < clubs.length; i++) {
      const club = clubs[i];
      
      try {
        const result = await db.insert(bookClubs).values({
          name: club.name,
          description: club.description,
          genre: club.genre,
          createdBy: SAMPLE_AUTHORS[i % SAMPLE_AUTHORS.length].id,
          isPublic: true,
          memberCount: Math.floor(Math.random() * 50) + 10,
          maxMembers: 100,
        }).returning();

        if (result.length > 0) {
          for (let j = 0; j < 5; j++) {
            await db.insert(bookClubMemberships).values({
              clubId: result[0].id,
              userId: SAMPLE_READERS[j % SAMPLE_READERS.length].id,
              role: j === 0 ? 'admin' : 'member',
              status: 'active',
            }).onConflictDoNothing();
          }
        }
      } catch (e) {
        // Club may already exist
      }
    }
    console.log(`  ✓ Created ${clubs.length} book clubs with members`);
  }

  private async seedGamificationData(): Promise<void> {
    console.log('🎮 Seeding gamification data...');
    
    for (const author of SAMPLE_AUTHORS) {
      try {
        await db.insert(userWritingStats).values({
          userId: author.id,
          totalWritingTime: Math.floor(Math.random() * 10000) + 1000,
          totalWordsWritten: Math.floor(Math.random() * 100000) + 10000,
          totalSessions: Math.floor(Math.random() * 200) + 20,
          longestSession: Math.floor(Math.random() * 240) + 60,
          currentStreak: Math.floor(Math.random() * 30) + 1,
          longestStreak: Math.floor(Math.random() * 100) + 30,
          totalPoints: Math.floor(Math.random() * 5000) + 500,
          level: Math.floor(Math.random() * 10) + 1,
          experiencePoints: Math.floor(Math.random() * 10000) + 1000,
        }).onConflictDoNothing();
      } catch (e) {
        // Stats may already exist
      }
    }

    for (const user of [...SAMPLE_AUTHORS, ...SAMPLE_READERS]) {
      try {
        await db.insert(collaborativeAchievements).values({
          userId: user.id,
          achievementType: 'word_milestone',
          achievementLevel: Math.floor(Math.random() * 5) + 1,
          title: 'Prolific Writer',
          description: 'Wrote over 10,000 words',
          pointsAwarded: 500,
          badgeColor: this.getRandomColor(),
        }).onConflictDoNothing();
      } catch (e) {
        // Achievement may already exist
      }
    }
    console.log(`  ✓ Created gamification stats and achievements`);
  }

  private async seedCollaborationSessions(): Promise<void> {
    console.log('🤝 Seeding collaboration sessions...');
    
    const existingBooks = await db.select({ id: books.id }).from(books).limit(5);
    
    for (let i = 0; i < 5; i++) {
      try {
        await db.insert(collaborationSessions).values({
          sessionId: `session_${Date.now()}_${i}`,
          bookId: existingBooks[i % existingBooks.length]?.id || null,
          authorId: SAMPLE_AUTHORS[i % SAMPLE_AUTHORS.length].id,
          sessionType: ['writing', 'reading', 'qa', 'discussion'][i % 4],
          title: `Collaboration Session ${i + 1}`,
          description: 'A productive collaboration session for book development',
          isActive: i < 2,
          maxParticipants: 10,
          currentParticipants: Math.floor(Math.random() * 5) + 1,
        });
      } catch (e) {
        // Session may already exist
      }
    }
    console.log(`  ✓ Created 5 collaboration sessions`);
  }

  private async seedLiveSessions(): Promise<void> {
    console.log('🎥 Seeding live sessions...');
    
    const existingBooks = await db.select({ id: books.id }).from(books).limit(3);
    
    const sessions = [
      { title: 'Author Q&A: Writing Tips', description: 'Live Q&A session with bestselling author' },
      { title: 'Book Launch Event', description: 'Join us for an exclusive book launch' },
      { title: 'Writing Workshop', description: 'Interactive workshop for aspiring writers' },
    ];

    for (let i = 0; i < sessions.length; i++) {
      try {
        await db.insert(liveSessions).values({
          authorId: SAMPLE_AUTHORS[i % SAMPLE_AUTHORS.length].id,
          bookId: existingBooks[i % existingBooks.length]?.id || null,
          title: sessions[i].title,
          description: sessions[i].description,
          scheduledAt: new Date(Date.now() + (i + 1) * 7 * 24 * 60 * 60 * 1000),
          duration: 60,
          maxAttendees: 100,
          currentAttendees: Math.floor(Math.random() * 30) + 5,
          status: i === 0 ? 'scheduled' : 'completed',
        });
      } catch (e) {
        // Session may already exist
      }
    }
    console.log(`  ✓ Created ${sessions.length} live sessions`);
  }

  private async seedTags(): Promise<void> {
    console.log('🏷️ Seeding tags...');
    
    const tagNames = [
      'fiction', 'non-fiction', 'romance', 'mystery', 'thriller', 'sci-fi', 'fantasy',
      'self-help', 'biography', 'history', 'adventure', 'young-adult', 'horror',
      'contemporary', 'literary', 'drama', 'action', 'comedy', 'suspense', 'paranormal',
    ];

    for (const name of tagNames) {
      try {
        await db.insert(tags).values({
          name,
          slug: name.toLowerCase().replace(/\s+/g, '-'),
          description: `Books tagged with ${name}`,
          category: 'genre',
          color: this.getRandomColor(),
          usageCount: Math.floor(Math.random() * 100) + 10,
          isSystemTag: true,
          isActive: true,
        }).onConflictDoNothing();
      } catch (e) {
        // Tag may already exist
      }
    }
    console.log(`  ✓ Created ${tagNames.length} tags`);
  }

  private async seedAIConversations(): Promise<void> {
    console.log('🤖 Seeding AI conversations...');
    
    for (let i = 0; i < 5; i++) {
      try {
        const result = await db.insert(aiConversations).values({
          userId: SAMPLE_AUTHORS[i % SAMPLE_AUTHORS.length].id,
          title: `Writing Session ${i + 1}`,
          provider: ['openai', 'anthropic', 'deepseek'][i % 3],
          model: 'gpt-4',
          conversationType: 'writing_assistance',
          isActive: true,
          totalMessages: Math.floor(Math.random() * 20) + 5,
          totalTokens: Math.floor(Math.random() * 5000) + 1000,
        }).returning();

        if (result.length > 0) {
          await db.insert(aiMessages).values({
            conversationId: result[0].id,
            role: 'user',
            content: 'Help me improve this paragraph...',
            tokensUsed: 50,
          });
          await db.insert(aiMessages).values({
            conversationId: result[0].id,
            role: 'assistant',
            content: 'I\'d be happy to help! Here are some suggestions...',
            tokensUsed: 150,
          });
        }
      } catch (e) {
        // Conversation may already exist
      }
    }
    console.log(`  ✓ Created AI conversations and messages`);
  }

  private async seedMarketingCampaigns(): Promise<void> {
    console.log('📣 Seeding marketing campaigns...');
    
    const campaigns = [
      { name: 'Summer Reading Sale', type: 'email', status: 'active' },
      { name: 'New Author Spotlight', type: 'social', status: 'completed' },
      { name: 'Holiday Gift Guide', type: 'email', status: 'scheduled' },
    ];

    for (const campaign of campaigns) {
      try {
        await db.insert(marketingCampaigns).values({
          name: campaign.name,
          type: campaign.type,
          status: campaign.status,
          createdBy: SAMPLE_AUTHORS[0].id,
          subject: `BookBridge: ${campaign.name}`,
          content: `Check out our ${campaign.name.toLowerCase()} with amazing deals!`,
          targetAudience: { segments: ['readers', 'authors'] },
          metrics: { sent: 1000, opened: 450, clicked: 120 },
        });
      } catch (e) {
        // Campaign may already exist
      }
    }
    console.log(`  ✓ Created ${campaigns.length} marketing campaigns`);
  }

  private async seedFamilyAccounts(): Promise<void> {
    console.log('👨‍👩‍👧‍👦 Seeding family accounts...');
    
    try {
      const result = await db.insert(familyAccounts).values({
        ownerId: SAMPLE_READERS[0].id,
        planName: 'Family Premium',
        maxMembers: 5,
        currentMembers: 3,
        sharedAiCredits: 100,
        usedAiCredits: 35,
        status: 'active',
      }).returning();

      if (result.length > 0) {
        for (let i = 1; i <= 2; i++) {
          await db.insert(familyMembers).values({
            familyAccountId: result[0].id,
            userId: SAMPLE_READERS[i].id,
            role: 'member',
            displayName: SAMPLE_READERS[i].firstName,
            isChild: i === 2,
            parentalControls: i === 2 ? { maxReadingTime: 120, contentFilter: 'age-appropriate' } : null,
          }).onConflictDoNothing();
        }
      }
    } catch (e) {
      // Family account may already exist
    }
    console.log(`  ✓ Created family account with members`);
  }

  private async seedPhotoStories(): Promise<void> {
    console.log('📸 Seeding photo stories...');
    
    for (let i = 0; i < 3; i++) {
      try {
        await db.insert(photoStories).values({
          userId: SAMPLE_READERS[i].id,
          title: `My Reading Journey ${i + 1}`,
          description: 'A collection of my favorite reading moments',
          coverImageUrl: '/assets/default-cover.jpg',
          isPublic: true,
          viewCount: Math.floor(Math.random() * 100) + 10,
          likeCount: Math.floor(Math.random() * 30) + 5,
        });
      } catch (e) {
        // Story may already exist
      }
    }
    console.log(`  ✓ Created 3 photo stories`);
  }

  private async seedNotifications(): Promise<void> {
    console.log('🔔 Seeding notifications...');
    
    const allUserIds = [...SAMPLE_AUTHORS.map(a => a.id), ...SAMPLE_READERS.map(r => r.id)];
    
    const notificationTypes = [
      { type: 'achievement', title: 'Achievement Unlocked!', message: 'You earned the "Prolific Writer" badge!' },
      { type: 'book_update', title: 'New Chapter Available', message: 'A new chapter has been published in your reading list.' },
      { type: 'message', title: 'New Message', message: 'You have a new message from another reader.' },
      { type: 'forum_reply', title: 'Forum Reply', message: 'Someone replied to your forum post.' },
    ];

    for (const userId of allUserIds.slice(0, 5)) {
      for (const notification of notificationTypes) {
        try {
          await db.insert(notifications).values({
            id: `notif_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            userId,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            priority: 'normal',
            isRead: Math.random() > 0.5,
          });
        } catch (e) {
          // Notification may already exist
        }
      }
    }
    console.log(`  ✓ Created notifications for users`);
  }

  private async seedQuotesAndJournals(): Promise<void> {
    console.log('📝 Seeding journal entries...');
    
    for (let i = 0; i < 7; i++) {
      try {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        await db.insert(bulletJournalEntries).values({
          userId: SAMPLE_AUTHORS[0].id,
          date: date.toISOString().split('T')[0],
          entryType: ['task', 'note', 'event'][i % 3],
          content: `Journal entry for day ${i + 1}`,
          mood: ['happy', 'focused', 'creative', 'motivated'][i % 4],
          isCompleted: i > 2,
        });
      } catch (e) {
        // Entry may already exist
      }
    }
    console.log(`  ✓ Created journal entries`);
  }

  private async seedActivityLogs(): Promise<void> {
    console.log('📋 Seeding activity logs...');
    
    const actions = ['login', 'book_view', 'chapter_read', 'forum_post', 'achievement_earned', 'book_purchase'];
    const allUserIds = [...SAMPLE_AUTHORS.map(a => a.id), ...SAMPLE_READERS.map(r => r.id)];
    
    for (const userId of allUserIds) {
      for (let i = 0; i < 5; i++) {
        try {
          await db.insert(activityLogs).values({
            userId,
            action: actions[Math.floor(Math.random() * actions.length)],
            details: { timestamp: new Date().toISOString(), source: 'seed' },
          });
        } catch (e) {
          // Log may fail silently
        }
      }
    }
    console.log(`  ✓ Created activity logs`);
  }

  private getChapterTitle(num: number): string {
    const titles = [
      'The Beginning', 'A New Dawn', 'Unexpected Turn', 'The Journey',
      'Crossroads', 'The Revelation', 'Turning Point', 'The Challenge',
      'Resolution', 'New Horizons', 'Final Chapter', 'Epilogue',
    ];
    return titles[(num - 1) % titles.length];
  }

  private generateChapterContent(chapterNum: number, bookTitle: string): string {
    return `# Chapter ${chapterNum}

This is the content for chapter ${chapterNum} of "${bookTitle}". 

## Opening Scene

The story continues with new developments that will captivate readers and keep them engaged throughout this section.

## Main Events

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

## Character Development

The characters in this chapter face new challenges that test their resolve and push them toward growth.

## Conclusion

This chapter ends with a compelling hook that encourages readers to continue to the next section.`;
  }

  private getRandomColor(): string {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}

export async function runComprehensiveSeed(): Promise<void> {
  const seeder = new ComprehensiveSeedManager();
  await seeder.runFullSeed();
}

export const comprehensiveSeedManager = new ComprehensiveSeedManager();
