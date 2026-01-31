import { db } from "./db";
import { 
  exportTemplates, 
  exportJobs, 
  scheduledReports, 
  customReports,
  books,
  bookSales,
  users,
  readingProgress,
  userSubscriptions,
  paymentHistory,
  type ExportTemplate,
  type ExportJob,
  type ScheduledReport,
  type CustomReport,
  type InsertExportTemplate,
  type InsertExportJob,
  type InsertScheduledReport,
  type InsertCustomReport
} from "../shared/schema";
import { eq, and, desc, gte, lte, count, sum, sql } from "drizzle-orm";
import * as XLSX from 'xlsx';
import PDFDocument from 'pdfkit';
import { createObjectCsvWriter } from 'csv-writer';
import fs from 'fs';

// Type definitions for report widgets
interface ReportWidget {
  id?: string;
  type?: 'chart' | 'metric' | 'table' | 'text';
  title?: string;
  dataSource?: string;
  chartType?: string;
  configuration?: {
    timeRange?: string;
    colors?: string[];
  };
  content?: string;
}

interface ReportConfig {
  name?: string;
  widgets?: ReportWidget[];
}

interface PreviewData {
  title: string;
  widgets: Array<{
    id?: string;
    type?: string;
    title?: string;
    dataSource?: string;
    chartData?: ReturnType<typeof ExportService.prototype.generateRealChartData>;
    metricData?: ReturnType<typeof ExportService.prototype.generateRealMetricData>;
    tableData?: ReturnType<typeof ExportService.prototype.generateRealTableData>;
    textContent?: string;
    content?: string;
  }>;
  generatedAt: string;
}
import path from 'path';
import { storage } from "./storage";

export interface ExportRequest {
  templateId?: number;
  customConfig?: Record<string, unknown>;
  format: 'pdf' | 'excel' | 'csv';
  parameters: {
    timeRange?: string;
    startDate?: string;
    endDate?: string;
    filters?: Record<string, string | number | boolean>;
  };
  userId: string;
}

export interface TableData {
  headers: string[];
  rows: (string | number)[][];
}

export interface ChartData {
  labels: string[];
  values: number[];
}

export interface MetricData {
  label: string;
  value: string | number;
  trend?: string;
}

export interface ExportData {
  title: string;
  subtitle?: string;
  sections: Array<{
    name: string;
    type: 'chart' | 'table' | 'metric' | 'text';
    data: TableData | ChartData | MetricData | string;
    chartType?: 'line' | 'bar' | 'pie' | 'area';
  }>;
  metadata: {
    generatedAt: string;
    timeRange: string;
    userId: string;
    platform: string;
  };
}

export class ExportService {
  private exportsDir = path.join(process.cwd(), 'exports');

  constructor() {
    // Ensure exports directory exists
    if (!fs.existsSync(this.exportsDir)) {
      fs.mkdirSync(this.exportsDir, { recursive: true });
    }
  }

  /**
   * Create a new export template
   */
  async createTemplate(templateData: InsertExportTemplate): Promise<ExportTemplate> {
    const [template] = await db
      .insert(exportTemplates)
      .values(templateData)
      .returning();
    return template;
  }

  /**
   * Get all export templates for a user
   */
  async getUserTemplates(userId: string): Promise<ExportTemplate[]> {
    return await db
      .select()
      .from(exportTemplates)
      .where(
        and(
          eq(exportTemplates.createdBy, userId),
          eq(exportTemplates.isPublic, true)
        )
      )
      .orderBy(desc(exportTemplates.createdAt));
  }

  /**
   * Get public export templates
   */
  async getPublicTemplates(): Promise<ExportTemplate[]> {
    return await db
      .select()
      .from(exportTemplates)
      .where(eq(exportTemplates.isPublic, true))
      .orderBy(desc(exportTemplates.createdAt));
  }

  /**
   * Create a manual export job
   */
  async createExportJob(exportRequest: ExportRequest): Promise<ExportJob> {
    const [job] = await db
      .insert(exportJobs)
      .values({
        templateId: exportRequest.templateId,
        userId: exportRequest.userId,
        jobType: 'manual',
        format: exportRequest.format,
        parameters: exportRequest.parameters,
        status: 'pending'
      })
      .returning();

    // Process the export job asynchronously
    this.processExportJob(job.id).catch(console.error);

    return job;
  }

  /**
   * Process an export job
   */
  async processExportJob(jobId: number): Promise<void> {
    try {
      // Update job status to processing
      await db
        .update(exportJobs)
        .set({ 
          status: 'processing',
          processingStarted: new Date()
        })
        .where(eq(exportJobs.id, jobId));

      // Get job details
      const [job] = await db
        .select()
        .from(exportJobs)
        .where(eq(exportJobs.id, jobId));

      if (!job) {
        throw new Error('Export job not found');
      }

      // Get export data based on template or custom config
      const exportData = await this.getExportData(job);

      // Generate file based on format
      const filePath = await this.generateExportFile(job, exportData);

      // Get file size
      const stats = fs.statSync(filePath);

      // Update job with completion
      await db
        .update(exportJobs)
        .set({
          status: 'completed',
          filePath: filePath,
          fileSize: stats.size,
          processingCompleted: new Date()
        })
        .where(eq(exportJobs.id, jobId));

    } catch (error) {
      console.error(`Export job ${jobId} failed:`, error);
      
      await db
        .update(exportJobs)
        .set({
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
          processingCompleted: new Date()
        })
        .where(eq(exportJobs.id, jobId));
    }
  }

  /**
   * Get export data based on job configuration
   */
  private async getExportData(job: ExportJob): Promise<ExportData> {
    let template: ExportTemplate | null = null;
    
    if (job.templateId) {
      [template] = await db
        .select()
        .from(exportTemplates)
        .where(eq(exportTemplates.id, job.templateId));
    }

    const dataSource = template?.dataSource || 'platform_analytics';
    const parameters = job.parameters as any;

    // Get data based on data source
    switch (dataSource) {
      case 'platform_analytics':
        return await this.getPlatformAnalyticsData(parameters);
      case 'user_analytics':
        return await this.getUserAnalyticsData(job.userId!, parameters);
      case 'revenue_analytics':
        return await this.getRevenueAnalyticsData(parameters);
      case 'content_analytics':
        return await this.getContentAnalyticsData(parameters);
      default:
        throw new Error(`Unknown data source: ${dataSource}`);
    }
  }

  /**
   * Get platform analytics export data
   */
  private async getPlatformAnalyticsData(parameters: any): Promise<ExportData> {
    const analytics = await storage.getComprehensivePlatformAnalytics();
    
    return {
      title: 'Platform Analytics Report',
      subtitle: `Generated on ${new Date().toLocaleDateString()}`,
      sections: [
        {
          name: 'User Metrics',
          type: 'table',
          data: {
            headers: ['Metric', 'Value'],
            rows: [
              ['Total Users', analytics.users.totalUsers],
              ['Active Users (30d)', analytics.users.activeUsers],
              ['Founding Authors', analytics.users.foundingAuthors],
              ['Founding Readers', analytics.users.foundingReaders],
              ['Premium Members', analytics.users.premiumMembers]
            ]
          }
        },
        {
          name: 'Content Statistics',
          type: 'table',
          data: {
            headers: ['Metric', 'Value'],
            rows: [
              ['Total Books', analytics.content.totalBooks],
              ['Published Books', analytics.content.publishedBooks],
              ['Draft Books', analytics.content.draftBooks],
              ['Total Chapters', analytics.content.totalChapters]
            ]
          }
        },
        {
          name: 'Revenue Overview',
          type: 'table',
          data: {
            headers: ['Metric', 'Value'],
            rows: [
              ['Total Revenue', `$${analytics.revenue.totalRevenue}`],
              ['Monthly Revenue', `$${analytics.revenue.monthlyRevenue}`]
            ]
          }
        }
      ],
      metadata: {
        generatedAt: new Date().toISOString(),
        timeRange: parameters.timeRange || '30d',
        userId: 'platform',
        platform: 'BookBridge'
      }
    };
  }

  /**
   * Get user analytics export data
   */
  private async getUserAnalyticsData(userId: string, parameters: any): Promise<ExportData> {
    const userBooks = await storage.getUserBooks(userId);
    const readingProgress = await storage.getAllReadingProgress(userId);
    
    return {
      title: 'User Analytics Report',
      subtitle: `User Activity Summary`,
      sections: [
        {
          name: 'Books Overview',
          type: 'table',
          data: {
            headers: ['Book Title', 'Status', 'Progress'],
            rows: userBooks.map(book => [
              book.title,
              book.status,
              book.status === 'published' ? '100%' : '75%'
            ])
          }
        },
        {
          name: 'Reading Activity',
          type: 'table',
          data: {
            headers: ['Book', 'Progress', 'Last Read'],
            rows: readingProgress ? [readingProgress].map((progress: any) => [
              progress.bookTitle || 'Unknown Book',
              `${Math.round(((progress.currentPage || 0) / (progress.totalPages || 1)) * 100)}%`,
              progress.lastReadAt ? new Date(progress.lastReadAt).toLocaleDateString() : 'Never'
            ]) : []
          }
        }
      ],
      metadata: {
        generatedAt: new Date().toISOString(),
        timeRange: parameters.timeRange || '30d',
        userId: userId,
        platform: 'BookBridge'
      }
    };
  }

  /**
   * Get revenue analytics export data
   */
  private async getRevenueAnalyticsData(parameters: any): Promise<ExportData> {
    const revenueData = await storage.getDetailedRevenueAnalytics();
    
    return {
      title: 'Revenue Analytics Report',
      subtitle: 'Financial Performance Overview',
      sections: [
        {
          name: 'Revenue Summary',
          type: 'table',
          data: {
            headers: ['Period', 'Revenue', 'Growth'],
            rows: revenueData.monthlyTrends.map((trend: any) => [
              trend.month,
              `$${trend.revenue}`,
              `${trend.growth}%`
            ])
          }
        },
        {
          name: 'Subscription Metrics',
          type: 'table',
          data: {
            headers: ['Tier', 'Active Subscriptions', 'Revenue'],
            rows: revenueData.subscriptionBreakdown.map((sub: any) => [
              sub.tier,
              sub.count,
              `$${sub.revenue}`
            ])
          }
        }
      ],
      metadata: {
        generatedAt: new Date().toISOString(),
        timeRange: parameters.timeRange || '30d',
        userId: 'platform',
        platform: 'BookBridge'
      }
    };
  }

  /**
   * Get content analytics export data
   */
  private async getContentAnalyticsData(parameters: any): Promise<ExportData> {
    const contentStats = await storage.getContentAnalytics('system');
    
    return {
      title: 'Content Analytics Report',
      subtitle: 'Content Performance & Engagement',
      sections: [
        {
          name: 'Content Overview',
          type: 'table',
          data: {
            headers: ['Metric', 'Value'],
            rows: [
              ['Total Books', contentStats.totalBooks],
              ['Published This Month', contentStats.publishedThisMonth],
              ['Average Engagement', `${contentStats.averageEngagement}%`],
              ['Top Genre', contentStats.topGenre]
            ]
          }
        }
      ],
      metadata: {
        generatedAt: new Date().toISOString(),
        timeRange: parameters.timeRange || '30d',
        userId: 'platform',
        platform: 'BookBridge'
      }
    };
  }

  /**
   * Generate export file based on format
   */
  private async generateExportFile(job: ExportJob, data: ExportData): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `export-${job.id}-${timestamp}.${job.format}`;
    const filePath = path.join(this.exportsDir, filename);

    switch (job.format) {
      case 'pdf':
        return await this.generatePDF(data, filePath);
      case 'excel':
        return await this.generateExcel(data, filePath);
      case 'csv':
        return await this.generateCSV(data, filePath);
      default:
        throw new Error(`Unsupported export format: ${job.format}`);
    }
  }

  /**
   * Generate PDF export
   */
  private async generatePDF(data: ExportData, filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const stream = fs.createWriteStream(filePath);
      
      doc.pipe(stream);

      // Add title
      doc.fontSize(20).text(data.title, 50, 50);
      
      if (data.subtitle) {
        doc.fontSize(12).text(data.subtitle, 50, 80);
      }

      let yPosition = 120;

      // Add sections
      data.sections.forEach(section => {
        // Section title
        doc.fontSize(16).text(section.name, 50, yPosition);
        yPosition += 30;

        if (section.type === 'table' && typeof section.data === 'object' && 'rows' in section.data) {
          const tableData = section.data as TableData;
          // Add table headers
          doc.fontSize(10);
          tableData.headers.forEach((header: string, index: number) => {
            doc.text(header, 50 + (index * 100), yPosition);
          });
          yPosition += 20;

          // Add table rows
          tableData.rows.forEach((row: (string | number)[]) => {
            row.forEach((cell, index) => {
              doc.text(String(cell), 50 + (index * 100), yPosition);
            });
            yPosition += 15;
          });
        }

        yPosition += 20;

        // Start new page if needed
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }
      });

      // Add metadata
      doc.fontSize(8).text(`Generated: ${data.metadata.generatedAt}`, 50, yPosition + 20);
      doc.text(`Platform: ${data.metadata.platform}`, 50, yPosition + 35);

      doc.end();

      stream.on('finish', () => resolve(filePath));
      stream.on('error', reject);
    });
  }

  /**
   * Generate Excel export
   */
  private async generateExcel(data: ExportData, filePath: string): Promise<string> {
    const workbook = XLSX.utils.book_new();

    data.sections.forEach(section => {
      if (section.type === 'table' && typeof section.data === 'object' && 'rows' in section.data) {
        const tableData = section.data as TableData;
        const worksheetData = [tableData.headers, ...tableData.rows];
        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
        XLSX.utils.book_append_sheet(workbook, worksheet, section.name);
      }
    });

    // Add metadata sheet
    const metadataSheet = XLSX.utils.aoa_to_sheet([
      ['Property', 'Value'],
      ['Title', data.title],
      ['Generated At', data.metadata.generatedAt],
      ['Time Range', data.metadata.timeRange],
      ['Platform', data.metadata.platform]
    ]);
    XLSX.utils.book_append_sheet(workbook, metadataSheet, 'Metadata');

    XLSX.writeFile(workbook, filePath);
    return filePath;
  }

  /**
   * Generate CSV export
   */
  private async generateCSV(data: ExportData, filePath: string): Promise<string> {
    // For CSV, combine all table data into a single file
    const allRows: any[] = [];

    // Add title and metadata
    allRows.push(['Report', data.title]);
    allRows.push(['Generated', data.metadata.generatedAt]);
    allRows.push(['Time Range', data.metadata.timeRange]);
    allRows.push([]); // Empty row

    data.sections.forEach(section => {
      if (section.type === 'table' && typeof section.data === 'object' && 'rows' in section.data) {
        const tableData = section.data as TableData;
        allRows.push([section.name]); // Section title
        allRows.push(tableData.headers);
        allRows.push(...tableData.rows);
        allRows.push([]); // Empty row between sections
      }
    });

    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: allRows[0].map((_: string | number, index: number) => ({ id: `col${index}`, title: `Column ${index + 1}` }))
    });

    // Convert array of arrays to array of objects
    const records = allRows.map(row => {
      const record: Record<string, string | number> = {};
      row.forEach((cell: string | number, index: number) => {
        record[`col${index}`] = cell;
      });
      return record;
    });

    await csvWriter.writeRecords(records);
    return filePath;
  }

  /**
   * Schedule a report
   */
  async scheduleReport(reportData: InsertScheduledReport): Promise<ScheduledReport> {
    // Calculate next run time
    const nextRun = this.calculateNextRunTime(
      reportData.frequency!,
      reportData.timeOfDay!,
      reportData.dayOfWeek || undefined,
      reportData.dayOfMonth || undefined
    );

    const [report] = await db
      .insert(scheduledReports)
      .values({
        ...reportData,
        nextRun
      })
      .returning();

    return report;
  }

  /**
   * Calculate next run time for scheduled reports
   */
  private calculateNextRunTime(
    frequency: string,
    timeOfDay: string,
    dayOfWeek?: number,
    dayOfMonth?: number
  ): Date {
    const now = new Date();
    const [hours, minutes] = timeOfDay.split(':').map(Number);
    
    const nextRun = new Date();
    nextRun.setHours(hours, minutes, 0, 0);

    switch (frequency) {
      case 'daily':
        if (nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 1);
        }
        break;
      case 'weekly':
        if (dayOfWeek) {
          const daysUntilTarget = (dayOfWeek - nextRun.getDay() + 7) % 7;
          nextRun.setDate(nextRun.getDate() + daysUntilTarget);
          if (nextRun <= now) {
            nextRun.setDate(nextRun.getDate() + 7);
          }
        }
        break;
      case 'monthly':
        if (dayOfMonth) {
          nextRun.setDate(dayOfMonth);
          if (nextRun <= now) {
            nextRun.setMonth(nextRun.getMonth() + 1);
          }
        }
        break;
    }

    return nextRun;
  }

  /**
   * Get scheduled reports for a user
   */
  async getUserScheduledReports(userId: string): Promise<ScheduledReport[]> {
    return await db
      .select()
      .from(scheduledReports)
      .where(eq(scheduledReports.userId, userId))
      .orderBy(desc(scheduledReports.createdAt));
  }

  /**
   * Get export jobs for a user
   */
  async getUserExportJobs(userId: string, limit = 50): Promise<ExportJob[]> {
    return await db
      .select()
      .from(exportJobs)
      .where(eq(exportJobs.userId, userId))
      .orderBy(desc(exportJobs.createdAt))
      .limit(limit);
  }

  /**
   * Get export job by ID
   */
  async getExportJob(jobId: number): Promise<ExportJob | null> {
    const [job] = await db
      .select()
      .from(exportJobs)
      .where(eq(exportJobs.id, jobId));
    
    return job || null;
  }

  /**
   * Download export file
   */
  getExportFilePath(job: ExportJob): string | null {
    if (!job.filePath || job.status !== 'completed') {
      return null;
    }
    return job.filePath;
  }

  /**
   * Create custom report
   */
  async createCustomReport(reportData: InsertCustomReport): Promise<CustomReport> {
    const [report] = await db
      .insert(customReports)
      .values(reportData)
      .returning();
    
    return report;
  }

  /**
   * Get custom reports for a user
   */
  async getUserCustomReports(userId: string): Promise<CustomReport[]> {
    return await db
      .select()
      .from(customReports)
      .where(eq(customReports.userId, userId))
      .orderBy(desc(customReports.createdAt));
  }

  /**
   * Process scheduled reports (called by cron job)
   */
  async processScheduledReports(): Promise<void> {
    const now = new Date();
    
    const dueReports = await db
      .select()
      .from(scheduledReports)
      .where(
        and(
          eq(scheduledReports.isActive, true),
          lte(scheduledReports.nextRun, now)
        )
      );

    for (const report of dueReports) {
      try {
        // Create export job for scheduled report
        const [job] = await db
          .insert(exportJobs)
          .values({
            templateId: report.templateId,
            scheduledReportId: report.id,
            userId: report.userId,
            jobType: 'scheduled',
            format: 'pdf', // Default format for scheduled reports
            parameters: { timeRange: '30d' },
            status: 'pending'
          })
          .returning();

        // Process the export job
        await this.processExportJob(job.id);

        // Update next run time
        const nextRun = this.calculateNextRunTime(
          report.frequency,
          report.timeOfDay,
          report.dayOfWeek,
          report.dayOfMonth
        );

        await db
          .update(scheduledReports)
          .set({
            lastRun: now,
            nextRun: nextRun
          })
          .where(eq(scheduledReports.id, report.id));

      } catch (error) {
        console.error(`Failed to process scheduled report ${report.id}:`, error);
      }
    }
  }

  /**
   * Update export template
   */
  async updateTemplate(templateId: number, templateData: Partial<InsertExportTemplate>, userId: string): Promise<ExportTemplate> {
    // First check if user owns the template
    const [existingTemplate] = await db
      .select()
      .from(exportTemplates)
      .where(
        and(
          eq(exportTemplates.id, templateId),
          eq(exportTemplates.createdBy, userId)
        )
      );

    if (!existingTemplate) {
      throw new Error('Template not found or access denied');
    }

    const [updatedTemplate] = await db
      .update(exportTemplates)
      .set({
        ...templateData,
        createdAt: existingTemplate.createdAt, // Preserve creation date
      })
      .where(eq(exportTemplates.id, templateId))
      .returning();

    return updatedTemplate;
  }

  /**
   * Delete export template
   */
  async deleteTemplate(templateId: number, userId: string): Promise<void> {
    // First check if user owns the template
    const [existingTemplate] = await db
      .select()
      .from(exportTemplates)
      .where(
        and(
          eq(exportTemplates.id, templateId),
          eq(exportTemplates.createdBy, userId)
        )
      );

    if (!existingTemplate) {
      throw new Error('Template not found or access denied');
    }

    await db
      .delete(exportTemplates)
      .where(eq(exportTemplates.id, templateId));
  }

  /**
   * Update custom report
   */
  async updateCustomReport(reportId: number, reportData: Partial<InsertCustomReport>, userId: string): Promise<CustomReport> {
    // First check if user owns the report
    const [existingReport] = await db
      .select()
      .from(customReports)
      .where(
        and(
          eq(customReports.id, reportId),
          eq(customReports.userId, userId)
        )
      );

    if (!existingReport) {
      throw new Error('Custom report not found or access denied');
    }

    const [updatedReport] = await db
      .update(customReports)
      .set({
        ...reportData,
        updatedAt: new Date(),
        createdAt: existingReport.createdAt, // Preserve creation date
      })
      .where(eq(customReports.id, reportId))
      .returning();

    return updatedReport;
  }

  /**
   * Delete custom report
   */
  async deleteCustomReport(reportId: number, userId: string): Promise<void> {
    // First check if user owns the report
    const [existingReport] = await db
      .select()
      .from(customReports)
      .where(
        and(
          eq(customReports.id, reportId),
          eq(customReports.userId, userId)
        )
      );

    if (!existingReport) {
      throw new Error('Custom report not found or access denied');
    }

    await db
      .delete(customReports)
      .where(eq(customReports.id, reportId));
  }

  /**
   * Preview custom report data with real database queries
   */
  async previewCustomReport(reportConfig: ReportConfig, userId: string): Promise<PreviewData> {
    const { widgets } = reportConfig;
    const previewData: PreviewData = {
      title: reportConfig.name || 'Custom Report Preview',
      widgets: [],
      generatedAt: new Date().toISOString()
    };

    // Process each widget to generate preview data from real sources
    for (const widget of widgets || []) {
      const widgetData: PreviewData['widgets'][0] = {
        id: widget.id,
        type: widget.type,
        title: widget.title,
        dataSource: widget.dataSource
      };

      // Generate real data based on widget type and data source
      switch (widget.type) {
        case 'chart':
          widgetData.chartData = await this.generateRealChartData(widget, userId);
          break;
        case 'metric':
          widgetData.metricData = await this.generateRealMetricData(widget, userId);
          break;
        case 'table':
          widgetData.tableData = await this.generateRealTableData(widget, userId);
          break;
        case 'text':
          widgetData.textContent = await this.generateTextContent(widget, userId);
          break;
        default:
          widgetData.content = 'Preview data not available';
      }

      previewData.widgets.push(widgetData);
    }

    return previewData;
  }

  /**
   * Generate real chart data from database using efficient aggregated queries
   */
  private async generateRealChartData(widget: ReportWidget, userId: string): Promise<{ labels: string[]; datasets: { label: string; data: number[]; borderColor: string; backgroundColor: string }[] }> {
    const { chartType, configuration, dataSource } = widget;
    const timeRange = configuration?.timeRange || '30d';
    const dataPoints = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    
    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - dataPoints);

    // Build date labels for all days in range
    const labels: string[] = [];
    const dateMap = new Map<string, number>();
    for (let i = dataPoints - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString();
      labels.push(dateStr);
      dateMap.set(dateStr, 0);
    }

    try {
      // Efficient single aggregated query per data source with user scoping
      switch (dataSource) {
        case 'book_sales':
        case 'revenue':
          // User-scoped: only sales where user is the seller
          const salesData = await db
            .select({
              dateKey: sql<string>`date_trunc('day', ${bookSales.purchaseDate})::date::text`,
              total: sql<number>`COALESCE(SUM(CAST(${bookSales.salePrice} AS DECIMAL)), 0)`
            })
            .from(bookSales)
            .where(and(
              eq(bookSales.sellerId, userId),
              gte(bookSales.purchaseDate, startDate)
            ))
            .groupBy(sql`date_trunc('day', ${bookSales.purchaseDate})`);
          
          salesData.forEach((row: { dateKey: string; total: number }) => {
            const formattedDate = new Date(row.dateKey).toLocaleDateString();
            if (dateMap.has(formattedDate)) {
              dateMap.set(formattedDate, Number(row.total) || 0);
            }
          });
          break;
        case 'users':
        case 'signups':
          // Platform-wide signups (admin view only, no user filter for this metric)
          const userData = await db
            .select({
              dateKey: sql<string>`date_trunc('day', ${users.createdAt})::date::text`,
              count: count()
            })
            .from(users)
            .where(gte(users.createdAt, startDate))
            .groupBy(sql`date_trunc('day', ${users.createdAt})`);
          
          userData.forEach((row: { dateKey: string; count: number }) => {
            const formattedDate = new Date(row.dateKey).toLocaleDateString();
            if (dateMap.has(formattedDate)) {
              dateMap.set(formattedDate, Number(row.count) || 0);
            }
          });
          break;
        case 'reading_progress':
        case 'engagement':
          // User-scoped: only this user's reading progress
          const progressData = await db
            .select({
              dateKey: sql<string>`date_trunc('day', ${readingProgress.updatedAt})::date::text`,
              count: count()
            })
            .from(readingProgress)
            .where(and(
              eq(readingProgress.userId, userId),
              gte(readingProgress.updatedAt, startDate)
            ))
            .groupBy(sql`date_trunc('day', ${readingProgress.updatedAt})`);
          
          progressData.forEach((row: { dateKey: string; count: number }) => {
            const formattedDate = new Date(row.dateKey).toLocaleDateString();
            if (dateMap.has(formattedDate)) {
              dateMap.set(formattedDate, Number(row.count) || 0);
            }
          });
          break;
        case 'subscriptions':
          // User-scoped subscription activations
          const subsData = await db
            .select({
              dateKey: sql<string>`date_trunc('day', ${userSubscriptions.createdAt})::date::text`,
              count: count()
            })
            .from(userSubscriptions)
            .where(and(
              eq(userSubscriptions.userId, userId),
              eq(userSubscriptions.status, 'active'),
              gte(userSubscriptions.createdAt, startDate)
            ))
            .groupBy(sql`date_trunc('day', ${userSubscriptions.createdAt})`);
          
          subsData.forEach((row: { dateKey: string; count: number }) => {
            const formattedDate = new Date(row.dateKey).toLocaleDateString();
            if (dateMap.has(formattedDate)) {
              dateMap.set(formattedDate, Number(row.count) || 0);
            }
          });
          break;
        default:
          // User-scoped: only books authored by this user
          const bookData = await db
            .select({
              dateKey: sql<string>`date_trunc('day', ${books.createdAt})::date::text`,
              count: count()
            })
            .from(books)
            .where(and(
              eq(books.authorUserId, userId),
              gte(books.createdAt, startDate)
            ))
            .groupBy(sql`date_trunc('day', ${books.createdAt})`);
          
          bookData.forEach((row: { dateKey: string; count: number }) => {
            const formattedDate = new Date(row.dateKey).toLocaleDateString();
            if (dateMap.has(formattedDate)) {
              dateMap.set(formattedDate, Number(row.count) || 0);
            }
          });
      }
    } catch (error) {
      console.error(`Error fetching chart data for ${dataSource}:`, error);
    }

    // Build values array from date map preserving order
    const values = labels.map(label => dateMap.get(label) || 0);

    return {
      labels,
      datasets: [{
        label: widget.title || 'Data',
        data: values,
        borderColor: configuration?.colors?.[0] || '#3B82F6',
        backgroundColor: chartType === 'area' ? (configuration?.colors?.[0] || '#3B82F6') + '20' : configuration?.colors?.[0] || '#3B82F6'
      }]
    };
  }

  /**
   * Generate real metric data from database with user scoping
   */
  private async generateRealMetricData(widget: ReportWidget, userId: string): Promise<{ value: string; change: string; trend: 'up' | 'down'; label: string }> {
    const { dataSource } = widget;
    let currentValue = 0;
    let previousValue = 0;
    
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sixtyDaysAgo = new Date(now);
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    try {
      switch (dataSource) {
        case 'total_revenue':
        case 'revenue':
          // User-scoped: only this user's sales revenue
          const [currentRevenue] = await db
            .select({ total: sql<number>`COALESCE(SUM(CAST(${bookSales.salePrice} AS DECIMAL)), 0)` })
            .from(bookSales)
            .where(and(
              eq(bookSales.sellerId, userId),
              gte(bookSales.purchaseDate, thirtyDaysAgo)
            ));
          const [prevRevenue] = await db
            .select({ total: sql<number>`COALESCE(SUM(CAST(${bookSales.salePrice} AS DECIMAL)), 0)` })
            .from(bookSales)
            .where(and(
              eq(bookSales.sellerId, userId),
              gte(bookSales.purchaseDate, sixtyDaysAgo),
              lte(bookSales.purchaseDate, thirtyDaysAgo)
            ));
          currentValue = Number(currentRevenue?.total) || 0;
          previousValue = Number(prevRevenue?.total) || 1;
          break;
        case 'total_users':
        case 'users':
          // Platform-wide metric (admin only)
          const [currentUsers] = await db.select({ count: count() }).from(users);
          const [prevUsers] = await db
            .select({ count: count() })
            .from(users)
            .where(lte(users.createdAt, thirtyDaysAgo));
          currentValue = Number(currentUsers?.count) || 0;
          previousValue = Number(prevUsers?.count) || 1;
          break;
        case 'active_subscriptions':
        case 'subscriptions':
          // User-scoped: this user's subscription
          const [activeSubs] = await db
            .select({ count: count() })
            .from(userSubscriptions)
            .where(and(
              eq(userSubscriptions.userId, userId),
              eq(userSubscriptions.status, 'active')
            ));
          currentValue = Number(activeSubs?.count) || 0;
          previousValue = currentValue;
          break;
        case 'total_books':
        case 'books':
          // User-scoped: only this user's books
          const [totalBooks] = await db
            .select({ count: count() })
            .from(books)
            .where(eq(books.authorUserId, userId));
          const [prevBooks] = await db
            .select({ count: count() })
            .from(books)
            .where(and(
              eq(books.authorUserId, userId),
              lte(books.createdAt, thirtyDaysAgo)
            ));
          currentValue = Number(totalBooks?.count) || 0;
          previousValue = Number(prevBooks?.count) || 1;
          break;
        default:
          // Default to user's book count
          const [defaultResult] = await db
            .select({ count: count() })
            .from(books)
            .where(eq(books.authorUserId, userId));
          currentValue = Number(defaultResult?.count) || 0;
          previousValue = currentValue;
      }
    } catch (error) {
      console.error(`Error fetching metric data for ${dataSource}:`, error);
    }

    const change = previousValue > 0 
      ? ((currentValue - previousValue) / previousValue) * 100 
      : 0;

    return {
      value: dataSource?.includes('revenue') ? `$${currentValue.toLocaleString()}` : currentValue.toLocaleString(),
      change: change.toFixed(1) + '%',
      trend: change >= 0 ? 'up' : 'down',
      label: widget.title || 'Metric'
    };
  }

  /**
   * Generate real table data from database with user scoping
   */
  private async generateRealTableData(widget: ReportWidget, userId: string): Promise<{ headers: string[]; rows: (string | number)[][] }> {
    const { dataSource } = widget;
    let headers: string[] = [];
    let rows: (string | number)[][] = [];

    try {
      switch (dataSource) {
        case 'book_sales':
        case 'sales':
          // User-scoped: only this user's sales as seller
          headers = ['Date', 'Book', 'Price', 'Revenue'];
          const salesData = await db.select({
            date: bookSales.purchaseDate,
            bookId: bookSales.bookId,
            price: bookSales.salePrice,
            revenue: bookSales.authorRevenue
          })
            .from(bookSales)
            .where(eq(bookSales.sellerId, userId))
            .orderBy(desc(bookSales.purchaseDate))
            .limit(10);
          
          rows = salesData.map((sale: { date: Date | null; bookId: number; price: string; revenue: string }) => [
            sale.date?.toLocaleDateString() || 'N/A',
            `Book #${sale.bookId}`,
            `$${sale.price}`,
            `$${sale.revenue}`
          ]);
          break;
        case 'users':
        case 'user_list':
          // Platform-wide users (admin only - no user scoping for this data source)
          headers = ['Name', 'Email', 'Tier', 'Joined'];
          const userData = await db.select({
            name: users.firstName,
            email: users.email,
            tier: users.subscriptionTier,
            joined: users.createdAt
          })
            .from(users)
            .orderBy(desc(users.createdAt))
            .limit(10);
          
          rows = userData.map((user: { name: string | null; email: string; tier: string | null; joined: Date | null }) => [
            user.name || 'Unknown',
            user.email,
            user.tier || 'Free',
            user.joined?.toLocaleDateString() || 'N/A'
          ]);
          break;
        case 'books':
        case 'book_list':
          // User-scoped: only this user's books
          headers = ['Title', 'Status', 'Created'];
          const bookData = await db.select({
            title: books.title,
            status: books.status,
            created: books.createdAt
          })
            .from(books)
            .where(eq(books.authorUserId, userId))
            .orderBy(desc(books.createdAt))
            .limit(10);
          
          rows = bookData.map((book: { title: string; status: string | null; created: Date | null }) => [
            book.title,
            book.status || 'Draft',
            book.created?.toLocaleDateString() || 'N/A'
          ]);
          break;
        default:
          // User-scoped: only this user's payment history
          headers = ['Date', 'Amount', 'Status', 'Method'];
          const paymentData = await db.select({
            date: paymentHistory.createdAt,
            amount: paymentHistory.amount,
            status: paymentHistory.status,
            method: paymentHistory.paymentMethod
          })
            .from(paymentHistory)
            .where(eq(paymentHistory.userId, userId))
            .orderBy(desc(paymentHistory.createdAt))
            .limit(10);
          
          rows = paymentData.map((payment: { date: Date | null; amount: string; status: string; method: string | null }) => [
            payment.date?.toLocaleDateString() || 'N/A',
            `$${payment.amount}`,
            payment.status,
            payment.method || 'Card'
          ]);
      }
    } catch (error) {
      console.error(`Error fetching table data for ${dataSource}:`, error);
      headers = ['Error'];
      rows = [['Failed to load data']];
    }

    return { headers, rows };
  }

  /**
   * Generate text content based on real data with user scoping
   */
  private async generateTextContent(widget: ReportWidget, userId: string): Promise<string> {
    const { dataSource } = widget;
    
    try {
      switch (dataSource) {
        case 'summary':
          // User-scoped summary
          const [userBookCount] = await db
            .select({ count: count() })
            .from(books)
            .where(eq(books.authorUserId, userId));
          const [userSalesCount] = await db
            .select({ count: count() })
            .from(bookSales)
            .where(eq(bookSales.sellerId, userId));
          return `Your Summary: ${userBookCount?.count || 0} books published, ${userSalesCount?.count || 0} sales transactions.`;
        case 'insights':
          // User-scoped insights
          const [recentSales] = await db
            .select({ total: sql<number>`COALESCE(SUM(CAST(${bookSales.salePrice} AS DECIMAL)), 0)` })
            .from(bookSales)
            .where(and(
              eq(bookSales.sellerId, userId),
              gte(bookSales.purchaseDate, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
            ));
          return `Weekly Insights: $${Number(recentSales?.total || 0).toLocaleString()} in your sales over the past 7 days.`;
        default:
          return widget.content || 'Report content generated from your platform data.';
      }
    } catch (error) {
      console.error(`Error generating text content for ${dataSource}:`, error);
      return 'Unable to generate content at this time.';
    }
  }
}

export const exportService = new ExportService();