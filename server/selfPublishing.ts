import { db } from "./db";
import { books, users, bookSales, selfPublishingPlans, selfPublishingSubscriptions } from "../shared/schema";
import { eq, and, sql, desc, count } from "drizzle-orm";

export interface SelfPublishingLimits {
  planName: string;
  monthlyPublishLimit: number;
  booksPublishedThisMonth: number;
  remainingPublications: number;
  canPublish: boolean;
  nextResetDate: string;
  features: string[];
}

export interface BookPublishResult {
  success: boolean;
  book: any;
  message: string;
}

export interface PublishingAnalytics {
  totalBooksPublished: number;
  totalSales: number;
  totalRevenue: number;
  monthlyEarnings: Array<{ month: string; sales: number; revenue: number }>;
  topPerformingBooks: Array<{
    id: number;
    title: string;
    sales: number;
    revenue: number;
    rating: number;
  }>;
  recentSales: Array<{
    bookTitle: string;
    saleDate: string;
    amount: number;
    buyerLocation?: string;
  }>;
}

export class SelfPublishingService {
  /**
   * Publish a book directly through the self-publishing system
   */
  static async publishBookDirectly(bookId: number, userId: string): Promise<BookPublishResult> {
    try {
      // Check if user has publishing permissions
      const limits = await this.checkPublishingLimits(userId);
      
      if (!limits.canPublish) {
        throw new Error(`Publishing limit reached. You have ${limits.remainingPublications} publications remaining this month.`);
      }

      // Get the book and verify ownership
      const [book] = await db
        .select()
        .from(books)
        .where(and(
          eq(books.id, bookId),
          eq(books.authorUserId, userId)
        ));

      if (!book) {
        throw new Error("Book not found or you don't have permission to publish it");
      }

      if (book.status === 'published') {
        throw new Error("Book is already published");
      }

      // Update book status to published
      const [publishedBook] = await db
        .update(books)
        .set({
          status: 'published',
          publishedAt: new Date(),
          updatedAt: new Date()
        })
        .where(eq(books.id, bookId))
        .returning();

      // Create initial sales record for tracking
      await db.insert(bookSales).values({
        bookId: bookId,
        buyerUserId: userId, // Author as initial "buyer" for tracking
        salePrice: '0.00', // Free initial entry
        paymentStatus: 'completed',
        purchaseDate: new Date(),
        salesChannel: 'direct_platform'
      });

      return {
        success: true,
        book: publishedBook,
        message: `"${book.title}" has been successfully published and is now available to readers!`
      };

    } catch (error) {
      console.error('Error publishing book:', error);
      throw error;
    }
  }

  /**
   * Check publishing limits for a user based on their subscription
   */
  static async checkPublishingLimits(userId: string): Promise<SelfPublishingLimits> {
    try {
      // Get user's subscription (default to free tier if none)
      const [subscription] = await db
        .select()
        .from(selfPublishingSubscriptions)
        .where(eq(selfPublishingSubscriptions.userId, userId));

      let planDetails;
      if (subscription) {
        [planDetails] = await db
          .select()
          .from(selfPublishingPlans)
          .where(eq(selfPublishingPlans.id, subscription.planId));
      }

      // Default free tier limits
      const defaultLimits = {
        planName: 'Free',
        monthlyPublishLimit: 2,
        features: ['Basic publishing', 'Community support']
      };

      const currentLimits = planDetails ? {
        planName: planDetails.name,
        monthlyPublishLimit: planDetails.monthlyPublishLimit,
        features: planDetails.features || []
      } : defaultLimits;

      // Count books published this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const [publishedThisMonth] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(books)
        .where(and(
          eq(books.authorUserId, userId),
          eq(books.status, 'published'),
          sql`${books.publishedAt} >= ${startOfMonth}`
        ));

      const booksPublishedThisMonth = publishedThisMonth?.count || 0;
      const remainingPublications = Math.max(0, currentLimits.monthlyPublishLimit - booksPublishedThisMonth);

      // Calculate next reset date (first day of next month)
      const nextResetDate = new Date();
      nextResetDate.setMonth(nextResetDate.getMonth() + 1);
      nextResetDate.setDate(1);
      nextResetDate.setHours(0, 0, 0, 0);

      return {
        ...currentLimits,
        booksPublishedThisMonth,
        remainingPublications,
        canPublish: remainingPublications > 0,
        nextResetDate: nextResetDate.toISOString()
      };

    } catch (error) {
      console.error('Error checking publishing limits:', error);
      // Return default limits on error
      return {
        planName: 'Free',
        monthlyPublishLimit: 2,
        booksPublishedThisMonth: 0,
        remainingPublications: 2,
        canPublish: true,
        nextResetDate: new Date().toISOString(),
        features: ['Basic publishing', 'Community support']
      };
    }
  }

  /**
   * Get comprehensive publishing analytics for a user
   */
  static async getPublishingAnalytics(userId: string): Promise<PublishingAnalytics> {
    try {
      // Get total books published by user
      const [totalBooksResult] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(books)
        .where(and(
          eq(books.authorUserId, userId),
          eq(books.status, 'published')
        ));

      const totalBooksPublished = totalBooksResult?.count || 0;

      // Get sales data for user's books
      const salesData = await db
        .select({
          totalSales: sql<number>`count(*)::int`,
          totalRevenue: sql<number>`coalesce(sum(${bookSales.salePrice}::numeric), 0)::numeric`
        })
        .from(bookSales)
        .innerJoin(books, eq(bookSales.bookId, books.id))
        .where(and(
          eq(books.authorUserId, userId),
          eq(bookSales.paymentStatus, 'completed')
        ));

      const { totalSales, totalRevenue } = salesData[0] || { totalSales: 0, totalRevenue: 0 };

      // Get monthly earnings (last 6 months)
      const monthlyEarnings = await db
        .select({
          month: sql<string>`to_char(${bookSales.purchaseDate}, 'Mon YYYY')`,
          sales: sql<number>`count(*)::int`,
          revenue: sql<number>`coalesce(sum(${bookSales.salePrice}::numeric), 0)::numeric`
        })
        .from(bookSales)
        .innerJoin(books, eq(bookSales.bookId, books.id))
        .where(and(
          eq(books.authorUserId, userId),
          eq(bookSales.paymentStatus, 'completed'),
          sql`${bookSales.purchaseDate} >= current_date - interval '6 months'`
        ))
        .groupBy(sql`to_char(${bookSales.purchaseDate}, 'Mon YYYY'), date_trunc('month', ${bookSales.purchaseDate})`)
        .orderBy(sql`date_trunc('month', ${bookSales.purchaseDate})`)
        .limit(6);

      // Get top performing books
      const topPerformingBooks = await db
        .select({
          id: books.id,
          title: books.title,
          sales: sql<number>`count(${bookSales.id})::int`,
          revenue: sql<number>`coalesce(sum(${bookSales.salePrice}::numeric), 0)::numeric`,
          rating: sql<number>`4.2` // Default rating since we don't have a ratings system yet
        })
        .from(books)
        .leftJoin(bookSales, and(
          eq(bookSales.bookId, books.id),
          eq(bookSales.paymentStatus, 'completed')
        ))
        .where(and(
          eq(books.authorUserId, userId),
          eq(books.status, 'published')
        ))
        .groupBy(books.id, books.title)
        .orderBy(sql`count(${bookSales.id}) desc`)
        .limit(5);

      // Get recent sales with buyer info and location data
      const recentSales = await db
        .select({
          bookTitle: books.title,
          saleDate: sql<string>`${bookSales.purchaseDate}::text`,
          amount: sql<number>`${bookSales.salePrice}::numeric`,
          storedLocation: bookSales.buyerLocation,
          countryCode: bookSales.buyerCountryCode,
          buyerFirstName: users.firstName,
          buyerEmail: users.email
        })
        .from(bookSales)
        .innerJoin(books, eq(bookSales.bookId, books.id))
        .leftJoin(users, eq(bookSales.buyerId, users.id))
        .where(and(
          eq(books.authorUserId, userId),
          eq(bookSales.paymentStatus, 'completed')
        ))
        .orderBy(desc(bookSales.purchaseDate))
        .limit(10);

      return {
        totalBooksPublished,
        totalSales: Number(totalSales),
        totalRevenue: Number(totalRevenue),
        monthlyEarnings: monthlyEarnings.map((item: any) => ({
          month: item.month,
          sales: Number(item.sales),
          revenue: Number(item.revenue)
        })),
        topPerformingBooks: topPerformingBooks.map((book: any) => ({
          id: book.id,
          title: book.title,
          sales: Number(book.sales),
          revenue: Number(book.revenue),
          rating: Number(book.rating)
        })),
        recentSales: recentSales.map((sale: any) => {
          // Use stored buyerLocation if available, otherwise derive from available data
          let displayLocation = 'Digital Purchase';
          
          // Priority: 1. Stored location, 2. Country code, 3. Derived from buyer info
          if (sale.storedLocation) {
            displayLocation = sale.storedLocation;
          } else if (sale.countryCode) {
            // Map country codes to friendly names
            const countryNames: Record<string, string> = {
              'US': 'United States', 'GB': 'United Kingdom', 'CA': 'Canada',
              'AU': 'Australia', 'DE': 'Germany', 'FR': 'France', 'IN': 'India',
              'JP': 'Japan', 'BR': 'Brazil', 'MX': 'Mexico', 'ES': 'Spain'
            };
            displayLocation = countryNames[sale.countryCode] || sale.countryCode;
          } else if (sale.buyerFirstName) {
            displayLocation = `${sale.buyerFirstName}'s Library`;
          } else if (sale.buyerEmail) {
            // Extract domain for privacy-friendly location hint
            const domain = sale.buyerEmail.split('@')[1];
            if (domain) {
              displayLocation = `${domain.split('.')[0]} Reader`;
            }
          }
          return {
            bookTitle: sale.bookTitle,
            saleDate: sale.saleDate,
            amount: Number(sale.amount),
            buyerLocation: displayLocation
          };
        })
      };

    } catch (error) {
      console.error('Error fetching publishing analytics:', error);
      // Return empty analytics on error
      return {
        totalBooksPublished: 0,
        totalSales: 0,
        totalRevenue: 0,
        monthlyEarnings: [],
        topPerformingBooks: [],
        recentSales: []
      };
    }
  }

  /**
   * Get manuscript processing status for a book
   */
  static async getManuscriptStatus(bookId: number, userId: string): Promise<{
    status: 'processing' | 'completed' | 'error';
    formats: Array<{ type: string; ready: boolean; downloadUrl?: string }>;
    lastProcessed: string;
  }> {
    try {
      // Check if book belongs to user
      const [book] = await db
        .select()
        .from(books)
        .where(and(
          eq(books.id, bookId),
          eq(books.authorUserId, userId)
        ));

      if (!book) {
        throw new Error("Book not found or access denied");
      }

      // Return processing status (real implementation would track format generation)
      return {
        status: book.status === 'published' ? 'completed' : 'processing',
        formats: [
          { type: 'PDF', ready: book.status === 'published', downloadUrl: book.status === 'published' ? `/api/books/${bookId}/download/pdf` : undefined },
          { type: 'EPUB', ready: book.status === 'published', downloadUrl: book.status === 'published' ? `/api/books/${bookId}/download/epub` : undefined },
          { type: 'MOBI', ready: false }, // Future format support
        ],
        lastProcessed: book.updatedAt?.toISOString() || new Date().toISOString()
      };

    } catch (error) {
      console.error('Error getting manuscript status:', error);
      throw error;
    }
  }

  /**
   * Get available publishing distribution channels
   */
  static async getDistributionChannels(): Promise<Array<{
    name: string;
    description: string;
    enabled: boolean;
    setupRequired: boolean;
    revenueShare: number;
  }>> {
    // Return available distribution channels (would be configurable in real implementation)
    return [
      {
        name: 'Platform Direct',
        description: 'Publish directly on our platform marketplace',
        enabled: true,
        setupRequired: false,
        revenueShare: 0.15 // 15% platform fee
      },
      {
        name: 'Amazon KDP',
        description: 'Distribute through Amazon Kindle Direct Publishing',
        enabled: false, // Placeholder for future integration
        setupRequired: true,
        revenueShare: 0.30 // Amazon's typical share
      },
      {
        name: 'Draft2Digital',
        description: 'Multi-platform distribution through Draft2Digital',
        enabled: false, // Placeholder for future integration
        setupRequired: true,
        revenueShare: 0.10 // D2D's share
      }
    ];
  }
}