import { z } from "zod";

// User validation schemas
export const userProfileSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(50, "First name too long"),
  lastName: z.string().min(1, "Last name is required").max(50, "Last name too long"),
  email: z.string().email("Invalid email address"),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  website: z.string().url("Invalid website URL").optional().or(z.literal("")),
  location: z.string().max(100, "Location too long").optional(),
});

// Book validation schemas
export const bookCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  description: z.string().min(10, "Description must be at least 10 characters").max(2000, "Description too long"),
  category: z.string().min(1, "Category is required"),
  visibility: z.enum(["public", "private", "organization"]),
  coverImageUrl: z.string().url("Invalid cover image URL").optional().or(z.literal("")),
  publishedYear: z.number().min(1000).max(new Date().getFullYear() + 1).optional(),
});

export const chapterCreateSchema = z.object({
  title: z.string().min(1, "Chapter title is required").max(200, "Title too long"),
  content: z.string().min(1, "Chapter content is required"),
  chapterNumber: z.number().min(1, "Invalid chapter number"),
});

// Live session validation schemas
export const liveSessionSchema = z.object({
  title: z.string().min(1, "Session title is required").max(200, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
  scheduledAt: z.string().datetime("Invalid date format"),
  duration: z.number().min(15, "Minimum session duration is 15 minutes").max(480, "Maximum session duration is 8 hours"),
  maxAttendees: z.number().min(1, "Must allow at least 1 attendee").max(1000, "Too many attendees").optional(),
  bookId: z.number().optional(),
});

// Message validation schemas
export const messageCreateSchema = z.object({
  content: z.string().min(1, "Message cannot be empty").max(2000, "Message too long"),
  toUserId: z.string().min(1, "Recipient is required"),
  bookId: z.number().optional(),
  messageType: z.enum(["text", "system", "payment"]).optional(),
  price: z.string().optional(),
});

// Forum post validation schemas
export const forumPostSchema = z.object({
  title: z.string().min(1, "Post title is required").max(200, "Title too long"),
  content: z.string().min(10, "Post content must be at least 10 characters").max(5000, "Content too long"),
  bookId: z.number().min(1, "Book ID is required"),
});

export const forumReplySchema = z.object({
  content: z.string().min(1, "Reply content is required").max(2000, "Reply too long"),
  postId: z.number().min(1, "Post ID is required"),
});

// File upload validation
export const fileUploadSchema = z.object({
  file: z.instanceof(File).refine(
    (file) => file.size <= 10 * 1024 * 1024,
    "File size must be less than 10MB"
  ).refine(
    (file) => ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain", "text/markdown"].includes(file.type),
    "File must be PDF, DOCX, TXT, or MD format"
  ),
});

// Search and filter validation
export const searchQuerySchema = z.object({
  query: z.string().min(1, "Search query cannot be empty").max(100, "Search query too long"),
  category: z.string().optional(),
  sortBy: z.enum(["relevance", "date", "title", "author"]).optional(),
  limit: z.number().min(1).max(100).optional(),
  offset: z.number().min(0).optional(),
});

// Organization validation
export const organizationCreateSchema = z.object({
  name: z.string().min(1, "Organization name is required").max(100, "Name too long"),
  description: z.string().max(500, "Description too long").optional(),
  website: z.string().url("Invalid website URL").optional().or(z.literal("")),
  contactEmail: z.string().email("Invalid contact email").optional(),
});

// Notification preferences validation
export const notificationPreferencesSchema = z.object({
  emailNotifications: z.boolean(),
  pushNotifications: z.boolean(),
  liveSessionReminders: z.boolean(),
  newMessageAlerts: z.boolean(),
  forumActivityUpdates: z.boolean(),
  bookPublishingUpdates: z.boolean(),
});

// Validation helper functions
export function validateRequired<T>(value: T, fieldName: string): T {
  if (value === null || value === undefined || value === '') {
    throw new Error(`${fieldName} is required`);
  }
  return value;
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function sanitizeHtml(content: string): string {
  // Basic HTML sanitization - in production, use a proper library like DOMPurify
  return content
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
}

export function validateFileSize(file: File, maxSizeBytes: number): boolean {
  return file.size <= maxSizeBytes;
}

export function validateFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}