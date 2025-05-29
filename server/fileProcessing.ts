import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
import MarkdownIt from 'markdown-it';
import jsPDF from 'jspdf';

const md = new MarkdownIt();

export interface ProcessedFile {
  content: string;
  wordCount: number;
  format: string;
}

export class FileProcessor {
  static async processFile(filePath: string, originalName: string): Promise<ProcessedFile> {
    const ext = path.extname(originalName).toLowerCase();
    const fileBuffer = fs.readFileSync(filePath);
    
    let content = '';
    
    switch (ext) {
      case '.pdf':
        throw new Error('PDF processing temporarily unavailable. Please use DOCX, Markdown, or TXT files.');
      case '.docx':
        content = await this.processDocx(fileBuffer);
        break;
      case '.md':
      case '.markdown':
        content = await this.processMarkdown(fileBuffer);
        break;
      case '.txt':
        content = fileBuffer.toString('utf-8');
        break;
      default:
        throw new Error(`Unsupported file format: ${ext}. Please use DOCX, Markdown, or TXT files.`);
    }
    
    const wordCount = this.countWords(content);
    
    return {
      content,
      wordCount,
      format: ext.substring(1)
    };
  }
  
  // PDF processing removed due to library issues
  
  private static async processDocx(buffer: Buffer): Promise<string> {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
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