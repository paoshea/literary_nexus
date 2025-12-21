import { db } from './db';
import { cvTemplates, cvDocuments, cvGenerationLogs, users, books, userAchievements, achievements } from '@shared/schema';
import { eq, and, desc } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import os from 'os';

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
  private static readonly TIER_HIERARCHY: Record<string, number> = {
    'free': 0,
    'reader': 1,
    'author': 2,
    'self_publisher': 3,
    'publisher': 4,
    'enterprise': 5,
    'founders': 6,
    'admin': 7,
    'platform_owner': 99,
  };

  static async assertTemplateAccess(templateId: number, userTier: string): Promise<{ allowed: boolean; template: any | null; error?: string }> {
    const [template] = await db
      .select()
      .from(cvTemplates)
      .where(eq(cvTemplates.id, templateId))
      .limit(1);

    if (!template) {
      return { allowed: false, template: null, error: 'Template not found' };
    }

    if (!template.isActive) {
      return { allowed: false, template, error: 'Template is not available' };
    }

    const userTierLevel = this.TIER_HIERARCHY[userTier?.toLowerCase() || 'free'] || 0;
    const templateTierLevel = this.TIER_HIERARCHY[template.subscriptionTier?.toLowerCase() || 'free'] || 0;

    if (templateTierLevel > userTierLevel) {
      return { 
        allowed: false, 
        template, 
        error: `This template requires ${template.subscriptionTier} tier or higher. Your current tier: ${userTier || 'free'}` 
      };
    }

    return { allowed: true, template };
  }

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
          dateEarned: achievement.completedAt ? new Date(achievement.completedAt).toLocaleDateString() : '',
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

  private static escapeLatex(text: string): string {
    if (!text) return '';
    return text
      .replace(/\\/g, '\\textbackslash{}')
      .replace(/&/g, '\\&')
      .replace(/%/g, '\\%')
      .replace(/\$/g, '\\$')
      .replace(/#/g, '\\#')
      .replace(/_/g, '\\_')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/~/g, '\\textasciitilde{}')
      .replace(/\^/g, '\\textasciicircum{}');
  }

  private static populateTemplate(latexTemplate: string, cvData: CVData, customization: any = {}): string {
    let populated = latexTemplate;

    populated = populated.replace(/\{\{fullName\}\}/g, this.escapeLatex(cvData.personalInfo.fullName));
    populated = populated.replace(/\{\{email\}\}/g, this.escapeLatex(cvData.personalInfo.email));
    populated = populated.replace(/\{\{phone\}\}/g, this.escapeLatex(cvData.personalInfo.phone || ''));
    populated = populated.replace(/\{\{location\}\}/g, this.escapeLatex(cvData.personalInfo.location || ''));
    populated = populated.replace(/\{\{website\}\}/g, this.escapeLatex(cvData.personalInfo.website || ''));
    populated = populated.replace(/\{\{linkedin\}\}/g, this.escapeLatex(cvData.personalInfo.linkedin || ''));
    populated = populated.replace(/\{\{summary\}\}/g, this.escapeLatex(cvData.summary || ''));

    const publicationsItems = cvData.publications.map(pub => {
      const details = [pub.publisher, pub.publicationDate, pub.isbn ? `ISBN: ${pub.isbn}` : '']
        .filter(Boolean)
        .join(' • ');
      
      return `\\item \\textbf{${this.escapeLatex(pub.title)}}${pub.genre ? ` (${this.escapeLatex(pub.genre)})` : ''} \\\\ ${this.escapeLatex(details)}`;
    }).join('\n');
    const publicationsLatex = publicationsItems ? `\\begin{itemize}\n${publicationsItems}\n\\end{itemize}` : 'No publications listed.';
    populated = populated.replace(/\{\{publications\}\}/g, publicationsLatex);

    const awardsItems = cvData.awards.map(award => {
      return `\\item \\textbf{${this.escapeLatex(award.name)}}${award.dateEarned ? ` - ${this.escapeLatex(award.dateEarned)}` : ''} \\\\ ${this.escapeLatex(award.description)}`;
    }).join('\n');
    const awardsLatex = awardsItems ? `\\begin{itemize}\n${awardsItems}\n\\end{itemize}` : 'No awards listed.';
    populated = populated.replace(/\{\{awards\}\}/g, awardsLatex);

    const experienceItems = cvData.experience.map(exp => {
      const dates = [exp.startDate, exp.endDate || 'Present'].filter(Boolean).join(' - ');
      return `\\item \\textbf{${this.escapeLatex(exp.title)}} \\\\ ${exp.organization ? this.escapeLatex(exp.organization) + ' \\\\ ' : ''}${dates ? this.escapeLatex(dates) + ' \\\\ ' : ''}${exp.description ? this.escapeLatex(exp.description) : ''}`;
    }).join('\n');
    const experienceLatex = experienceItems ? `\\begin{itemize}\n${experienceItems}\n\\end{itemize}` : 'No experience listed.';
    populated = populated.replace(/\{\{experience\}\}/g, experienceLatex);

    const educationItems = cvData.education.map(edu => {
      return `\\item \\textbf{${this.escapeLatex(edu.degree)}} \\\\ ${this.escapeLatex(edu.institution)}${edu.graduationDate ? ' \\\\ ' + this.escapeLatex(edu.graduationDate) : ''}${edu.field ? ' \\\\ ' + this.escapeLatex(edu.field) : ''}`;
    }).join('\n');
    const educationLatex = educationItems ? `\\begin{itemize}\n${educationItems}\n\\end{itemize}` : 'No education listed.';
    populated = populated.replace(/\{\{education\}\}/g, educationLatex);

    const skillsLatex = cvData.skills.map(skill => this.escapeLatex(skill)).join(', ');
    populated = populated.replace(/\{\{skills\}\}/g, skillsLatex || 'No skills listed.');

    const primaryColor = customization.primaryColor || '2C3E50';
    const accentColor = customization.accentColor || 'D4A574';
    populated = populated.replace(/\{\{primaryColor\}\}/g, primaryColor);
    populated = populated.replace(/\{\{accentColor\}\}/g, accentColor);

    return populated;
  }

  static async generatePDF(cvData: CVData, latexTemplate: string, customization: any = {}): Promise<Buffer> {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-'));
    const texFile = path.join(tempDir, 'cv.tex');
    const pdfFile = path.join(tempDir, 'cv.pdf');
    const logFile = path.join(tempDir, 'cv.log');

    try {
      const populatedLatex = this.populateTemplate(latexTemplate, cvData, customization);
      
      fs.writeFileSync(texFile, populatedLatex, 'utf8');

      try {
        execSync(`pdflatex -interaction=nonstopmode -output-directory="${tempDir}" "${texFile}"`, {
          cwd: tempDir,
          stdio: 'pipe',
          timeout: 30000,
        });
      } catch (execError: any) {
        let errorDetails = execError.message;
        if (fs.existsSync(logFile)) {
          const logContent = fs.readFileSync(logFile, 'utf8');
          const errorLines = logContent.split('\n').filter((line: string) => 
            line.includes('!') || line.includes('Error') || line.includes('error')
          ).slice(0, 10).join('\n');
          if (errorLines) {
            errorDetails = errorLines;
          }
        }
        console.error('LaTeX compilation error details:', errorDetails);
        throw new Error(errorDetails);
      }

      if (!fs.existsSync(pdfFile)) {
        throw new Error('PDF generation failed - output file not created');
      }

      const pdfBuffer = fs.readFileSync(pdfFile);
      
      fs.rmSync(tempDir, { recursive: true, force: true });

      return pdfBuffer;
    } catch (error: any) {
      fs.rmSync(tempDir, { recursive: true, force: true });
      
      throw new Error(`LaTeX compilation failed: ${error.message}`);
    }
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
        template.latexTemplate,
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
    const userTierLevel = this.TIER_HIERARCHY[tier?.toLowerCase() || 'free'] || 0;
    const templates = await db
      .select()
      .from(cvTemplates)
      .where(eq(cvTemplates.isActive, true));

    return templates.filter((template: any) => {
      const templateTierLevel = this.TIER_HIERARCHY[template.subscriptionTier?.toLowerCase() || 'free'] || 0;
      return templateTierLevel <= userTierLevel;
    });
  }
}
