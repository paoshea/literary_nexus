import { db } from "./db";
import { books, users, bookSales, selfPublishingPlans, selfPublishingSubscriptions, distributionPartnerCredentials, chapters } from "../shared/schema";
import { eq, and, sql, desc, count, asc, inArray } from "drizzle-orm";
import JSZip from "jszip";
import { isPlatformOwner } from "../shared/feature-contracts";

export interface SelfPublishingLimits {
  unlimited?: boolean;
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
      const [user] = await db.select({ platformRole: users.platformRole })
        .from(users).where(eq(users.id, userId));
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
      if (isPlatformOwner(user)) {
        return {
          planName: "Platform Owner", unlimited: true,
          monthlyPublishLimit: -1, remainingPublications: -1,
          booksPublishedThisMonth, canPublish: true,
          nextResetDate: "", features: ["Unlimited publishing"],
        };
      }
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
   * Build a real EPUB 3.0 file for a published book using JSZip.
   * Returns the EPUB bytes as a Buffer suitable for streaming back to the client.
   */
  static async generateEpub(bookId: number, requestingUserId?: string): Promise<{ filename: string; buffer: Buffer }> {
    const [book] = await db
      .select()
      .from(books)
      .where(eq(books.id, bookId))
      .limit(1);

    if (!book) throw new Error('Book not found');

    // Public/published books are downloadable by anyone; otherwise require ownership.
    const isPublic = book.status === 'published' && (book.visibility === 'public' || !book.visibility);
    if (!isPublic) {
      if (!requestingUserId || requestingUserId !== book.authorUserId) {
        throw new Error('Not authorized to download this book');
      }
    }

    const chapterRows = await db
      .select()
      .from(chapters)
      .where(eq(chapters.bookId, bookId))
      .orderBy(asc(chapters.chapterNumber));

    const escapeXml = (raw: string | null | undefined) =>
      String(raw ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');

    const paragraphHtml = (raw: string | null | undefined) =>
      String(raw ?? '')
        .split(/\n{2,}/)
        .map(p => `<p>${escapeXml(p.trim()).replace(/\n/g, '<br/>')}</p>`)
        .join('\n');

    const bookId4 = book.id.toString();
    const isbnUrn = book.isbn ? `urn:isbn:${book.isbn}` : `urn:bookbridge:book:${bookId4}`;
    const title = book.title || 'Untitled';
    const author = book.author || 'Unknown Author';
    const lang = 'en';
    const modified = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

    const zip = new JSZip();
    // Mimetype must be the first file and stored uncompressed.
    zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
    zip.file('META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);

    const cssHref = 'styles.css';
    zip.file('OEBPS/' + cssHref, `body{font-family:Georgia,serif;line-height:1.55;margin:1.25em}h1,h2{font-family:'Helvetica Neue',Arial,sans-serif}h1{font-size:1.6em}h2{font-size:1.3em;margin-top:1.4em}p{margin:0 0 1em 0}.cover{text-align:center;margin-top:30%}.cover h1{font-size:2.2em}.cover .author{margin-top:1em;font-size:1.2em;color:#444}`);

    const coverHtml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="${lang}">
<head><meta charset="utf-8"/><title>${escapeXml(title)}</title><link rel="stylesheet" href="${cssHref}"/></head>
<body><section class="cover"><h1>${escapeXml(title)}</h1><div class="author">${escapeXml(author)}</div>${book.description ? `<p style="margin-top:2em">${escapeXml(book.description)}</p>` : ''}</section></body>
</html>`;
    zip.file('OEBPS/cover.xhtml', coverHtml);

    const chapterFiles: Array<{ id: string; href: string; title: string }> = [];
    chapterRows.forEach((ch: any, idx: number) => {
      const id = `chapter${idx + 1}`;
      const href = `${id}.xhtml`;
      const cTitle = ch.title || `Chapter ${ch.chapterNumber ?? idx + 1}`;
      const body = paragraphHtml(ch.content);
      const html = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="${lang}">
<head><meta charset="utf-8"/><title>${escapeXml(cTitle)}</title><link rel="stylesheet" href="${cssHref}"/></head>
<body><section><h2>${escapeXml(cTitle)}</h2>${body || '<p><em>(This chapter has no content.)</em></p>'}</section></body>
</html>`;
      zip.file('OEBPS/' + href, html);
      chapterFiles.push({ id, href, title: cTitle });
    });

    if (chapterFiles.length === 0) {
      const id = 'chapter1';
      const href = `${id}.xhtml`;
      const html = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="${lang}">
<head><meta charset="utf-8"/><title>${escapeXml(title)}</title><link rel="stylesheet" href="${cssHref}"/></head>
<body><section><h2>${escapeXml(title)}</h2>${paragraphHtml(book.description) || '<p><em>(No content available.)</em></p>'}</section></body>
</html>`;
      zip.file('OEBPS/' + href, html);
      chapterFiles.push({ id, href, title });
    }

    const manifestItems = [
      `<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>`,
      `<item id="css" href="${cssHref}" media-type="text/css"/>`,
      `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
      ...chapterFiles.map(c => `<item id="${c.id}" href="${c.href}" media-type="application/xhtml+xml"/>`),
    ].join('\n    ');

    const spineItems = [
      `<itemref idref="cover"/>`,
      `<itemref idref="nav"/>`,
      ...chapterFiles.map(c => `<itemref idref="${c.id}"/>`),
    ].join('\n    ');

    const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="${lang}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${escapeXml(isbnUrn)}</dc:identifier>
    <dc:title>${escapeXml(title)}</dc:title>
    <dc:creator>${escapeXml(author)}</dc:creator>
    <dc:language>${lang}</dc:language>
    ${book.description ? `<dc:description>${escapeXml(book.description)}</dc:description>` : ''}
    ${book.genre ? `<dc:subject>${escapeXml(book.genre)}</dc:subject>` : ''}
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>
    ${manifestItems}
  </manifest>
  <spine>
    ${spineItems}
  </spine>
</package>`;
    zip.file('OEBPS/content.opf', opf);

    const navList = chapterFiles.map(c => `<li><a href="${c.href}">${escapeXml(c.title)}</a></li>`).join('\n      ');
    const nav = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang}">
<head><meta charset="utf-8"/><title>${escapeXml(title)} — Contents</title></head>
<body>
  <nav epub:type="toc" id="toc"><h1>Contents</h1><ol>
      ${navList}
    </ol></nav>
</body>
</html>`;
    zip.file('OEBPS/nav.xhtml', nav);

    const buffer = await zip.generateAsync({
      type: 'nodebuffer',
      mimeType: 'application/epub+zip',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    const safeTitle = title.replace(/[^\w\d-_]+/g, '_').slice(0, 60) || `book-${book.id}`;
    return { filename: `${safeTitle}.epub`, buffer };
  }

  /**
   * Get available publishing distribution channels.
   * Channels enable themselves once the user has stored credentials for the
   * matching partner in `distribution_partner_credentials`.
   */
  static async getDistributionChannels(userId?: string): Promise<Array<{
    partner: string;
    name: string;
    description: string;
    enabled: boolean;
    setupRequired: boolean;
    revenueShare: number;
    manualSetup?: boolean;
    needsReconnect?: boolean;
    reconnectReason?: string | null;
    lastVerifiedAt?: string | null;
    accountDisplayName?: string | null;
    verifiedMarketplace?: string | null;
  }>> {
    const connectedPartners = new Set<string>();
    const partnerInfo = new Map<string, {
      needsReconnect: boolean;
      reconnectReason: string | null;
      lastVerifiedAt: string | null;
      accountDisplayName: string | null;
      verifiedMarketplace: string | null;
    }>();
    if (userId) {
      try {
        const rows = await db
          .select({
            partner: distributionPartnerCredentials.partner,
            status: distributionPartnerCredentials.status,
            metadata: distributionPartnerCredentials.metadata,
          })
          .from(distributionPartnerCredentials)
          .where(and(
            eq(distributionPartnerCredentials.userId, userId),
            inArray(distributionPartnerCredentials.status, ['active', 'needs_reconnect']),
          ));
        for (const r of rows as Array<{ partner: string; status: string; metadata: any }>) {
          const meta = r.metadata || {};
          const existing = partnerInfo.get(r.partner);
          // Prefer the active row when both exist for the same partner.
          if (existing && r.status !== 'active') continue;
          if (r.status === 'active') connectedPartners.add(r.partner);
          partnerInfo.set(r.partner, {
            needsReconnect: r.status === 'needs_reconnect',
            reconnectReason: meta.lastVerificationError ?? null,
            lastVerifiedAt: meta.lastVerifiedAt ?? meta.verifiedAt ?? null,
            accountDisplayName: meta.accountDisplayName ?? null,
            verifiedMarketplace: meta.marketplace ?? null,
          });
        }
      } catch (err) {
        console.error('Failed to load distribution partner credentials:', err);
      }
    }
    const kdpInfo = partnerInfo.get('amazon_kdp');
    const d2dInfo = partnerInfo.get('draft2digital');

    return [
      {
        partner: 'platform_direct',
        name: 'Platform Direct',
        description: 'Publish directly on our platform marketplace',
        enabled: true,
        setupRequired: false,
        revenueShare: 0.15,
      },
      {
        partner: 'amazon_kdp',
        name: 'Amazon KDP',
        description: kdpInfo?.needsReconnect
          ? `Amazon KDP rejected your saved login on the last check${kdpInfo.reconnectReason ? ` (${kdpInfo.reconnectReason})` : ''}. Reconnect before your next publish.`
          : connectedPartners.has('amazon_kdp')
          ? 'Connected to Amazon Kindle Direct Publishing using your saved API credentials.'
          : 'Manual setup required: paste your Amazon KDP API key / SP-API credentials to connect. Once connected you can push EPUB uploads from BookBridge.',
        enabled: connectedPartners.has('amazon_kdp'),
        setupRequired: !connectedPartners.has('amazon_kdp') && !kdpInfo?.needsReconnect,
        manualSetup: true,
        revenueShare: 0.30,
        needsReconnect: !!kdpInfo?.needsReconnect,
        reconnectReason: kdpInfo?.reconnectReason ?? null,
        lastVerifiedAt: kdpInfo?.lastVerifiedAt ?? null,
        accountDisplayName: kdpInfo?.accountDisplayName ?? null,
        verifiedMarketplace: kdpInfo?.verifiedMarketplace ?? null,
      },
      {
        partner: 'draft2digital',
        name: 'Draft2Digital',
        description: connectedPartners.has('draft2digital')
          ? 'Connected to Draft2Digital using your saved API key. Books you publish here can be pushed to D2D for multi-retailer distribution.'
          : 'Manual setup required: paste your Draft2Digital API key (Account → API in your D2D dashboard) to connect. BookBridge does not auto-distribute until credentials are saved.',
        enabled: connectedPartners.has('draft2digital'),
        setupRequired: !connectedPartners.has('draft2digital'),
        manualSetup: true,
        revenueShare: 0.10,
        accountDisplayName: d2dInfo?.accountDisplayName ?? null,
        lastVerifiedAt: d2dInfo?.lastVerifiedAt ?? null,
      },
    ];
  }
}