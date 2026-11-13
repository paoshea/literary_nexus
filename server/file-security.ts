/**
 * File Upload Security Middleware
 * Validates file types and prevents malicious uploads
 */

import { Request, Response, NextFunction } from 'express';
import path from 'path';
import { readFile, unlink } from 'node:fs/promises';

export interface SecureFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

class FileSecurityValidator {
  // Allowed file extensions (whitelist approach)
  private allowedExtensions = new Set([
    '.jpg', '.jpeg', '.png', '.gif', '.webp',           // Images
    '.pdf', '.doc', '.docx', '.txt', '.rtf',            // Documents
    '.mp3', '.wav', '.ogg',                             // Audio
    '.mp4', '.avi', '.mov', '.webm',                    // Video
    '.csv', '.xlsx', '.xls'                             // Data files
  ]);

  // Allowed MIME types (whitelist approach)
  private allowedMimeTypes = new Set([
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf', 
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain', 'text/rtf',
    'audio/mpeg', 'audio/wav', 'audio/ogg',
    'video/mp4', 'video/avi', 'video/quicktime', 'video/webm',
    'text/csv', 
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]);

  // Dangerous file extensions (blacklist for extra security)
  private dangerousExtensions = new Set([
    '.exe', '.bat', '.cmd', '.com', '.pif', '.scr', '.vbs', '.js',
    '.jar', '.php', '.asp', '.aspx', '.jsp', '.py', '.rb', '.sh',
    '.ps1', '.app', '.deb', '.rpm', '.dmg', '.pkg', '.msi'
  ]);

  // Magic bytes for file type validation
  private magicBytes: { [key: string]: number[][] } = {
    'image/jpeg': [[0xFF, 0xD8, 0xFF]],
    'image/png': [[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]],
    'image/gif': [[0x47, 0x49, 0x46, 0x38]],
    'application/pdf': [[0x25, 0x50, 0x44, 0x46]],
    'application/zip': [[0x50, 0x4B, 0x03, 0x04], [0x50, 0x4B, 0x05, 0x06]],
  };

  validateFile(file: SecureFile): { valid: boolean; reason?: string } {
    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return { valid: false, reason: 'File size exceeds 10MB limit' };
    }

    // Extract extension
    const ext = path.extname(file.originalname).toLowerCase();
    
    // Check against dangerous extensions
    if (this.dangerousExtensions.has(ext)) {
      return { valid: false, reason: 'File type not allowed for security reasons' };
    }

    // Check against allowed extensions
    if (!this.allowedExtensions.has(ext)) {
      return { valid: false, reason: 'File extension not allowed' };
    }

    // Check MIME type
    if (!this.allowedMimeTypes.has(file.mimetype)) {
      return { valid: false, reason: 'File MIME type not allowed' };
    }

    // Validate magic bytes for known file types
    if (this.magicBytes[file.mimetype]) {
      const validMagicBytes = this.magicBytes[file.mimetype].some(magicSequence => 
        this.checkMagicBytes(file.buffer, magicSequence)
      );
      
      if (!validMagicBytes) {
        return { valid: false, reason: 'File content does not match declared type' };
      }
    }

    // Check for suspicious filenames
    if (this.hasSuspiciousPath(file.originalname)) {
      return { valid: false, reason: 'Suspicious filename detected' };
    }

    return { valid: true };
  }

  private checkMagicBytes(buffer: Buffer, magicSequence: number[]): boolean {
    if (buffer.length < magicSequence.length) return false;
    
    for (let i = 0; i < magicSequence.length; i++) {
      if (buffer[i] !== magicSequence[i]) return false;
    }
    
    return true;
  }

  private hasSuspiciousPath(filename: string): boolean {
    // Check for path traversal attempts
    const suspiciousPatterns = [
      /\.\./,           // Directory traversal
      /[\\\/]/,         // Path separators
      /\0/,             // Null bytes
      /__/,             // Double underscores (sometimes used in attacks)
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i,  // Windows reserved names
    ];

    return suspiciousPatterns.some(pattern => pattern.test(filename));
  }
}

const validator = new FileSecurityValidator();

export const validateFileUpload = async (req: Request, res: Response, next: NextFunction) => {
  // Check if files were uploaded
  if (!req.file && !req.files) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const files = (req.files ? (Array.isArray(req.files) ? req.files : Object.values(req.files).flat()) : [req.file])
    .filter((file): file is Express.Multer.File => Boolean(file));
  const cleanup = () => Promise.all(files.filter(file => file.path).map(file => unlink(file.path)));
  
  try {
  for (const file of files) {
    if (file) {
      // diskStorage supplies a path, whereas memoryStorage supplies a buffer.
      const buffer = file.buffer ?? await readFile(file.path);
      const validation = validator.validateFile({ ...file, buffer });
      
      if (!validation.valid) {
        await cleanup();
        return res.status(400).json({ 
          message: 'File upload rejected',
          reason: validation.reason 
        });
      }
    }
  }

  next();
  } catch (error) {
    await cleanup().catch(() => {});
    next(error);
  }
};

export { FileSecurityValidator };