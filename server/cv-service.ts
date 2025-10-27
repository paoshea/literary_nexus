import { db } from './db';
import { cvTemplates, cvDocuments, cvGenerationLogs, users, books, userAchievements, achievements } from '@shared/schema';
import { eq, and, desc } from 'drizzle-orm';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

interface CVData {
  personalInfo: {
    fullName: string;
    email: string;
    phone?: string;
    location?: string;
    website?: string;
    linkedin?: string;
  };
  summary?: string;
  publications: Array<{
    title: string;
    publisher?: string;
    publicationDate?: string;
    isbn?: string;
    genre?: string;
  }>;
  awards: Array<{
    name: string;
    description: string;
    dateEarned: string;
  }>;
  experience: Array<{
    title: string;
    organization?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    graduationDate?: string;
    field?: string;
  }>;
  skills: string[];
  platformAchievements?: {
    subscriptionTier?: string;
    totalBooks?: number;
    totalAchievements?: number;
  };
}

export class CVService {
  private static async getUserData(userId: string): Promise<any> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    return user;
  }

  private static async getUserBooks(userId: string): Promise<any[]> {
    const userBooks = await db
      .select()
      .from(books)
      .where(eq(books.authorUserId, userId))
      .orderBy(desc(books.createdAt));
    
    return userBooks;
  }

  private static async getUserAchievements(userId: string): Promise<any[]> {
    const userAchievementsData = await db
      .select({
        id: userAchievements.id,
        userId: userAchievements.userId,
        achievementId: userAchievements.achievementId,
        progress: userAchievements.progress,
        isCompleted: userAchievements.isCompleted,
        completedAt: userAchievements.completedAt,
        createdAt: userAchievements.createdAt,
        name: achievements.name,
        description: achievements.description,
        category: achievements.category,
      })
      .from(userAchievements)
      .leftJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(and(
        eq(userAchievements.userId, userId),
        eq(userAchievements.isCompleted, true)
      ))
      .orderBy(desc(userAchievements.completedAt));
    
    return userAchievementsData;
  }

  static async autoPopulateCVData(userId: string): Promise<CVData> {
    const user = await this.getUserData(userId);
    const userBooks = await this.getUserBooks(userId);
    const userAchievements = await this.getUserAchievements(userId);

    const cvData: CVData = {
      personalInfo: {
        fullName: user?.displayName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Unknown',
        email: user?.email || '',
        phone: user?.phone || '',
        location: user?.location || '',
        website: user?.authorWebsite || user?.website || '',
        linkedin: user?.linkedin || '',
      },
      summary: user?.bio || '',
      publications: userBooks.map(book => ({
        title: book.title,
        publisher: book.publisher || 'Self-Published',
        publicationDate: book.publishedDate ? new Date(book.publishedDate).toLocaleDateString() : '',
        isbn: book.isbn || '',
        genre: book.genre || '',
      })),
      awards: userAchievements
        .filter(a => a.category === 'special' || a.category === 'milestone')
        .slice(0, 10)
        .map(achievement => ({
          name: achievement.name,
          description: achievement.description || '',
          dateEarned: achievement.createdAt ? new Date(achievement.createdAt).toLocaleDateString() : '',
        })),
      experience: [],
      education: [],
      skills: [],
      platformAchievements: {
        subscriptionTier: user?.subscriptionTier || 'Free',
        totalBooks: userBooks.length,
        totalAchievements: userAchievements.length,
      },
    };

    return cvData;
  }

  static async generatePDF(cvData: CVData, templateKey: string, customization: any = {}): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 50, bottom: 50, left: 50, right: 50 }
        });

        const chunks: Buffer[] = [];
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        const primaryColor = customization.primaryColor || '#2C3E50';
        const accentColor = customization.accentColor || '#D4A574';

        doc.fontSize(24)
           .fillColor(primaryColor)
           .font('Helvetica-Bold')
           .text(cvData.personalInfo.fullName, { align: 'center' });

        doc.moveDown(0.3);
        doc.fontSize(10)
           .fillColor('#666666')
           .font('Helvetica');

        const contactInfo = [
          cvData.personalInfo.email,
          cvData.personalInfo.phone,
          cvData.personalInfo.location,
          cvData.personalInfo.website
        ].filter(Boolean).join(' • ');

        if (contactInfo) {
          doc.text(contactInfo, { align: 'center' });
        }

        doc.moveDown(1);

        if (cvData.summary) {
          this.addSection(doc, 'Professional Summary', accentColor);
          doc.fontSize(10)
             .fillColor('#333333')
             .font('Helvetica')
             .text(cvData.summary, { align: 'justify' });
          doc.moveDown(1);
        }

        if (cvData.publications && cvData.publications.length > 0) {
          this.addSection(doc, 'Published Works', accentColor);
          cvData.publications.forEach((pub, index) => {
            if (index > 0) doc.moveDown(0.5);
            
            doc.fontSize(11)
               .fillColor('#333333')
               .font('Helvetica-Bold')
               .text(pub.title, { continued: pub.genre ? true : false });

            if (pub.genre) {
              doc.fontSize(9)
                 .fillColor('#666666')
                 .font('Helvetica-Oblique')
                 .text(` (${pub.genre})`, { continued: false });
            }

            const pubDetails = [
              pub.publisher,
              pub.publicationDate,
              pub.isbn ? `ISBN: ${pub.isbn}` : ''
            ].filter(Boolean).join(' • ');

            if (pubDetails) {
              doc.fontSize(9)
                 .fillColor('#666666')
                 .font('Helvetica')
                 .text(pubDetails);
            }
          });
          doc.moveDown(1);
        }

        if (cvData.awards && cvData.awards.length > 0) {
          this.addSection(doc, 'Awards & Recognition', accentColor);
          cvData.awards.forEach((award, index) => {
            if (index > 0) doc.moveDown(0.5);
            
            doc.fontSize(11)
               .fillColor('#333333')
               .font('Helvetica-Bold')
               .text(award.name, { continued: award.dateEarned ? true : false });

            if (award.dateEarned) {
              doc.fontSize(9)
                 .fillColor('#666666')
                 .font('Helvetica')
                 .text(` - ${award.dateEarned}`, { continued: false });
            }

            if (award.description) {
              doc.fontSize(9)
                 .fillColor('#666666')
                 .font('Helvetica')
                 .text(award.description);
            }
          });
          doc.moveDown(1);
        }

        if (cvData.experience && cvData.experience.length > 0) {
          this.addSection(doc, 'Professional Experience', accentColor);
          cvData.experience.forEach((exp, index) => {
            if (index > 0) doc.moveDown(0.5);
            
            doc.fontSize(11)
               .fillColor('#333333')
               .font('Helvetica-Bold')
               .text(exp.title);

            if (exp.organization) {
              doc.fontSize(10)
                 .fillColor('#666666')
                 .font('Helvetica-Oblique')
                 .text(exp.organization);
            }

            const dates = [exp.startDate, exp.endDate || 'Present'].filter(Boolean).join(' - ');
            if (dates) {
              doc.fontSize(9)
                 .fillColor('#666666')
                 .font('Helvetica')
                 .text(dates);
            }

            if (exp.description) {
              doc.fontSize(9)
                 .fillColor('#666666')
                 .font('Helvetica')
                 .text(exp.description);
            }
          });
          doc.moveDown(1);
        }

        if (cvData.education && cvData.education.length > 0) {
          this.addSection(doc, 'Education', accentColor);
          cvData.education.forEach((edu, index) => {
            if (index > 0) doc.moveDown(0.5);
            
            doc.fontSize(11)
               .fillColor('#333333')
               .font('Helvetica-Bold')
               .text(edu.degree);

            doc.fontSize(10)
               .fillColor('#666666')
               .font('Helvetica')
               .text(edu.institution);

            if (edu.graduationDate) {
              doc.fontSize(9)
                 .fillColor('#666666')
                 .font('Helvetica')
                 .text(edu.graduationDate);
            }
          });
          doc.moveDown(1);
        }

        if (cvData.skills && cvData.skills.length > 0) {
          this.addSection(doc, 'Skills', accentColor);
          doc.fontSize(10)
             .fillColor('#333333')
             .font('Helvetica')
             .text(cvData.skills.join(' • '));
        }

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  private static addSection(doc: PDFKit.PDFDocument, title: string, color: string) {
    const currentY = doc.y;
    
    doc.fontSize(14)
       .fillColor(color)
       .font('Helvetica-Bold')
       .text(title.toUpperCase());
    
    doc.moveTo(50, doc.y + 5)
       .lineTo(545, doc.y + 5)
       .strokeColor(color)
       .lineWidth(1.5)
       .stroke();
    
    doc.moveDown(0.8);
  }

  static async createCV(userId: string, templateId: number, title: string, contentData: CVData): Promise<number> {
    const [cv] = await db
      .insert(cvDocuments)
      .values({
        userId,
        templateId,
        title,
        contentData,
        status: 'draft',
      })
      .returning();

    return cv.id;
  }

  static async updateCV(cvId: number, userId: string, updates: Partial<any>): Promise<void> {
    await db
      .update(cvDocuments)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(and(
        eq(cvDocuments.id, cvId),
        eq(cvDocuments.userId, userId)
      ));
  }

  static async generateCVPDF(cvId: number, userId: string): Promise<{ success: boolean; pdfPath?: string; error?: string }> {
    try {
      const [cv] = await db
        .select()
        .from(cvDocuments)
        .where(and(
          eq(cvDocuments.id, cvId),
          eq(cvDocuments.userId, userId)
        ))
        .limit(1);

      if (!cv) {
        return { success: false, error: 'CV not found' };
      }

      const [template] = await db
        .select()
        .from(cvTemplates)
        .where(eq(cvTemplates.id, cv.templateId))
        .limit(1);

      if (!template) {
        return { success: false, error: 'Template not found' };
      }

      await db
        .insert(cvGenerationLogs)
        .values({
          cvDocumentId: cvId,
          userId,
          status: 'started',
        });

      const startTime = Date.now();

      await db
        .update(cvDocuments)
        .set({ status: 'generating' })
        .where(eq(cvDocuments.id, cvId));

      const pdfBuffer = await this.generatePDF(
        cv.contentData as CVData,
        template.templateKey,
        cv.customization
      );

      const pdfDir = path.join(process.cwd(), 'server', 'public', 'cvs');
      if (!fs.existsSync(pdfDir)) {
        fs.mkdirSync(pdfDir, { recursive: true });
      }

      const pdfFileName = `cv_${userId}_${cvId}_${Date.now()}.pdf`;
      const pdfPath = path.join(pdfDir, pdfFileName);
      fs.writeFileSync(pdfPath, pdfBuffer);

      const compilationTime = Date.now() - startTime;

      await db
        .update(cvDocuments)
        .set({
          status: 'completed',
          pdfFilePath: `/cvs/${pdfFileName}`,
          pdfFileSize: pdfBuffer.length,
          generationCount: cv.generationCount + 1,
          lastGeneratedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(cvDocuments.id, cvId));

      await db
        .insert(cvGenerationLogs)
        .values({
          cvDocumentId: cvId,
          userId,
          status: 'success',
          compilationTime,
        });

      return { success: true, pdfPath: `/cvs/${pdfFileName}` };
    } catch (error: any) {
      await db
        .update(cvDocuments)
        .set({
          status: 'failed',
          errorMessage: error.message,
        })
        .where(eq(cvDocuments.id, cvId));

      await db
        .insert(cvGenerationLogs)
        .values({
          cvDocumentId: cvId,
          userId,
          status: 'failed',
          errorDetails: error.message,
        });

      return { success: false, error: error.message };
    }
  }

  static async getUserCVs(userId: string): Promise<any[]> {
    const cvs = await db
      .select()
      .from(cvDocuments)
      .where(eq(cvDocuments.userId, userId))
      .orderBy(desc(cvDocuments.updatedAt));

    return cvs;
  }

  static async deleteCV(cvId: number, userId: string): Promise<boolean> {
    const result = await db
      .delete(cvDocuments)
      .where(and(
        eq(cvDocuments.id, cvId),
        eq(cvDocuments.userId, userId)
      ))
      .returning();

    return result.length > 0;
  }

  static async getAllTemplates(): Promise<any[]> {
    const templates = await db
      .select()
      .from(cvTemplates)
      .where(eq(cvTemplates.isActive, true))
      .orderBy(cvTemplates.category, cvTemplates.name);

    return templates;
  }

  static async getTemplatesByTier(tier: string): Promise<any[]> {
    const tierHierarchy: Record<string, number> = {
      'free': 0,
      'reader': 1,
      'author': 2,
      'self_publisher': 3,
      'publisher': 4,
    };

    const userTierLevel = tierHierarchy[tier] || 0;
    const templates = await db
      .select()
      .from(cvTemplates)
      .where(eq(cvTemplates.isActive, true));

    return templates.filter((template: any) => {
      const templateTierLevel = tierHierarchy[template.subscriptionTier || 'free'] || 0;
      return templateTierLevel <= userTierLevel;
    });
  }
}
