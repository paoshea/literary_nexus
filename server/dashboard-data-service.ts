import { storage } from './storage';
import { db } from './db';
import { users, books, chapters, organizations } from '@shared/schema';
import { count, sql, eq, gte, lte, and, desc } from 'drizzle-orm';
import PDFDocument from 'pdfkit';

export interface DashboardDataRequest {
  dataSource: string;
  timeRange: string;
  filters?: Record<string, any>;
  aggregation?: 'sum' | 'avg' | 'count' | 'max' | 'min';
  groupBy?: string;
}

export interface DashboardDataResponse {
  data: any[];
  metadata: {
    totalRecords: number;
    timeRange: string;
    lastUpdated: string;
    dataSource: string;
  };
}

class DashboardDataService {
  /**
   * Get real-time data for dashboard widgets
   */
  async getWidgetData(request: DashboardDataRequest): Promise<DashboardDataResponse> {
    const { dataSource, timeRange, filters, aggregation, groupBy } = request;
    
    try {
      switch (dataSource) {
        case 'platform_analytics':
          return await this.getPlatformAnalyticsData(timeRange, filters);
        case 'user_engagement':
          return await this.getUserEngagementData(timeRange, filters);
        case 'revenue_metrics':
          return await this.getRevenueMetricsData(timeRange, filters);
        case 'content_performance':
          return await this.getContentPerformanceData(timeRange, filters);
        case 'author_analytics':
          return await this.getAuthorAnalyticsData(timeRange, filters);
        case 'reader_analytics':
          return await this.getReaderAnalyticsData(timeRange, filters);
        case 'subscription_data':
          return await this.getSubscriptionData(timeRange, filters);
        case 'real_time_metrics':
          return await this.getRealTimeMetricsData(timeRange, filters);
        default:
          throw new Error(`Unknown data source: ${dataSource}`);
      }
    } catch (error) {
      console.error('Error fetching widget data:', error);
      throw error;
    }
  }

  /**
   * Get platform analytics data
   */
  private async getPlatformAnalyticsData(timeRange: string, filters?: Record<string, any>): Promise<DashboardDataResponse> {
    const { startDate, endDate } = this.getTimeRangeDates(timeRange);
    
    // Get total users
    const totalUsersResult = await db.select({ count: count() }).from(users);
    const totalUsers = totalUsersResult[0]?.count || 0;
    
    // Get active users (based on registration date as proxy)
    const activeUsersResult = await db
      .select({ count: count() })
      .from(users)
      .where(gte(users.createdAt, startDate));
    const activeUsers = activeUsersResult[0]?.count || 0;
    
    // Get founding members
    const foundingMembersResult = await db
      .select({ count: count() })
      .from(users)
      .where(sql`(is_founding_author = true OR is_founding_reader = true)`);
    const foundingMembers = foundingMembersResult[0]?.count || 0;
    
    // Get total books
    const totalBooksResult = await db.select({ count: count() }).from(books);
    const totalBooks = totalBooksResult[0]?.count || 0;
    
    // Get monthly user growth
    const monthlyGrowth = await db
      .select({
        month: sql<string>`TO_CHAR(DATE_TRUNC('month', created_at), 'Mon')`,
        users: count()
      })
      .from(users)
      .where(and(gte(users.createdAt, startDate), lte(users.createdAt, endDate)))
      .groupBy(sql`DATE_TRUNC('month', created_at)`)
      .orderBy(sql`DATE_TRUNC('month', created_at)`);

    const data = [
      { name: 'Total Users', value: Number(totalUsers) },
      { name: 'Active Users', value: Number(activeUsers) },
      { name: 'Founding Members', value: Number(foundingMembers) },
      { name: 'Total Books', value: Number(totalBooks) },
      ...monthlyGrowth.map((item: any) => ({
        month: item.month,
        users: Number(item.users)
      }))
    ];

    return {
      data,
      metadata: {
        totalRecords: data.length,
        timeRange,
        lastUpdated: new Date().toISOString(),
        dataSource: 'platform_analytics'
      }
    };
  }

  /**
   * Get user engagement data
   */
  private async getUserEngagementData(timeRange: string, filters?: Record<string, any>): Promise<DashboardDataResponse> {
    const { startDate, endDate } = this.getTimeRangeDates(timeRange);
    
    // Get user distribution by subscription tier
    const tierDistribution = await db
      .select({
        tier: users.subscriptionTier,
        count: count()
      })
      .from(users)
      .where(and(gte(users.createdAt, startDate), lte(users.createdAt, endDate)))
      .groupBy(users.subscriptionTier);

    // Get authors vs readers
    const userTypes = await db
      .select({
        type: sql<string>`CASE WHEN is_author = true THEN 'Authors' ELSE 'Readers' END`,
        count: count()
      })
      .from(users)
      .where(and(gte(users.createdAt, startDate), lte(users.createdAt, endDate)))
      .groupBy(sql`CASE WHEN is_author = true THEN 'Authors' ELSE 'Readers' END`);

    const data = [
      ...tierDistribution.map((item: any) => ({
        name: item.tier || 'Free',
        value: Number(item.count),
        category: 'subscription'
      })),
      ...userTypes.map((item: any) => ({
        name: item.type,
        value: Number(item.count),
        category: 'user_type'
      }))
    ];

    return {
      data,
      metadata: {
        totalRecords: data.length,
        timeRange,
        lastUpdated: new Date().toISOString(),
        dataSource: 'user_engagement'
      }
    };
  }

  /**
   * Get revenue metrics data
   */
  private async getRevenueMetricsData(timeRange: string, filters?: Record<string, any>): Promise<DashboardDataResponse> {
    const { startDate, endDate } = this.getTimeRangeDates(timeRange);
    
    // Calculate revenue by subscription tier
    const revenueByTier = await db
      .select({
        tier: users.subscriptionTier,
        count: count(),
        revenue: sql<number>`SUM(CASE 
          WHEN subscription_tier = 'reader' THEN 4.99
          WHEN subscription_tier = 'author' THEN 12.99
          WHEN subscription_tier = 'self_publisher' THEN 24.99
          WHEN subscription_tier = 'publisher' THEN 49.99
          ELSE 0
        END)`
      })
      .from(users)
      .where(and(
        gte(users.createdAt, startDate),
        lte(users.createdAt, endDate),
        sql`subscription_tier != 'free'`
      ))
      .groupBy(users.subscriptionTier);

    // Monthly revenue trend
    const monthlyRevenue = await db
      .select({
        month: sql<string>`TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YYYY')`,
        revenue: sql<number>`SUM(CASE 
          WHEN subscription_tier = 'reader' THEN 4.99
          WHEN subscription_tier = 'author' THEN 12.99
          WHEN subscription_tier = 'self_publisher' THEN 24.99
          WHEN subscription_tier = 'publisher' THEN 49.99
          ELSE 0
        END)`
      })
      .from(users)
      .where(and(
        gte(users.createdAt, startDate),
        lte(users.createdAt, endDate),
        sql`subscription_tier != 'free'`
      ))
      .groupBy(sql`DATE_TRUNC('month', created_at)`)
      .orderBy(sql`DATE_TRUNC('month', created_at)`);

    const data = [
      ...revenueByTier.map((item: any) => ({
        name: item.tier || 'Unknown',
        value: Number(item.revenue || 0),
        subscribers: Number(item.count),
        category: 'tier_revenue'
      })),
      ...monthlyRevenue.map((item: any) => ({
        month: item.month,
        revenue: Number(item.revenue || 0),
        category: 'monthly_trend'
      }))
    ];

    return {
      data,
      metadata: {
        totalRecords: data.length,
        timeRange,
        lastUpdated: new Date().toISOString(),
        dataSource: 'revenue_metrics'
      }
    };
  }

  /**
   * Get content performance data
   */
  private async getContentPerformanceData(timeRange: string, filters?: Record<string, any>): Promise<DashboardDataResponse> {
    const { startDate, endDate } = this.getTimeRangeDates(timeRange);
    
    // Get books by status
    const booksByStatus = await db
      .select({
        status: books.status,
        count: count()
      })
      .from(books)
      .where(and(gte(books.createdAt, startDate), lte(books.createdAt, endDate)))
      .groupBy(books.status);

    // Get total chapters
    const totalChaptersResult = await db
      .select({ count: count() })
      .from(chapters)
      .innerJoin(books, eq(chapters.bookId, books.id))
      .where(and(gte(books.createdAt, startDate), lte(books.createdAt, endDate)));

    const totalChapters = totalChaptersResult[0]?.count || 0;

    // Get recent books with chapter counts
    const recentBooks = await db
      .select({
        title: books.title,
        status: books.status,
        chapterCount: sql<number>`COUNT(${chapters.id})`,
        createdAt: books.createdAt
      })
      .from(books)
      .leftJoin(chapters, eq(books.id, chapters.bookId))
      .where(and(gte(books.createdAt, startDate), lte(books.createdAt, endDate)))
      .groupBy(books.id, books.title, books.status, books.createdAt)
      .orderBy(desc(books.createdAt))
      .limit(10);

    const data = [
      ...booksByStatus.map((item: any) => ({
        name: item.status || 'Unknown',
        value: Number(item.count),
        category: 'book_status'
      })),
      {
        name: 'Total Chapters',
        value: Number(totalChapters),
        category: 'chapters'
      },
      ...recentBooks.map((book: any) => ({
        title: book.title,
        status: book.status,
        chapters: Number(book.chapterCount),
        created: book.createdAt,
        category: 'recent_books'
      }))
    ];

    return {
      data,
      metadata: {
        totalRecords: data.length,
        timeRange,
        lastUpdated: new Date().toISOString(),
        dataSource: 'content_performance'
      }
    };
  }

  /**
   * Get author analytics data
   */
  private async getAuthorAnalyticsData(timeRange: string, filters?: Record<string, any>): Promise<DashboardDataResponse> {
    const { startDate, endDate } = this.getTimeRangeDates(timeRange);
    
    // Get total authors
    const totalAuthorsResult = await db
      .select({ count: count() })
      .from(users)
      .where(and(
        eq(users.isAuthor, true),
        gte(users.createdAt, startDate),
        lte(users.createdAt, endDate)
      ));
    
    const totalAuthors = totalAuthorsResult[0]?.count || 0;

    // Get founding authors
    const foundingAuthorsResult = await db
      .select({ count: count() })
      .from(users)
      .where(and(
        eq(users.isFoundingAuthor, true),
        gte(users.createdAt, startDate),
        lte(users.createdAt, endDate)
      ));
    
    const foundingAuthors = foundingAuthorsResult[0]?.count || 0;

    // Get authors by subscription tier
    const authorsByTier = await db
      .select({
        tier: users.subscriptionTier,
        count: count()
      })
      .from(users)
      .where(and(
        eq(users.isAuthor, true),
        gte(users.createdAt, startDate),
        lte(users.createdAt, endDate)
      ))
      .groupBy(users.subscriptionTier);

    const data = [
      { name: 'Total Authors', value: Number(totalAuthors) },
      { name: 'Founding Authors', value: Number(foundingAuthors) },
      ...authorsByTier.map((item: any) => ({
        name: `${item.tier || 'Free'} Authors`,
        value: Number(item.count),
        category: 'tier_distribution'
      }))
    ];

    return {
      data,
      metadata: {
        totalRecords: data.length,
        timeRange,
        lastUpdated: new Date().toISOString(),
        dataSource: 'author_analytics'
      }
    };
  }

  /**
   * Get reader analytics data
   */
  private async getReaderAnalyticsData(timeRange: string, filters?: Record<string, any>): Promise<DashboardDataResponse> {
    const { startDate, endDate } = this.getTimeRangeDates(timeRange);
    
    // Get total readers (non-authors)
    const totalReadersResult = await db
      .select({ count: count() })
      .from(users)
      .where(and(
        sql`(is_author != true OR is_author IS NULL)`,
        gte(users.createdAt, startDate),
        lte(users.createdAt, endDate)
      ));
    
    const totalReaders = totalReadersResult[0]?.count || 0;

    // Get founding readers
    const foundingReadersResult = await db
      .select({ count: count() })
      .from(users)
      .where(and(
        eq(users.isFoundingReader, true),
        gte(users.createdAt, startDate),
        lte(users.createdAt, endDate)
      ));
    
    const foundingReaders = foundingReadersResult[0]?.count || 0;

    const data = [
      { name: 'Total Readers', value: Number(totalReaders) },
      { name: 'Founding Readers', value: Number(foundingReaders) }
    ];

    return {
      data,
      metadata: {
        totalRecords: data.length,
        timeRange,
        lastUpdated: new Date().toISOString(),
        dataSource: 'reader_analytics'
      }
    };
  }

  /**
   * Get subscription data
   */
  private async getSubscriptionData(timeRange: string, filters?: Record<string, any>): Promise<DashboardDataResponse> {
    const { startDate, endDate } = this.getTimeRangeDates(timeRange);
    
    const subscriptionStats = await db
      .select({
        tier: users.subscriptionTier,
        count: count()
      })
      .from(users)
      .where(and(gte(users.createdAt, startDate), lte(users.createdAt, endDate)))
      .groupBy(users.subscriptionTier);

    const data = subscriptionStats.map((item: any) => ({
      name: item.tier || 'Free',
      value: Number(item.count),
      category: 'subscription_tier'
    }));

    return {
      data,
      metadata: {
        totalRecords: data.length,
        timeRange,
        lastUpdated: new Date().toISOString(),
        dataSource: 'subscription_data'
      }
    };
  }

  /**
   * Get real-time metrics data
   */
  private async getRealTimeMetricsData(timeRange: string, filters?: Record<string, any>): Promise<DashboardDataResponse> {
    // For real-time metrics, we'll provide current system status
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    
    // Get recent user registrations
    const recentRegistrationsResult = await db
      .select({ count: count() })
      .from(users)
      .where(gte(users.createdAt, oneHourAgo));
    
    const recentRegistrations = recentRegistrationsResult[0]?.count || 0;

    // Get recent book creations
    const recentBooksResult = await db
      .select({ count: count() })
      .from(books)
      .where(gte(books.createdAt, oneHourAgo));
    
    const recentBooks = recentBooksResult[0]?.count || 0;

    const data = [
      { name: 'New Users (1h)', value: Number(recentRegistrations) },
      { name: 'New Books (1h)', value: Number(recentBooks) },
      { name: 'System Status', value: 1, status: 'online' },
      { name: 'Database Status', value: 1, status: 'healthy' }
    ];

    return {
      data,
      metadata: {
        totalRecords: data.length,
        timeRange: '1h',
        lastUpdated: new Date().toISOString(),
        dataSource: 'real_time_metrics'
      }
    };
  }

  /**
   * Get time range dates based on timeRange string
   */
  private getTimeRangeDates(timeRange: string): { startDate: Date; endDate: Date } {
    const endDate = new Date();
    let startDate = new Date();

    switch (timeRange) {
      case '1d':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '6m':
        startDate.setMonth(endDate.getMonth() - 6);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    return { startDate, endDate };
  }

  /**
   * Render the collected widget data as a real PDF using PDFKit.
   * Returns a Buffer containing the full PDF bytes.
   */
  private async renderDashboardPdf(
    dashboard: { id: string; name: string; description?: string | null },
    widgets: Array<{ widgetId: string; widgetTitle: string; widgetType: string; data: any; metadata: any }>,
  ): Promise<Buffer> {
    return new Promise<Buffer>((resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', margin: 50, autoFirstPage: true });
        const chunks: Buffer[] = [];
        doc.on('data', (chunk: Buffer) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Cover page
        doc.font('Helvetica-Bold').fontSize(24).fillColor('#1a1a1a')
          .text(dashboard.name || 'Dashboard Export', { align: 'left' });
        doc.moveDown(0.5);
        if (dashboard.description) {
          doc.font('Helvetica').fontSize(11).fillColor('#444')
            .text(dashboard.description, { align: 'left' });
          doc.moveDown(0.5);
        }
        doc.font('Helvetica-Oblique').fontSize(10).fillColor('#666')
          .text(`Exported ${new Date().toLocaleString()}`, { align: 'left' });
        doc.moveDown(0.5);
        doc.font('Helvetica').fontSize(10).fillColor('#666')
          .text(`Dashboard ID: ${dashboard.id}    •    Widgets: ${widgets.length}`, { align: 'left' });
        doc.moveDown(1);
        doc.strokeColor('#cccccc').lineWidth(1)
          .moveTo(doc.x, doc.y).lineTo(doc.page.width - doc.page.margins.right, doc.y).stroke();
        doc.moveDown(1);

        if (widgets.length === 0) {
          doc.font('Helvetica-Oblique').fontSize(12).fillColor('#888')
            .text('This dashboard has no widgets to export.', { align: 'left' });
        }

        widgets.forEach((widget, idx) => {
          if (idx > 0) doc.addPage();

          doc.font('Helvetica-Bold').fontSize(16).fillColor('#1a1a1a')
            .text(widget.widgetTitle || `Widget ${widget.widgetId}`);
          doc.moveDown(0.25);
          doc.font('Helvetica').fontSize(10).fillColor('#777')
            .text(`Type: ${widget.widgetType || 'unknown'}    •    ID: ${widget.widgetId}`);
          doc.moveDown(0.75);

          const dataRows = this.flattenForPdf(widget.data);
          if (dataRows.length === 0) {
            doc.font('Helvetica-Oblique').fontSize(11).fillColor('#888')
              .text('No data available for this widget.');
          } else {
            doc.font('Helvetica-Bold').fontSize(11).fillColor('#1a1a1a').text('Data');
            doc.moveDown(0.25);
            doc.font('Helvetica').fontSize(10).fillColor('#222');
            for (const row of dataRows) {
              doc.text(`• ${row.key}: ${row.value}`, { indent: 10 });
            }
          }

          if (widget.metadata && Object.keys(widget.metadata).length > 0) {
            doc.moveDown(0.75);
            doc.font('Helvetica-Bold').fontSize(11).fillColor('#1a1a1a').text('Metadata');
            doc.moveDown(0.25);
            doc.font('Helvetica').fontSize(10).fillColor('#222');
            const metaRows = this.flattenForPdf(widget.metadata);
            for (const row of metaRows) {
              doc.text(`• ${row.key}: ${row.value}`, { indent: 10 });
            }
          }
        });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Flatten arbitrary widget data into key/value rows that print well in PDF.
   * Arrays of primitives are joined; arrays of objects are listed as "[i] field=value".
   */
  private flattenForPdf(value: any, prefix = ''): Array<{ key: string; value: string }> {
    const out: Array<{ key: string; value: string }> = [];
    if (value === null || value === undefined) return out;

    if (Array.isArray(value)) {
      if (value.length === 0) {
        out.push({ key: prefix || 'items', value: '(empty)' });
        return out;
      }
      const allPrimitive = value.every(v => v === null || ['string', 'number', 'boolean'].includes(typeof v));
      if (allPrimitive) {
        out.push({ key: prefix || 'items', value: value.join(', ') });
        return out;
      }
      value.slice(0, 50).forEach((item, i) => {
        const itemPrefix = `${prefix || 'item'}[${i}]`;
        out.push(...this.flattenForPdf(item, itemPrefix));
      });
      if (value.length > 50) out.push({ key: `${prefix || 'items'} (truncated)`, value: `${value.length - 50} more rows omitted` });
      return out;
    }

    if (typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) {
        const nextKey = prefix ? `${prefix}.${k}` : k;
        out.push(...this.flattenForPdf(v, nextKey));
      }
      return out;
    }

    out.push({ key: prefix, value: String(value) });
    return out;
  }

  async exportDashboardData(dashboardId: string, format: 'json' | 'csv' | 'pdf'): Promise<Buffer | string> {
    try {
      // Get dashboard configuration
      const dashboard = await storage.getDashboardData(dashboardId);
      if (!dashboard) {
        throw new Error('Dashboard not found');
      }

      // Collect data from all widgets
      const exportData = [];
      for (const widget of dashboard.widgets) {
        const widgetData = await this.getWidgetData({
          dataSource: widget.configuration.dataSource || widget.dataSource,
          timeRange: widget.configuration.timeRange || '30d',
          filters: widget.configuration.filters,
          aggregation: widget.configuration.aggregation,
          groupBy: widget.configuration.groupBy
        });

        exportData.push({
          widgetId: widget.id,
          widgetTitle: widget.title,
          widgetType: widget.type,
          data: widgetData.data,
          metadata: widgetData.metadata
        });
      }

      switch (format) {
        case 'json':
          return JSON.stringify({
            dashboard: {
              id: dashboard.id,
              name: dashboard.name,
              description: dashboard.description,
              exportedAt: new Date().toISOString()
            },
            widgets: exportData
          }, null, 2);

        case 'csv':
          return this.convertToCSV(exportData);

        case 'pdf': {
          const description = typeof (dashboard as { description?: unknown }).description === 'string'
            ? (dashboard as { description: string }).description
            : null;
          return await this.renderDashboardPdf(
            { id: dashboard.id, name: dashboard.name, description },
            exportData,
          );
        }

        default:
          throw new Error(`Unsupported export format: ${format}`);
      }
    } catch (error) {
      console.error('Error exporting dashboard data:', error);
      throw error;
    }
  }

  /**
   * Convert data to CSV format
   */
  private convertToCSV(data: any[]): string {
    if (!data.length) return '';

    const headers = ['Widget ID', 'Widget Title', 'Widget Type', 'Data'];
    const rows = data.map((widget: any) => [
      widget.widgetId,
      widget.widgetTitle,
      widget.widgetType,
      JSON.stringify(widget.data)
    ]);

    return [headers, ...rows]
      .map((row: any) => row.map((cell: any) => `"${cell}"`).join(','))
      .join('\n');
  }
}

export const dashboardDataService = new DashboardDataService();