import { storage } from "./storage";
import { UsageLimitService } from "./usageLimits";

export interface SelfPublishingLimits {
  canPublish: boolean;
  remainingBooks: number;
  currentTier: string;
  totalPublished: number;
  monthlyLimit: number;
  message?: string;
}

export interface PublishingAnalytics {
  totalBooks: number;
  totalReaders: number;
  monthlyRevenue: number;
  averageRating: number;
  totalDownloads: number;
  readerEngagement: number;
  topGenres: Array<{ genre: string; count: number }>;
  monthlyStats: Array<{ month: string; books: number; revenue: number }>;
}

export class SelfPublishingService {
  
  /**
   * Check if user can publish books based on their subscription tier
   */
  static async checkPublishingLimits(userId: string): Promise<SelfPublishingLimits> {
    try {
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return {
          canPublish: false,
          remainingBooks: 0,
          currentTier: "No Subscription",
          totalPublished: 0,
          monthlyLimit: 0,
          message: "Please subscribe to a plan to publish books."
        };
      }

      const plan = await storage.getSubscriptionPlan(subscription.planId);
      if (!plan) {
        return {
          canPublish: false,
          remainingBooks: 0,
          currentTier: "Unknown",
          totalPublished: 0,
          monthlyLimit: 0,
          message: "Invalid subscription plan."
        };
      }

      const usage = await storage.getUsageTracking(userId, 'monthly');
      const totalPublished = usage?.booksPublished || 0;
      const monthlyLimit = plan.maxBooks || 0;

      // Check if unlimited publishing
      if (monthlyLimit === -1) {
        return {
          canPublish: true,
          remainingBooks: -1, // Unlimited
          currentTier: plan.name,
          totalPublished,
          monthlyLimit: -1
        };
      }

      const remainingBooks = Math.max(0, monthlyLimit - totalPublished);
      const canPublish = remainingBooks > 0;

      return {
        canPublish,
        remainingBooks,
        currentTier: plan.name,
        totalPublished,
        monthlyLimit,
        message: canPublish ? undefined : `You've reached your monthly publishing limit of ${monthlyLimit} books.`
      };

    } catch (error) {
      console.error('Error checking publishing limits:', error);
      return {
        canPublish: false,
        remainingBooks: 0,
        currentTier: "Error",
        totalPublished: 0,
        monthlyLimit: 0,
        message: "Error checking publishing limits. Please try again."
      };
    }
  }

  /**
   * Publish a book directly through self-publishing
   */
  static async publishBookDirectly(bookId: number, userId: string): Promise<any> {
    try {
      // Check publishing limits first
      const limits = await this.checkPublishingLimits(userId);
      if (!limits.canPublish) {
        throw new Error(limits.message || "Publishing limit exceeded");
      }

      // Get the book
      const book = await storage.getBook(bookId);
      if (!book) {
        throw new Error("Book not found");
      }

      // Verify the user owns this book
      if (book.authorUserId !== userId) {
        throw new Error("You don't have permission to publish this book");
      }

      // Update book status to published
      const updatedBook = await storage.updateBook(bookId, {
        status: 'published',
        publishingType: 'self',
        selfPublishedAt: new Date(),
        visibility: 'public'
      });

      // Record the publication in usage tracking
      await UsageLimitService.recordBookPublication(userId);

      // Store publishing analytics
      await this.recordPublishingEvent(userId, bookId, 'published');

      // Create notifications for followers/readers
      await this.notifyBookPublication(userId, bookId);

      return updatedBook;

    } catch (error) {
      console.error('Error publishing book:', error);
      throw error;
    }
  }

  /**
   * Get self-publishing analytics for a user
   */
  static async getPublishingAnalytics(userId: string): Promise<PublishingAnalytics> {
    try {
      // Get user's published books
      const userBooks = await storage.getUserBooks(userId);
      const publishedBooks = userBooks.filter(book => 
        book.status === 'published' && book.publishingType === 'self'
      );

      // Calculate basic metrics
      const totalBooks = publishedBooks.length;
      
      // Get analytics data
      const analytics = await storage.getAnalyticsSummary(userId);
      
      return {
        totalBooks,
        totalReaders: analytics?.totalReaders || 0,
        monthlyRevenue: analytics?.monthlyRevenue || 0,
        averageRating: analytics?.averageRating || 0,
        totalDownloads: analytics?.totalDownloads || 0,
        readerEngagement: analytics?.readerEngagement || 0,
        topGenres: analytics?.topGenres || [],
        monthlyStats: analytics?.monthlyStats || []
      };

    } catch (error) {
      console.error('Error fetching publishing analytics:', error);
      return {
        totalBooks: 0,
        totalReaders: 0,
        monthlyRevenue: 0,
        averageRating: 0,
        totalDownloads: 0,
        readerEngagement: 0,
        topGenres: [],
        monthlyStats: []
      };
    }
  }

  /**
   * Generate different book formats for self-published books
   */
  static async generateBookFormats(bookId: number, formats: string[]): Promise<{ [format: string]: string }> {
    try {
      const book = await storage.getBook(bookId);
      if (!book) {
        throw new Error("Book not found");
      }

      const chapters = await storage.getBookChapters(bookId);
      const results: { [format: string]: string } = {};

      for (const format of formats) {
        switch (format.toLowerCase()) {
          case 'pdf':
            // Generate PDF using existing FileProcessor
            const { FileProcessor } = await import('./fileProcessing');
            const pdfBuffer = await FileProcessor.generateBookPDF(
              chapters.map(ch => ({ title: ch.title, content: ch.content }))
            );
            // Store PDF and return download URL
            results.pdf = await this.storeGeneratedFile(bookId, 'pdf', pdfBuffer);
            break;
            
          case 'epub':
            // Generate EPUB format
            results.epub = await this.generateEPUB(book, chapters);
            break;
            
          case 'mobi':
            // Generate Mobi format (Amazon Kindle)
            results.mobi = await this.generateMobi(book, chapters);
            break;
            
          default:
            console.warn(`Unsupported format: ${format}`);
        }
      }

      return results;

    } catch (error) {
      console.error('Error generating book formats:', error);
      throw error;
    }
  }

  /**
   * Create a book landing page for marketing
   */
  static async createBookLandingPage(bookId: number, userId: string): Promise<string> {
    try {
      const book = await storage.getBook(bookId);
      if (!book || book.authorUserId !== userId) {
        throw new Error("Book not found or access denied");
      }

      // Generate a unique landing page URL
      const landingPageUrl = `/book/${book.isbn}/landing`;
      
      // Store landing page configuration
      await storage.createBookLandingPage({
        bookId,
        userId,
        url: landingPageUrl,
        title: book.title,
        description: book.description,
        customContent: null,
        isActive: true
      });

      return landingPageUrl;

    } catch (error) {
      console.error('Error creating book landing page:', error);
      throw error;
    }
  }

  /**
   * Record a publishing event for analytics
   */
  private static async recordPublishingEvent(userId: string, bookId: number, eventType: string): Promise<void> {
    try {
      await storage.createAnalyticsEvent({
        userId,
        bookId,
        eventType,
        metadata: {
          timestamp: new Date(),
          publishingType: 'self'
        }
      });
    } catch (error) {
      console.error('Error recording publishing event:', error);
    }
  }

  /**
   * Notify followers about new book publication
   */
  private static async notifyBookPublication(authorId: string, bookId: number): Promise<void> {
    try {
      const book = await storage.getBook(bookId);
      if (!book) return;

      // Get author's followers
      const followers = await storage.getUserFollowers(authorId);
      
      // Create notifications for each follower
      for (const follower of followers) {
        await storage.createNotification({
          userId: follower.followerId,
          type: 'book_published',
          title: 'New Book Published',
          message: `${book.author} has published a new book: "${book.title}"`,
          metadata: {
            bookId,
            authorId,
            bookTitle: book.title
          }
        });
      }
    } catch (error) {
      console.error('Error sending publication notifications:', error);
    }
  }

  /**
   * Store generated file and return download URL
   */
  private static async storeGeneratedFile(bookId: number, format: string, buffer: Buffer): Promise<string> {
    try {
      const fs = await import('fs/promises');
      const path = await import('path');
      
      const fileName = `book-${bookId}-${Date.now()}.${format}`;
      const filePath = path.join('uploads', 'generated', fileName);
      
      // Ensure directory exists
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      
      // Write file
      await fs.writeFile(filePath, buffer);
      
      return `/api/downloads/${fileName}`;
    } catch (error) {
      console.error('Error storing generated file:', error);
      throw error;
    }
  }

  /**
   * Generate EPUB format
   */
  private static async generateEPUB(book: any, chapters: any[]): Promise<string> {
    // Placeholder for EPUB generation
    // Would implement actual EPUB creation here
    return `/api/downloads/book-${book.id}-${Date.now()}.epub`;
  }

  /**
   * Generate Mobi format
   */
  private static async generateMobi(book: any, chapters: any[]): Promise<string> {
    // Placeholder for Mobi generation
    // Would implement actual Mobi creation here
    return `/api/downloads/book-${book.id}-${Date.now()}.mobi`;
  }
}