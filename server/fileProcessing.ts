import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
import MarkdownIt from 'markdown-it';
import { jsPDF } from 'jspdf';
// Using dynamic import for pdf-parse to avoid module loading issues

const md = new MarkdownIt();

export interface ProcessedFile {
  content: string;
  wordCount: number;
  format: string;
}

export class FileProcessor {
  static async processFile(filePath: string, originalName: string): Promise<ProcessedFile> {
    try {
      // Validate file exists and is accessible
      if (!fs.existsSync(filePath)) {
        throw new Error('Uploaded file not found. Please try uploading again.');
      }
      
      const stats = fs.statSync(filePath);
      if (stats.size === 0) {
        throw new Error('File is empty. Please upload a file with content.');
      }
      
      if (stats.size > 10 * 1024 * 1024) {
        throw new Error('File size exceeds 10MB limit.');
      }
      
      const ext = path.extname(originalName).toLowerCase();
      const fileBuffer = fs.readFileSync(filePath);
      
      // Validate file is not corrupted
      if (fileBuffer.length === 0) {
        throw new Error('File appears to be corrupted. Please try uploading again.');
      }
      
      let content = '';
      
      switch (ext) {
        case '.pdf':
          content = await this.processPdf(fileBuffer);
          break;
        case '.docx':
          content = await this.processDocx(fileBuffer);
          break;
        case '.md':
        case '.markdown':
          content = await this.processMarkdown(fileBuffer);
          break;
        case '.txt':
          content = this.processText(fileBuffer);
          break;
        default:
          throw new Error(`Unsupported file format: ${ext}. Please use PDF, DOCX, Markdown, or TXT files.`);
      }
      
      // Validate extracted content
      if (!content || content.trim().length === 0) {
        throw new Error('No readable content found in the file. Please check the file format and try again.');
      }
      
      if (content.length > 1000000) { // 1MB of text content
        throw new Error('File content is too large. Please split into smaller chapters.');
      }
      
      const wordCount = this.countWords(content);
      
      if (wordCount === 0) {
        throw new Error('No words found in the file content.');
      }
      
      return {
        content: content.trim(),
        wordCount,
        format: ext.substring(1)
      };
    } catch (error) {
      // Clean up uploaded file on error
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (cleanupError) {
          console.error('Failed to cleanup file:', cleanupError);
        }
      }
      throw error;
    }
  }
  
  private static async processPdf(buffer: Buffer): Promise<string> {
    try {
      // Use dynamic import to avoid module loading issues at startup
      const pdfParse = await import('pdf-parse').then(module => module.default);
      const data = await pdfParse(buffer);
      
      if (!data.text || data.text.trim().length === 0) {
        throw new Error('Could not extract text from PDF file. The file may be scanned, corrupted, or contain only images.');
      }
      
      // Clean up the extracted text
      let cleanText = data.text
        .replace(/\r\n/g, '\n')  // Normalize line endings
        .replace(/\n{3,}/g, '\n\n')  // Reduce multiple line breaks
        .replace(/\f/g, '\n')  // Replace form feeds with line breaks
        .trim();
      
      if (cleanText.length === 0) {
        throw new Error('PDF appears to contain no readable text content.');
      }
      
      return cleanText;
    } catch (error) {
      console.error('PDF processing error:', error);
      if (error instanceof Error) {
        if (error.message.includes('Cannot find module')) {
          throw new Error('PDF processing library not available. Please use DOCX, Markdown, or TXT files.');
        }
        throw new Error(`Failed to process PDF file: ${error.message}`);
      }
      throw new Error('Failed to process PDF file. Please ensure the file is not corrupted or password-protected.');
    }
  }

  private static async processDocx(buffer: Buffer): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      
      if (!result.value || result.value.trim().length === 0) {
        throw new Error('Could not extract text from DOCX file. The file may be corrupted or empty.');
      }
      
      // Check for extraction warnings
      if (result.messages && result.messages.length > 0) {
        console.warn('DOCX processing warnings:', result.messages);
      }
      
      return result.value;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to process DOCX file: ${error.message}`);
      }
      throw new Error('Failed to process DOCX file. Please ensure the file is not corrupted.');
    }
  }

  private static processText(buffer: Buffer): string {
    try {
      // Try UTF-8 first
      let content = buffer.toString('utf-8');
      
      // Check for valid UTF-8 content
      if (content.includes('\uFFFD')) {
        // If UTF-8 failed, try other encodings
        try {
          content = buffer.toString('latin1');
        } catch {
          throw new Error('Could not decode text file. Please ensure the file uses UTF-8 or Latin-1 encoding.');
        }
      }
      
      if (!content || content.trim().length === 0) {
        throw new Error('Text file appears to be empty.');
      }
      
      return content;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to process text file.');
    }
  }
  
  private static async processMarkdown(buffer: Buffer): Promise<string> {
    return buffer.toString('utf-8');
  }
  
  private static countWords(text: string): number {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }
  
  static async generateBookPDF(chapters: Array<{ title: string; content: string }>): Promise<Buffer> {
    const doc = new jsPDF();
    let yPosition = 20;
    
    chapters.forEach((chapter, index) => {
      if (index > 0) {
        doc.addPage();
        yPosition = 20;
      }
      
      // Chapter title
      doc.setFontSize(18);
      doc.text(chapter.title, 20, yPosition);
      yPosition += 20;
      
      // Chapter content
      doc.setFontSize(12);
      const lines = doc.splitTextToSize(chapter.content, 170);
      doc.text(lines, 20, yPosition);
    });
    
    return Buffer.from(doc.output('arraybuffer'));
  }
  
  static async generateBookHTML(chapters: Array<{ title: string; content: string }>): Promise<string> {
    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Complete Book</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
          .chapter { page-break-before: always; }
          .chapter:first-child { page-break-before: auto; }
          h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
          p { margin-bottom: 15px; }
        </style>
      </head>
      <body>
    `;
    
    chapters.forEach(chapter => {
      html += `
        <div class="chapter">
          <h1>${chapter.title}</h1>
          <div>${md.render(chapter.content)}</div>
        </div>
      `;
    });
    
    html += '</body></html>';
    return html;
  }
  
  static async generateAstroPDF(chapters: Array<{ title: string; content: string }>): Promise<Buffer> {
    // Simplified PDF generation - returns same as basic PDF for now
    return this.generateBookPDF(chapters);
  }
}