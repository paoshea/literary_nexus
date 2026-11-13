import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  decimal,
  boolean,
  unique,
  foreignKey,
  date,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export interface SessionSummary {
  bookTitle: string;
  bookAuthor: string;
  duration: number;
  pagesRead: number;
  wordsRead: number;
  averageWPM: number;
  goalMet: boolean;
  chapterProgress: {
    current: number;
    total: number;
    percentage: number;
  };
}


export interface BookListResponse {
  books: Array<{
    id: number;
    title: string;
    author: string;
    status: 'draft' | 'published' | 'archived';
    category: string;
    visibility: 'public' | 'private';
  }>;
  filter: (predicate: (book: any) => boolean) => BookListResponse['books'];
}

export interface NotificationResponse {
  notifications: Array<{
    id: string;
    type: 'writing' | 'reading' | 'social' | 'achievement';
    title: string;
    message: string;
    read: boolean;
    createdAt: Date;
    priority: 'low' | 'medium' | 'high';
  }>;
  filter: (predicate: (notification: any) => boolean) => NotificationResponse['notifications'];
}

export interface NotificationSettings {
  pushEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  badgeEnabled: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  categories: {
    writing: boolean;
    reading: boolean;
    social: boolean;
    updates: boolean;
    marketing: boolean;
  };
}

export interface UserStats {
  totalWords: number;
  booksPublished: number;
  currentStreak: number;
  totalRevenue: number;
  sessionsCount: number;
  weeklyData: Array<{
    date: string;
    words: number;
    minutes: number;
  }>;
}

export interface ReadingStats {
  todayGoalMinutes: number;
  averageWPM: number;
  pagesRead: number;
  wordsRead: number;
  duration: number;
  goalMet: boolean;
  chapterProgress: {
    current: number;
    total: number;
    percentage: number;
  };
}

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  password: varchar("password"), // For email/password authentication
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  primaryOrganizationId: integer("primary_organization_id").references(() => organizations.id),
  platformRole: varchar("platform_role").default("user"), // 'platform_owner', 'user'
  isPlatformAdmin: boolean("is_platform_admin").default(false),
  isAuthor: boolean("is_author").default(false),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  subscriptionTier: varchar("subscription_tier").default("free"), // free, reader, author, self_publisher, publisher
  
  // AI Settings
  openaiApiKey: varchar("openai_api_key"),
  anthropicApiKey: varchar("anthropic_api_key"),
  deepseekApiKey: varchar("deepseek_api_key"),
  preferredAiProvider: varchar("preferred_ai_provider").default("openai"), // 'openai', 'anthropic', 'deepseek'
  aiUsageEnabled: boolean("ai_usage_enabled").default(true),
  // Founding Member Program
  isFoundingMember: boolean("is_founding_member").default(false),
  isFoundingAuthor: boolean("is_founding_author").default(false),
  isFoundingReader: boolean("is_founding_reader").default(false),
  foundingMemberNumber: integer("founding_member_number"),
  lifetimeMembership: boolean("lifetime_membership").default(false),
  // Notification Settings
  emailNotifications: boolean("email_notifications").default(true),
  // Mobile + UI preferences (JSONB)
  preferences: jsonb("preferences").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Password reset tokens table
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  email: varchar("email").notNull(),
  token: varchar("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// User custom themes for Advanced Theme Builder
export const userCustomThemes = pgTable("user_custom_themes", {
  id: serial("id").primaryKey(),
  themeId: varchar("theme_id").notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  colors: jsonb("colors").notNull(),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI Custom Fields table for storing user custom fields across AI tabs
export const aiCustomFields = pgTable("ai_custom_fields", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  tabName: varchar("tab_name").notNull(), // 'style', 'plot', 'character', 'realtime', 'grammar', 'context'
  fieldName: varchar("field_name").notNull(),
  fieldValue: text("field_value").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI Favorites table for storing user favorite custom field combinations
export const aiFavorites = pgTable("ai_favorites", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  tabName: varchar("tab_name").notNull(), // 'style', 'plot', 'character', 'realtime', 'grammar', 'context'
  favoriteName: varchar("favorite_name").notNull(),
  favoriteData: jsonb("favorite_data").notNull(), // JSON object containing all field values
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Books table
export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  isbn: varchar("isbn").unique().notNull(),
  title: varchar("title").notNull(),
  author: varchar("author").notNull(),
  description: text("description"),
  coverImageUrl: varchar("cover_image_url"),
  publishedYear: integer("published_year"),
  category: varchar("category"),
  authorUserId: varchar("author_user_id").references(() => users.id),
  organizationId: integer("organization_id").references(() => organizations.id),
  visibility: varchar("visibility").default("public"), // 'public', 'organization', 'private'
  status: varchar("status").default("draft"), // 'draft', 'ready_for_submission', 'submitted', 'under_review', 'revision_requested', 'approved', 'published', 'rejected'
  submittedAt: timestamp("submitted_at"),
  reviewedAt: timestamp("reviewed_at"),
  publishedAt: timestamp("published_at"),
  reviewerUserId: varchar("reviewer_user_id").references(() => users.id),
  reviewComments: text("review_comments"),
  // Marketplace fields
  price: decimal("price", { precision: 10, scale: 2 }),
  genre: varchar("genre"),
  tags: text("tags").array().default([]),
  wordCount: integer("word_count"),
  totalSales: integer("total_sales").default(0),
  totalRevenue: decimal("total_revenue", { precision: 10, scale: 2 }).default("0"),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
  reviewCount: integer("review_count").default(0),
  bookViews: integer("book_views").default(0),
  isFeatured: boolean("is_featured").default(false),
  marketplaceStatus: varchar("marketplace_status").default("draft"), // 'draft', 'published', 'unpublished'
  createdAt: timestamp("created_at").defaultNow(),
});

// Opt-in, private author instructions; independent from manuscript content.
export const bookInstructions = pgTable("book_instructions", {
  bookId: integer("book_id").primaryKey().references(() => books.id, { onDelete: "cascade" }),
  enabled: boolean("enabled").notNull().default(false),
  instructions: text("instructions").notNull().default(""),
  baselineVersion: varchar("baseline_version"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Book sales tracking
export const bookSales = pgTable("book_sales", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  buyerId: varchar("buyer_id").references(() => users.id).notNull(),
  sellerId: varchar("seller_id").references(() => users.id).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
  salePrice: decimal("sale_price", { precision: 10, scale: 2 }).notNull(),
  platformFee: decimal("platform_fee", { precision: 10, scale: 2 }).default("0"),
  authorRevenue: decimal("author_revenue", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method").default("stripe"),
  paymentStatus: varchar("payment_status").default("completed"), // 'pending', 'completed', 'failed', 'refunded'
  transactionId: varchar("transaction_id"),
  buyerLocation: varchar("buyer_location"), // Country/region for sales analytics (privacy-friendly, no detailed address)
  buyerCountryCode: varchar("buyer_country_code", { length: 2 }), // ISO 3166-1 alpha-2 country code
  purchaseDate: timestamp("purchase_date").defaultNow(),
  refundedAt: timestamp("refunded_at"),
  refundAmount: decimal("refund_amount", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Book reviews and ratings
export const bookReviews = pgTable("book_reviews", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
  rating: integer("rating").notNull(), // 1-5 stars
  title: varchar("title", { length: 200 }),
  content: text("content"),
  isVerifiedPurchase: boolean("is_verified_purchase").default(false),
  helpfulVotes: integer("helpful_votes").default(0),
  totalVotes: integer("total_votes").default(0),
  status: varchar("status").default("published"), // 'published', 'hidden', 'flagged'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.bookId, table.userId)
]);

// Book ownership verification
export const bookOwnerships = pgTable("book_ownerships", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
  verificationMethod: varchar("verification_method").notNull(), // isbn_scan, receipt_upload, digital_link
  verificationData: jsonb("verification_data"), // Store receipt URLs, purchase links, etc.
  verifiedAt: timestamp("verified_at").defaultNow(),
  isVerified: boolean("is_verified").default(true),
}, (table) => [
  unique().on(table.userId, table.bookId)
]);

// Messages between readers and authors
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  fromUserId: varchar("from_user_id").references(() => users.id).notNull(),
  toUserId: varchar("to_user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id),
  organizationId: integer("organization_id").references(() => organizations.id),
  content: text("content").notNull(),
  messageType: varchar("message_type").default("direct"), // direct, ai_assisted, consultation
  price: decimal("price", { precision: 10, scale: 2 }).default("0"),
  isPaid: boolean("is_paid").default(false),
  isRead: boolean("is_read").default(false),
  parentMessageId: integer("parent_message_id"),
  createdAt: timestamp("created_at").defaultNow(),
});



// Enhanced reading progress tracking with cross-device sync
export const readingProgress = pgTable("reading_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  chapterId: integer("chapter_id").references(() => chapters.id),
  organizationId: integer("organization_id").references(() => organizations.id),
  currentChapter: integer("current_chapter").default(1),
  totalChapters: integer("total_chapters"),
  currentPage: integer("current_page").default(1),
  totalPages: integer("total_pages"),
  progressPercentage: decimal("progress_percentage", { precision: 5, scale: 2 }).default("0"),
  timeSpent: integer("time_spent_seconds").default(0), // Time spent reading in seconds
  conceptsApplied: integer("concepts_applied").default(0),
  lastReadAt: timestamp("last_read_at").defaultNow(),
  deviceInfo: jsonb("device_info"), // browser, OS, screen size
  readingSpeed: integer("reading_speed"), // words per minute
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.bookId)
]);

// Reader questions for real-time Q&A sessions
export const readerQuestions = pgTable("reader_questions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  chapterId: integer("chapter_id").references(() => chapters.id),
  organizationId: integer("organization_id").references(() => organizations.id),
  question: text("question").notNull(),
  context: text("context"), // Optional context or quote from book
  response: text("response"), // Author's response
  isAnswered: boolean("is_answered").default(false),
  answeredBy: varchar("answered_by").references(() => users.id),
  answeredAt: timestamp("answered_at"),
  sessionId: varchar("session_id"), // For live session questions
  priority: varchar("priority").default("normal"), // 'urgent', 'normal', 'low'
  createdAt: timestamp("created_at").defaultNow(),
});

// Emoji reactions for chapters
export const emojiReactions = pgTable("emoji_reactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  chapterId: integer("chapter_id").references(() => chapters.id).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
  emoji: varchar("emoji", { length: 10 }).notNull(), // Unicode emoji (😍, 😢, 😂, etc.)
  emojiLabel: varchar("emoji_label", { length: 50 }).notNull(), // 'love', 'sad', 'funny', etc.
  intensity: integer("intensity").default(1), // 1-5 scale for reaction strength
  context: text("context"), // Optional text about why they reacted this way
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.chapterId, table.emoji) // One reaction per user per chapter per emoji
]);

// Collaboration sessions for real-time editing and engagement
export const collaborationSessions = pgTable("collaboration_sessions", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id").unique().notNull(),
  bookId: integer("book_id").references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  authorId: varchar("author_id").references(() => users.id).notNull(),
  sessionType: varchar("session_type").notNull(), // 'writing', 'reading', 'qa', 'discussion'
  title: varchar("title").notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  maxParticipants: integer("max_participants").default(50),
  currentParticipants: integer("current_participants").default(0),
  scheduledAt: timestamp("scheduled_at"),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Enhanced Self-publishing plans for dual-path publishing ecosystem
export const selfPublishingPlans = pgTable("self_publishing_plans", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(), // 'Indie Author', 'Professional Author', 'Author Enterprise'
  description: text("description"),
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 }).notNull(),
  yearlyPrice: decimal("yearly_price", { precision: 10, scale: 2 }),
  bookLimit: integer("book_limit").default(0), // 0 = unlimited
  tier: varchar("tier").notNull(), // 'indie_author', 'professional_author', 'author_enterprise'
  features: jsonb("features").notNull().default([]),
  stripePriceIdMonthly: varchar("stripe_price_id_monthly"),
  stripePriceIdYearly: varchar("stripe_price_id_yearly"),
  isActive: boolean("is_active").default(true),
  displayOrder: integer("display_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enhanced Self-publishing subscriptions with usage tracking
export const selfPublishingSubscriptions = pgTable("self_publishing_subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  planId: integer("plan_id").references(() => selfPublishingPlans.id).notNull(),
  stripeSubscriptionId: varchar("stripe_subscription_id").unique(),
  stripeCustomerId: varchar("stripe_customer_id"),
  status: varchar("status", { length: 20 }).notNull(), // 'active', 'canceled', 'past_due', 'trialing'
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  // Enhanced usage tracking
  booksPublishedThisMonth: integer("books_published_this_month").default(0),
  lastBookPublished: timestamp("last_book_published"),
  totalBooksPublished: integer("total_books_published").default(0),
  trialEnd: timestamp("trial_end"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI generated metadata for automated content generation
export const aiGeneratedMetadata = pgTable("ai_generated_metadata", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  metadataType: varchar("metadata_type").notNull(), // 'title', 'subtitle', 'blurb', 'genre', 'keywords'
  originalContent: text("original_content"),
  generatedContent: text("generated_content").notNull(),
  aiProvider: varchar("ai_provider").notNull(), // 'openai', 'anthropic'
  aiModel: varchar("ai_model").notNull(),
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  isAccepted: boolean("is_accepted").default(false),
  tokensUsed: integer("tokens_used"),
  cost: decimal("cost", { precision: 10, scale: 4 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// AI editing suggestions for writing assistance
export const aiEditingSuggestions = pgTable("ai_editing_suggestions", {
  id: serial("id").primaryKey(),
  chapterId: integer("chapter_id").references(() => chapters.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  suggestionType: varchar("suggestion_type").notNull(), // 'grammar', 'style', 'tone', 'structure'
  originalText: text("original_text").notNull(),
  suggestedText: text("suggested_text").notNull(),
  explanation: text("explanation"),
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  startPosition: integer("start_position"),
  endPosition: integer("end_position"),
  isAccepted: boolean("is_accepted").default(false),
  isRejected: boolean("is_rejected").default(false),
  aiProvider: varchar("ai_provider").notNull(),
  tokensUsed: integer("tokens_used"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reading heatmaps for engagement tracking
export const readingHeatmaps = pgTable("reading_heatmaps", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  chapterId: integer("chapter_id").references(() => chapters.id),
  userId: varchar("user_id").references(() => users.id),
  pageNumber: integer("page_number"),
  paragraphIndex: integer("paragraph_index"),
  timeSpent: integer("time_spent"), // In seconds
  engagementScore: decimal("engagement_score", { precision: 3, scale: 2 }),
  readingSpeed: decimal("reading_speed", { precision: 5, scale: 2 }), // Words per minute
  sessionId: varchar("session_id"),
  deviceType: varchar("device_type"), // 'mobile', 'tablet', 'desktop'
  createdAt: timestamp("created_at").defaultNow(),
});

// Live sessions/broadcasts
export const liveSessions = pgTable("live_sessions", {
  id: serial("id").primaryKey(),
  authorId: varchar("author_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id),
  organizationId: integer("organization_id").references(() => organizations.id),
  title: varchar("title").notNull(),
  description: text("description"),
  scheduledAt: timestamp("scheduled_at").notNull(),
  duration: integer("duration_minutes").default(60),
  maxAttendees: integer("max_attendees"),
  currentAttendees: integer("current_attendees").default(0),
  sessionUrl: varchar("session_url"),
  status: varchar("status").default("scheduled"), // scheduled, live, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

// Organizations for multi-tenant architecture
export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  type: varchar("type").notNull(), // 'publisher', 'independent_author'
  slug: varchar("slug").unique().notNull(),
  domain: varchar("domain").unique(),
  subscriptionTier: varchar("subscription_tier").notNull().default("starter"),
  subscriptionStatus: varchar("subscription_status").notNull().default("active"),
  billingEmail: varchar("billing_email").notNull(),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  settings: jsonb("settings").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organization memberships for role-based access
export const organizationMemberships = pgTable("organization_memberships", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").notNull(), // 'owner', 'admin', 'author', 'reader'
  permissions: jsonb("permissions").default({}),
  invitedBy: varchar("invited_by").references(() => users.id),
  joinedAt: timestamp("joined_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.organizationId, table.userId)
]);

// Subscription plans for billing
export const subscriptionPlans = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  type: varchar("type").notNull(), // 'publisher', 'author', 'reader'
  priceMonthly: integer("price_monthly"), // in cents
  priceYearly: integer("price_yearly"), // in cents
  features: jsonb("features").default({}),
  maxBooks: integer("max_books"),
  maxAuthors: integer("max_authors"),
  maxReaders: integer("max_readers"),
  stripePriceIdMonthly: varchar("stripe_price_id_monthly"),
  stripePriceIdYearly: varchar("stripe_price_id_yearly"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Secure API keys for organization integrations
export const organizationApiKeys = pgTable("organization_api_keys", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  name: varchar("name").notNull(), // User-friendly name for the key
  description: text("description"), // Optional description
  keyPrefix: varchar("key_prefix", { length: 8 }).notNull(), // First 8 chars for identification
  keyHash: varchar("key_hash", { length: 128 }).notNull(), // HMAC-SHA256 hash of the key
  salt: varchar("salt", { length: 32 }).notNull(), // Per-tenant salt for hashing
  permissions: jsonb("permissions").default({}), // Scoped permissions for this key
  status: varchar("status").notNull().default("active"), // 'active', 'revoked', 'expired'
  expiresAt: timestamp("expires_at"), // Optional expiration date
  lastUsedAt: timestamp("last_used_at"), // Track usage for monitoring
  lastUsedFrom: varchar("last_used_from"), // IP address of last usage
  usageCount: integer("usage_count").default(0), // Track total usage
  createdBy: varchar("created_by").notNull().references(() => users.id),
  revokedBy: varchar("revoked_by").references(() => users.id),
  revokedAt: timestamp("revoked_at"),
  revokeReason: text("revoke_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_organization_api_keys_org").on(table.organizationId),
  index("idx_organization_api_keys_prefix").on(table.keyPrefix),
  index("idx_organization_api_keys_status").on(table.status),
  unique().on(table.organizationId, table.name) // Unique names per organization
]);

// Chapters for multi-format book creation
export const chapters = pgTable("chapters", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull().references(() => books.id),
  organizationId: integer("organization_id").references(() => organizations.id),
  title: varchar("title").notNull(),
  content: text("content").notNull(), // processed markdown content
  chapterNumber: integer("chapter_number").notNull(),
  wordCount: integer("word_count").default(0),
  isPublished: boolean("is_published").default(false),
  sourceFormat: varchar("source_format", { length: 50 }).default("markdown"), // pdf, docx, markdown, txt
  originalFileName: varchar("original_file_name", { length: 255 }),
  filePath: varchar("file_path", { length: 500 }),
  fileSize: integer("file_size"),
  // Collaborative Color-Coding System
  assignedAuthorId: varchar("assigned_author_id").references(() => users.id),
  collaboratorIds: jsonb("collaborator_ids").default([]), // Array of user IDs who can edit
  chapterColor: varchar("chapter_color", { length: 7 }).default("#6366f1"), // Hex color code
  editingStatus: varchar("editing_status").default("available"), // 'available', 'editing', 'review', 'locked'
  currentEditorId: varchar("current_editor_id").references(() => users.id),
  lastEditedBy: varchar("last_edited_by").references(() => users.id),
  editingStartedAt: timestamp("editing_started_at"),
  lockedAt: timestamp("locked_at"),
  lockedBy: varchar("locked_by").references(() => users.id),
  lockReason: text("lock_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.bookId, table.chapterNumber)
]);

// Chapter collaboration history for tracking edits and color changes
export const chapterCollaborationHistory = pgTable("chapter_collaboration_history", {
  id: serial("id").primaryKey(),
  chapterId: integer("chapter_id").notNull().references(() => chapters.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  actionType: varchar("action_type").notNull(), // 'assigned', 'edit_started', 'edit_ended', 'color_changed', 'locked', 'unlocked'
  previousValue: text("previous_value"), // Previous color, status, etc.
  newValue: text("new_value"), // New color, status, etc.
  comment: text("comment"),
  sessionDuration: integer("session_duration_seconds"), // For edit sessions
  createdAt: timestamp("created_at").defaultNow(),
});

// Enhanced notifications for real-time updates and gamification
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // 'achievement', 'level_up', 'milestone', 'daily_summary', 'weekly_highlight', 'monthly_report', 'message', 'book_update', 'author_activity', 'live_session', 'forum_reply', 'new_user_signup', 'family_book_contribution'
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  message: text("message").notNull().default(""),
  data: text("data"), // JSON string for additional data
  priority: text("priority"), // 'low', 'normal', 'high', 'urgent'
  isRead: boolean("is_read").default(false),
  actionUrl: varchar("action_url"),
  scheduledFor: timestamp("scheduled_for"),
  metadata: jsonb("metadata"), // Store additional data like bookId, authorName, etc.
  organizationId: integer("organization_id").references(() => organizations.id),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_notifications_user_unread").on(table.userId, table.isRead, table.createdAt.desc()),
  index("idx_notifications_type_priority").on(table.type, table.priority, table.createdAt.desc()),
]);

// User subscriptions for individual users
export const userSubscriptions = pgTable("user_subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  planId: integer("plan_id").notNull().references(() => subscriptionPlans.id),
  stripeSubscriptionId: varchar("stripe_subscription_id").unique(),
  stripeCustomerId: varchar("stripe_customer_id"),
  status: varchar("status").default("active"), // 'active', 'cancelled', 'past_due', 'paused'
  billingPeriod: varchar("billing_period").default("monthly"), // 'monthly', 'yearly'
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  trialStart: timestamp("trial_start"),
  trialEnd: timestamp("trial_end"),
  gracePeriodEnd: timestamp("grace_period_end"),
  canceledAt: timestamp("canceled_at"),
  failedPaymentCount: integer("failed_payment_count").default(0),
  lastPaymentDate: timestamp("last_payment_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.userId)
]);

// Usage tracking for subscription limits
export const usageTracking = pgTable("usage_tracking", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  subscriptionId: integer("subscription_id").notNull().references(() => userSubscriptions.id),
  period: varchar("period").notNull(), // 'monthly' or 'yearly'
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  booksPublished: integer("books_published").default(0),
  aiQueriesUsed: integer("ai_queries_used").default(0),
  storageUsed: integer("storage_used_mb").default(0), // in MB
  readerEngagements: integer("reader_engagements").default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.period, table.periodStart)
]);

// Demo sessions for guest users
export const demoSessions = pgTable("demo_sessions", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id").notNull().unique(),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  startedAt: timestamp("started_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  lastActivity: timestamp("last_activity").defaultNow(),
  isConverted: boolean("is_converted").default(false),
  conversionPlan: varchar("conversion_plan"),
  metadata: jsonb("metadata").default({}),
});

// Self-publishing analytics
export const selfPublishingAnalytics = pgTable("self_publishing_analytics", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").notNull().references(() => books.id),
  period: varchar("period").notNull(), // 'daily', 'weekly', 'monthly'
  periodDate: timestamp("period_date").notNull(),
  views: integer("views").default(0),
  downloads: integer("downloads").default(0),
  readingTime: integer("reading_time_minutes").default(0),
  readerRetention: decimal("reader_retention", { precision: 5, scale: 2 }).default("0"), // percentage
  revenueGenerated: decimal("revenue_generated", { precision: 10, scale: 2 }).default("0"),
  aiAssistanceUsed: integer("ai_assistance_used").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.bookId, table.period, table.periodDate)
]);

// ARC (Advance Reader Copy) management
export const advanceReaderCopies = pgTable("advance_reader_copies", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull().references(() => books.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  reviewerId: varchar("reviewer_id").references(() => users.id),
  reviewerEmail: varchar("reviewer_email"),
  reviewerName: varchar("reviewer_name"),
  accessToken: varchar("access_token").notNull().unique(),
  isWatermarked: boolean("is_watermarked").default(true),
  watermarkText: varchar("watermark_text"),
  expiresAt: timestamp("expires_at").notNull(),
  downloadCount: integer("download_count").default(0),
  maxDownloads: integer("max_downloads").default(5),
  feedbackSubmitted: boolean("feedback_submitted").default(false),
  feedbackRating: integer("feedback_rating"), // 1-5 stars
  feedbackText: text("feedback_text"),
  ndaSigned: boolean("nda_signed").default(false),
  ndaSignedAt: timestamp("nda_signed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// AI usage tracking for detailed analytics
export const aiUsageLogs = pgTable("ai_usage_logs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  subscriptionId: integer("subscription_id").references(() => userSubscriptions.id),
  bookId: integer("book_id").references(() => books.id),
  featureType: varchar("feature_type").notNull(), // 'writing_assistant', 'metadata_generation', 'editing_help', 'analytics'
  queryType: varchar("query_type").notNull(), // 'grammar_check', 'style_suggestion', 'plot_analysis', etc.
  inputTokens: integer("input_tokens").default(0),
  outputTokens: integer("output_tokens").default(0),
  cost: decimal("cost", { precision: 10, scale: 4 }).default("0"), // in dollars
  responseTime: integer("response_time_ms"),
  wasSuccessful: boolean("was_successful").default(true),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

// AI Conversations table for chat history
export const aiConversations = pgTable("ai_conversations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  title: varchar("title").notNull(),
  provider: varchar("provider").notNull(), // 'openai', 'anthropic', 'deepseek'
  model: varchar("model").notNull(),
  conversationType: varchar("conversation_type").notNull(), // 'book_discussion', 'writing_assistance', 'general_chat'
  isActive: boolean("is_active").default(true),
  totalMessages: integer("total_messages").default(0),
  totalTokens: integer("total_tokens").default(0),
  lastMessageAt: timestamp("last_message_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI Messages table for individual chat messages
export const aiMessages = pgTable("ai_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => aiConversations.id),
  role: varchar("role").notNull(), // 'user', 'assistant', 'system'
  content: text("content").notNull(),
  tokensUsed: integer("tokens_used"),
  cost: decimal("cost", { precision: 10, scale: 4 }),
  metadata: jsonb("metadata"), // Response time, model parameters, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Writing Session Timers for collaborative writing with rewards
export const writingSessionTimers = pgTable("writing_session_timers", {
  id: serial("id").primaryKey(),
  collaborationSessionId: integer("collaboration_session_id").references(() => collaborationSessions.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  sessionType: varchar("session_type").notNull(), // 'solo', 'collaborative', 'sprint', 'marathon'
  targetDuration: integer("target_duration").notNull(), // in minutes
  actualDuration: integer("actual_duration").default(0), // in minutes
  wordsWritten: integer("words_written").default(0),
  status: varchar("status").default('active'), // 'active', 'paused', 'completed', 'failed'
  startedAt: timestamp("started_at").defaultNow(),
  pausedAt: timestamp("paused_at"),
  completedAt: timestamp("completed_at"),
  rewardsEarned: jsonb("rewards_earned"), // Array of reward objects
  streakCount: integer("streak_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Writing Session Rewards and Achievements
export const writingRewards = pgTable("writing_rewards", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description"),
  type: varchar("type").notNull(), // 'badge', 'points', 'unlock', 'milestone'
  category: varchar("category").notNull(), // 'time', 'words', 'consistency', 'collaboration'
  criteria: jsonb("criteria").notNull(), // Conditions to earn the reward
  pointsValue: integer("points_value").default(0),
  iconUrl: varchar("icon_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User Writing Stats and Progress
export const userWritingStats = pgTable("user_writing_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  totalWritingTime: integer("total_writing_time").default(0), // in minutes
  totalWordsWritten: integer("total_words_written").default(0),
  totalSessions: integer("total_sessions").default(0),
  longestSession: integer("longest_session").default(0), // in minutes
  currentStreak: integer("current_streak").default(0), // consecutive days
  longestStreak: integer("longest_streak").default(0),
  totalPoints: integer("total_points").default(0),
  level: integer("level").default(1),
  experiencePoints: integer("experience_points").default(0),
  achievementsUnlocked: jsonb("achievements_unlocked").default([]),
  lastWritingDate: timestamp("last_writing_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Per-user earned writing rewards (links users to writing_rewards catalog entries)
export const userWritingRewards = pgTable("user_writing_rewards", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  rewardId: integer("reward_id").notNull().references(() => writingRewards.id),
  earnedAt: timestamp("earned_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.rewardId),
]);

// Writing Session Participants for collaborative timers
export const writingSessionParticipants = pgTable("writing_session_participants", {
  id: serial("id").primaryKey(),
  sessionTimerId: integer("session_timer_id").notNull().references(() => writingSessionTimers.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").default('participant'), // 'host', 'participant', 'observer'
  joinedAt: timestamp("joined_at").defaultNow(),
  leftAt: timestamp("left_at"),
  wordsContributed: integer("words_contributed").default(0),
  timeContributed: integer("time_contributed").default(0), // in minutes
  isActive: boolean("is_active").default(true),
});

// AI Features table for tracking available AI capabilities
export const aiFeatures = pgTable("ai_features", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull().unique(),
  description: text("description"),
  category: varchar("category").notNull(), // 'writing', 'analysis', 'communication', 'publishing'
  isEnabled: boolean("is_enabled").default(true),
  requiredTier: varchar("required_tier").default("free"), // 'free', 'premium', 'professional', 'enterprise'
  costPerUse: decimal("cost_per_use", { precision: 10, scale: 4 }),
  dailyLimit: integer("daily_limit"),
  monthlyLimit: integer("monthly_limit"),
  supportedProviders: text("supported_providers").array(), // ['openai', 'anthropic', 'deepseek']
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Chapter collaboration invitations for multi-author books
export const chapterInvitations = pgTable("chapter_invitations", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull().references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  invitedByUserId: varchar("invited_by_user_id").notNull().references(() => users.id),
  invitedEmail: varchar("invited_email").notNull(),
  invitedAuthorId: varchar("invited_author_id").references(() => users.id), // Null if not registered
  invitationToken: varchar("invitation_token").notNull().unique(),
  chapterTitle: varchar("chapter_title").notNull(),
  chapterNumber: integer("chapter_number").notNull(),
  chapterDescription: text("chapter_description"),
  chapterColor: varchar("chapter_color", { length: 7 }).default("#6366f1"),
  wordCountTarget: integer("word_count_target"),
  deadline: timestamp("deadline"),
  status: varchar("status").default("pending"), // 'pending', 'accepted', 'declined', 'completed', 'cancelled'
  acceptedAt: timestamp("accepted_at"),
  declinedAt: timestamp("declined_at"),
  completedAt: timestamp("completed_at"),
  declineReason: text("decline_reason"),
  permissions: jsonb("permissions").default({}), // { canEditOtherChapters: false, canInviteOthers: false }
  contributorRole: varchar("contributor_role").default("chapter_author"), // 'chapter_author', 'co_author', 'editor'
  compensationType: varchar("compensation_type").default("none"), // 'none', 'fixed_amount', 'revenue_share'
  compensationAmount: decimal("compensation_amount", { precision: 10, scale: 2 }),
  revenueSharePercentage: decimal("revenue_share_percentage", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Book collaboration settings for managing multi-author projects
export const bookCollaborationSettings = pgTable("book_collaboration_settings", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull().references(() => books.id).unique(),
  isCollaborationEnabled: boolean("is_collaboration_enabled").default(false),
  allowChapterInvitations: boolean("allow_chapter_invitations").default(true),
  requireApprovalForEdits: boolean("require_approval_for_edits").default(false),
  maxCollaborators: integer("max_collaborators").default(10),
  invitationMessage: text("invitation_message"),
  collaborationGuidelines: text("collaboration_guidelines"),
  deadlinePolicy: varchar("deadline_policy").default("flexible"), // 'strict', 'flexible', 'none'
  qualityStandards: text("quality_standards"),
  communicationPreferences: jsonb("communication_preferences").default({}),
  revenueShareModel: varchar("revenue_share_model").default("equal"), // 'equal', 'word_count_based', 'custom'
  authorCrediting: varchar("author_crediting").default("chapter_based"), // 'chapter_based', 'co_author', 'contributor'
  editingRights: varchar("editing_rights").default("own_chapter_only"), // 'own_chapter_only', 'all_chapters', 'with_approval'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});



// Collaborative writing rewards and achievements
export const collaborativeAchievements = pgTable("collaborative_achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  achievementType: varchar("achievement_type").notNull(),
  achievementLevel: integer("achievement_level").default(1),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  iconUrl: varchar("icon_url"),
  pointsAwarded: integer("points_awarded").default(0),
  badgeColor: varchar("badge_color").default("#3b82f6"),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
  isVisible: boolean("is_visible").default(true),
  metadata: jsonb("metadata"),
});

// Custom Reporting Dashboard Tables
export const customDashboards = pgTable("custom_dashboards", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  widgets: jsonb("widgets").notNull().default([]), // Array of widget configurations
  isShared: boolean("is_shared").default(false),
  isPublic: boolean("is_public").default(false),
  brandingConfig: jsonb("branding_config"), // White-label customization
  collaborators: jsonb("collaborators").default([]), // Array of user IDs
  accessLevel: varchar("access_level").default("private"), // 'private', 'shared', 'public', 'enterprise'
  tags: text("tags").array(),
  viewCount: integer("view_count").default(0),
  lastViewedAt: timestamp("last_viewed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const dashboardWidgets = pgTable("dashboard_widgets", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => customDashboards.id).notNull(),
  widgetType: varchar("widget_type").notNull(), // 'chart', 'metric', 'table', 'text'
  chartType: varchar("chart_type"), // 'bar', 'line', 'pie', 'area', 'radial', 'scatter'
  title: varchar("title").notNull(),
  dataSource: varchar("data_source").notNull(),
  configuration: jsonb("configuration").notNull(), // Chart config, filters, time ranges
  styling: jsonb("styling").notNull(), // Colors, fonts, sizes
  position: jsonb("position").notNull(), // x, y, width, height
  isVisible: boolean("is_visible").default(true),
  refreshInterval: integer("refresh_interval").default(300), // seconds
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const dashboardShares = pgTable("dashboard_shares", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => customDashboards.id).notNull(),
  sharedBy: varchar("shared_by").references(() => users.id).notNull(),
  sharedWith: varchar("shared_with").references(() => users.id).notNull(),
  accessLevel: varchar("access_level").default("view"), // 'view', 'edit', 'admin'
  sharedAt: timestamp("shared_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
});

export const dashboardViews = pgTable("dashboard_views", {
  id: serial("id").primaryKey(),
  dashboardId: integer("dashboard_id").references(() => customDashboards.id).notNull(),
  userId: varchar("user_id").references(() => users.id),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  viewDuration: integer("view_duration"), // seconds
  interactionCount: integer("interaction_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// User AI Assistant Favorites for custom options
export const aiAssistantFavorites = pgTable("ai_assistant_favorites", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  category: varchar("category").notNull(), // 'context', 'style', 'grammar', 'structure', 'enhancement', 'collaboration'
  name: varchar("name").notNull(),
  description: text("description"),
  configuration: jsonb("configuration").notNull(), // Stores the custom settings
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Live Q&A Sessions for author-reader interactions
export const qaSessions = pgTable("qa_sessions", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  authorId: varchar("author_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  scheduledTime: timestamp("scheduled_time").notNull(),
  duration: integer("duration").default(60), // minutes
  status: varchar("status").default("scheduled"), // 'scheduled', 'live', 'ended', 'cancelled'
  maxParticipants: integer("max_participants").default(100),
  isPublic: boolean("is_public").default(true),
  recordingEnabled: boolean("recording_enabled").default(true),
  moderationEnabled: boolean("moderation_enabled").default(true),
  tags: text("tags").array().default([]),
  roomId: varchar("room_id").unique(), // WebSocket room identifier
  recordingUrl: varchar("recording_url"),
  actualStartTime: timestamp("actual_start_time"),
  actualEndTime: timestamp("actual_end_time"),
  participantCount: integer("participant_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Q&A Session participants tracking
export const qaParticipants = pgTable("qa_participants", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => qaSessions.id),
  userId: varchar("user_id").references(() => users.id),
  displayName: varchar("display_name").notNull(),
  role: varchar("role").default("participant"), // 'host', 'moderator', 'participant'
  joinedAt: timestamp("joined_at").defaultNow(),
  leftAt: timestamp("left_at"),
  isOnline: boolean("is_online").default(true),
  connectionId: varchar("connection_id"), // WebSocket connection ID
}, (table) => [
  unique().on(table.sessionId, table.userId)
]);

// Q&A Session messages and interactions
export const qaMessages = pgTable("qa_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => qaSessions.id),
  userId: varchar("user_id").references(() => users.id),
  displayName: varchar("display_name").notNull(),
  content: text("content").notNull(),
  messageType: varchar("message_type").default("chat"), // 'chat', 'question', 'answer', 'system'
  isHighlighted: boolean("is_highlighted").default(false),
  parentMessageId: integer("parent_message_id"),
  reactions: jsonb("reactions").default({}), // { emoji: count }
  isModerated: boolean("is_moderated").default(false),
  moderatedBy: varchar("moderated_by").references(() => users.id),
  moderationReason: text("moderation_reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Q&A Session questions queue
export const qaQuestions = pgTable("qa_questions", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => qaSessions.id),
  userId: varchar("user_id").references(() => users.id),
  displayName: varchar("display_name").notNull(),
  question: text("question").notNull(),
  status: varchar("status").default("pending"), // 'pending', 'answered', 'skipped', 'inappropriate'
  priority: integer("priority").default(0),
  upvotes: integer("upvotes").default(0),
  answeredAt: timestamp("answered_at"),
  answerContent: text("answer_content"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Writing Goals and Motivation System
export const writingGoals = pgTable("writing_goals", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  goalType: varchar("goal_type").notNull(), // 'daily_words', 'weekly_words', 'monthly_words', 'total_words', 'chapters'
  targetValue: integer("target_value").notNull(),
  currentProgress: integer("current_progress").default(0),
  deadline: timestamp("deadline"),
  isActive: boolean("is_active").default(true),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Writing sessions for detailed progress tracking
export const writingProgressSessions = pgTable("writing_progress_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  sessionDate: timestamp("session_date").notNull(),
  wordsWritten: integer("words_written").default(0),
  sessionDuration: integer("session_duration").default(0), // in minutes
  bookId: varchar("book_id"), // Optional reference to which book was worked on
  chapterTitle: varchar("chapter_title"),
  metadata: jsonb("metadata"), // Additional session context
  createdAt: timestamp("created_at").defaultNow(),
});

// Nexus-One Character Builder - Persona Traits
export const personaTraits = pgTable("persona_traits", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description").notNull(),
  category: varchar("category").notNull(), // 'intellectual', 'social', 'behavioral', 'presentation'
  emoji: varchar("emoji").notNull(),
  inspirationalQuote: text("inspirational_quote").notNull(),
  iconicFigureName: varchar("iconic_figure_name").notNull(),
  iconicFigureId: integer("iconic_figure_id").references(() => iconicFigures.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Nexus-One Character Builder - Iconic Figures
export const iconicFigures = pgTable("iconic_figures", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description"),
  primaryQuote: text("primary_quote").notNull(),
  category: varchar("category").notNull(), // same as trait categories
  imageUrl: varchar("image_url"),
  birthYear: integer("birth_year"),
  deathYear: integer("death_year"),
  profession: varchar("profession"),
  nationality: varchar("nationality"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});



// Nexus-One Character Builder - Communication Styles
export const communicationStyles = pgTable("communication_styles", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description").notNull(),
  category: varchar("category").notNull(),
  characteristics: text("characteristics").array().notNull(),
  examplePhrases: text("example_phrases").array().notNull(),
  tone: varchar("tone").notNull(),
  formalityLevel: varchar("formality_level").notNull(),
  emoji: varchar("emoji").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Nexus-One Character Builder - User Personas (Complete AI Assistant Configurations)
export const nexusOnePersonas = pgTable("user_personas", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  description: text("description").notNull(),
  // Selected personality traits (JSON array of trait IDs)
  selectedTraitIds: integer("selected_trait_ids").array().notNull(),
  // Selected communication style
  communicationStyleId: integer("communication_style_id").references(() => communicationStyles.id).notNull(),
  // Customization preferences
  creativityLevel: integer("creativity_level").notNull().default(3), // 1-5 scale
  formalityPreference: varchar("formality_preference").notNull().default("balanced"),
  responseLength: varchar("response_length").notNull().default("moderate"),
  conversationStyle: varchar("conversation_style").notNull().default("collaborative"),
  // Areas of focus (JSON arrays)
  specialInterests: text("special_interests").array().notNull().default([]),
  expertise: text("expertise").array().notNull().default([]),
  // Advanced customization
  personalityQuirks: text("personality_quirks"),
  communicationGoals: text("communication_goals"),
  // Status and metadata
  isActive: boolean("is_active").default(true),
  isDefault: boolean("is_default").default(false), // Primary persona for user
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Author notification preferences for personalized writing motivation
export const authorNotificationSettings = pgTable("author_notification_settings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  // Frequency settings
  endOfDayEnabled: boolean("end_of_day_enabled").default(true),
  dailyStreakEnabled: boolean("daily_streak_enabled").default(true),
  weeklyEnabled: boolean("weekly_enabled").default(true),
  biWeeklyEnabled: boolean("bi_weekly_enabled").default(false),
  monthlyEnabled: boolean("monthly_enabled").default(true),
  yearlyEnabled: boolean("yearly_enabled").default(true),
  // Time preferences
  endOfDayTime: varchar("end_of_day_time").default("18:00"), // HH:MM format
  weeklyDay: varchar("weekly_day").default("sunday"), // day of week
  monthlyDay: integer("monthly_day").default(1), // day of month
  // Content preferences
  includePeriodStats: boolean("include_period_stats").default(true),
  includeCumulativeStats: boolean("include_cumulative_stats").default(true),
  includeMotivationalContent: boolean("include_motivational_content").default(true),
  includeGoalProgress: boolean("include_goal_progress").default(true),
  includeMilestoneProgress: boolean("include_milestone_progress").default(true),
  // Analytics depth
  analyticsDetail: varchar("analytics_detail").default("detailed"), // 'basic', 'detailed', 'comprehensive'
  // Partner re-publish notifications (per-user mute / batching)
  partnerPublishSuccessEnabled: boolean("partner_publish_success_enabled").default(true),
  partnerPublishFailureEnabled: boolean("partner_publish_failure_enabled").default(true),
  partnerPublishDigestEnabled: boolean("partner_publish_digest_enabled").default(false),
  partnerPublishDigestTime: varchar("partner_publish_digest_time").default("18:00"), // HH:MM in the author's local timezone (see partnerPublishDigestTimezone)
  partnerPublishDigestTimezone: varchar("partner_publish_digest_timezone").default("UTC"), // IANA timezone id, e.g. "America/New_York"
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Pending partner publish results awaiting a daily digest delivery.
export const partnerPublishDigestQueue = pgTable("partner_publish_digest_queue", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  partner: varchar("partner").notNull(),
  bookId: integer("book_id").notNull(),
  bookTitle: varchar("book_title").notNull(),
  outcome: varchar("outcome").notNull(), // success | failure | queued
  message: text("message").notNull(),
  externalId: varchar("external_id"),
  listingUrl: varchar("listing_url"),
  submissionId: integer("submission_id"),
  authFailure: boolean("auth_failure").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// =============================================================================
// DUAL-PATH PUBLISHING ECOSYSTEM INFRASTRUCTURE
// =============================================================================

// Publisher Organizations - Traditional Publishing Houses
export const publisherOrganizations = pgTable("publisher_organizations", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  tier: varchar("tier").notNull(), // 'independent', 'professional', 'enterprise'
  subscriptionStatus: varchar("subscription_status").default("active"),
  monthlyFee: decimal("monthly_fee", { precision: 10, scale: 2 }).notNull(),
  authorLimit: integer("author_limit").default(10),
  reviewerLimit: integer("reviewer_limit").default(5),
  submissionLimit: integer("submission_limit").default(20),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  organizationCode: varchar("organization_code").unique().notNull(), // Unique identifier for joining
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  // Enterprise features
  customBranding: boolean("custom_branding").default(false),
  apiAccess: boolean("api_access").default(false),
  whiteLabel: boolean("white_label").default(false),
  dedicatedSupport: boolean("dedicated_support").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique("publisher_organizations_owner_name_unique").on(table.ownerId, table.name),
]);

// Author-Publisher Relationships
export const authorPublisherRelationships = pgTable("author_publisher_relationships", {
  id: serial("id").primaryKey(),
  authorId: varchar("author_id").notNull().references(() => users.id),
  publisherId: integer("publisher_id").notNull().references(() => publisherOrganizations.id),
  contractType: varchar("contract_type").notNull(), // 'traditional', 'hybrid', 'service'
  royaltyRate: decimal("royalty_rate", { precision: 5, scale: 2 }).default("0.00"),
  advanceAmount: decimal("advance_amount", { precision: 10, scale: 2 }).default("0.00"),
  status: varchar("status").default("active"), // 'active', 'paused', 'terminated'
  contractStart: timestamp("contract_start"),
  contractEnd: timestamp("contract_end"),
  territoryRights: text("territory_rights").array().default([]), // Geographic rights
  genres: text("genres").array().default([]), // Contracted genres
  exclusivity: boolean("exclusivity").default(false),
  performanceMetrics: jsonb("performance_metrics").default({}),
  communicationHistory: jsonb("communication_history").default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Publishing Paths Assessment and Tracking
export const publishingPaths = pgTable("publishing_paths", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  pathType: varchar("path_type").notNull(), // 'traditional', 'self_publishing', 'hybrid'
  assessmentData: jsonb("assessment_data").notNull(), // Questionnaire responses
  currentStatus: varchar("current_status").default("active"), // 'active', 'completed', 'paused'
  goalTimeline: integer("goal_timeline_months"), // Target months to publish
  budgetRange: varchar("budget_range"), // '$0-500', '$500-1500', '$1500-5000', '$5000+'
  experienceLevel: varchar("experience_level"), // 'beginner', 'intermediate', 'advanced'
  marketingPreference: varchar("marketing_preference"), // 'self_managed', 'professional_help', 'full_service'
  recommendations: jsonb("recommendations").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Publishing Projects - Workflow Management
export const publishingProjects = pgTable("publishing_projects", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  publisherId: integer("publisher_id").references(() => publisherOrganizations.id),
  pathType: varchar("path_type").notNull(), // 'traditional', 'self_publishing', 'hybrid'
  bookId: integer("book_id").references(() => books.id),
  workflowTemplateId: integer("workflow_template_id"),
  status: varchar("status").default("planning"), // 'planning', 'in_progress', 'review', 'published', 'cancelled'
  currentStage: varchar("current_stage"), // Varies by workflow type
  budget: decimal("budget", { precision: 10, scale: 2 }).default("0.00"),
  timeline: jsonb("timeline").default({}), // Stage deadlines and milestones
  serviceProviders: jsonb("service_providers").default([]), // Contracted services
  qualityCheckpoints: jsonb("quality_checkpoints").default([]),
  marketingPlan: jsonb("marketing_plan").default({}),
  revenueTracking: jsonb("revenue_tracking").default({}),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enhanced publishing ecosystem tables continue below...

// Service Provider Marketplace
export const serviceProviders = pgTable("service_providers", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id), // If they're also platform users
  name: varchar("name").notNull(),
  email: varchar("email").notNull(),
  serviceType: varchar("service_type").notNull(), // 'editor', 'designer', 'formatter', 'marketer'
  specialties: text("specialties").array().notNull().default([]), // Genres, styles, etc.
  experienceYears: integer("experience_years"),
  portfolio: jsonb("portfolio").default([]), // Work samples
  pricing: jsonb("pricing").default({}), // Service-specific pricing
  availability: varchar("availability").default("available"), // 'available', 'busy', 'unavailable'
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"), // Average rating
  totalReviews: integer("total_reviews").default(0),
  totalProjects: integer("total_projects").default(0),
  responseTime: integer("response_time_hours").default(24),
  languages: text("languages").array().default(['English']),
  timezone: varchar("timezone"),
  verified: boolean("verified").default(false),
  isActive: boolean("is_active").default(true),
  profileData: jsonb("profile_data").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Service Bookings
export const serviceBookings = pgTable("service_bookings", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => publishingProjects.id),
  providerId: integer("provider_id").notNull().references(() => serviceProviders.id),
  clientId: varchar("client_id").notNull().references(() => users.id),
  serviceType: varchar("service_type").notNull(),
  description: text("description").notNull(),
  status: varchar("status").default("pending"), // 'pending', 'accepted', 'in_progress', 'completed', 'cancelled'
  quotedPrice: decimal("quoted_price", { precision: 10, scale: 2 }),
  finalPrice: decimal("final_price", { precision: 10, scale: 2 }),
  deadline: timestamp("deadline"),
  deliverables: jsonb("deliverables").default([]),
  requirements: jsonb("requirements").default({}),
  communicationLog: jsonb("communication_log").default([]),
  escrowStatus: varchar("escrow_status"), // 'pending', 'held', 'released', 'refunded'
  paymentIntentId: varchar("payment_intent_id"),
  completedAt: timestamp("completed_at"),
  reviewRating: integer("review_rating"), // 1-5 stars
  reviewText: text("review_text"),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Query Letter Management for Traditional Publishing
export const queryLetters = pgTable("query_letters", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  personalization: text("personalization"), // Agent-specific customization
  status: varchar("status").default("draft"), // 'draft', 'active', 'archived'
  genre: varchar("genre"),
  wordCount: integer("word_count"),
  targetAudience: varchar("target_audience"),
  comparableBooks: text("comparable_books").array().default([]),
  hook: text("hook"), // Opening hook
  synopsis: text("synopsis"),
  authorBio: text("author_bio"),
  previousPublications: text("previous_publications"),
  aiGenerated: boolean("ai_generated").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Agent/Publisher Database and Submission Tracking
export const literaryAgents = pgTable("literary_agents", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  agency: varchar("agency"),
  email: varchar("email"),
  website: varchar("website"),
  genres: text("genres").array().default([]),
  openToSubmissions: boolean("open_to_submissions").default(true),
  submissionGuidelines: text("submission_guidelines"),
  responseTime: varchar("response_time"), // "6-8 weeks"
  clientList: text("client_list").array().default([]),
  recentSales: text("recent_sales").array().default([]),
  preferences: jsonb("preferences").default({}),
  fees: boolean("fees").default(false),
  feeStructure: text("fee_structure"),
  verified: boolean("verified").default(false),
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Query Submissions Tracking
export const querySubmissions = pgTable("query_submissions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  queryLetterId: integer("query_letter_id").notNull().references(() => queryLetters.id),
  agentId: integer("agent_id").references(() => literaryAgents.id),
  publisherName: varchar("publisher_name"), // For direct publisher submissions
  submissionDate: timestamp("submission_date").defaultNow(),
  responseDate: timestamp("response_date"),
  status: varchar("status").default("submitted"), // 'submitted', 'partial_request', 'full_request', 'rejected', 'offer'
  responseType: varchar("response_type"), // 'form_rejection', 'personal_rejection', 'request', 'offer'
  notes: text("notes"),
  followUpDate: timestamp("follow_up_date"),
  documents: jsonb("documents").default([]), // Submitted materials
  responseContent: text("response_content"),
  nextSteps: text("next_steps"),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Publishing Analytics and Market Intelligence
export const publishingMetrics = pgTable("publishing_metrics", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => publishingProjects.id),
  bookId: integer("book_id").references(() => books.id),
  metricType: varchar("metric_type").notNull(), // 'sales', 'downloads', 'reviews', 'engagement'
  value: decimal("value", { precision: 15, scale: 4 }).notNull(),
  currency: varchar("currency").default("USD"),
  period: varchar("period").notNull(), // 'daily', 'weekly', 'monthly'
  periodDate: timestamp("period_date").notNull(),
  platform: varchar("platform"), // 'amazon', 'apple', 'google', 'direct'
  region: varchar("region"),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

// Market Intelligence Data
export const marketIntelligence = pgTable("market_intelligence", {
  id: serial("id").primaryKey(),
  genre: varchar("genre").notNull(),
  subgenre: varchar("subgenre"),
  trendData: jsonb("trend_data").notNull(),
  competitiveAnalysis: jsonb("competitive_analysis").default({}),
  pricingData: jsonb("pricing_data").default({}),
  seasonality: jsonb("seasonality").default({}),
  readerDemographics: jsonb("reader_demographics").default({}),
  keywordTrends: jsonb("keyword_trends").default({}),
  marketSize: decimal("market_size", { precision: 15, scale: 2 }),
  growthRate: decimal("growth_rate", { precision: 5, scale: 2 }),
  dataSource: varchar("data_source").notNull(),
  confidenceScore: decimal("confidence_score", { precision: 3, scale: 2 }),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Revenue Analytics and Business Intelligence
export const revenueAnalytics = pgTable("revenue_analytics", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  publisherId: integer("publisher_id").references(() => publisherOrganizations.id),
  revenueData: jsonb("revenue_data").notNull(),
  profitMargins: jsonb("profit_margins").default({}),
  costBreakdown: jsonb("cost_breakdown").default({}),
  royaltyCalculations: jsonb("royalty_calculations").default({}),
  taxData: jsonb("tax_data").default({}),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  totalRevenue: decimal("total_revenue", { precision: 15, scale: 2 }).default("0.00"),
  totalCosts: decimal("total_costs", { precision: 15, scale: 2 }).default("0.00"),
  netProfit: decimal("net_profit", { precision: 15, scale: 2 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Daily Writing Motivation Quotes and Tips
export const motivationContent = pgTable("motivation_content", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  author: varchar("author"),
  type: varchar("type").notNull(), // 'quote', 'tip', 'challenge', 'affirmation'
  category: varchar("category").notNull(), // 'inspiration', 'technique', 'productivity', 'creativity', 'persistence'
  tags: text("tags").array().default([]),
  difficulty: varchar("difficulty").default("beginner"), // 'beginner', 'intermediate', 'advanced'
  isActive: boolean("is_active").default(true),
  usageCount: integer("usage_count").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// User's daily motivation preferences and history
export const userMotivationHistory = pgTable("user_motivation_history", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  motivationContentId: integer("motivation_content_id").notNull().references(() => motivationContent.id),
  dateShown: timestamp("date_shown").defaultNow(),
  userRating: integer("user_rating"), // 1-5 stars
  wasHelpful: boolean("was_helpful"),
  userFeedback: text("user_feedback"),
  actionTaken: varchar("action_taken"), // 'started_writing', 'set_goal', 'shared', 'ignored'
});

// Writing Challenges for community motivation
export const writingChallenges = pgTable("writing_challenges", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  shortDescription: varchar("short_description"),
  type: varchar("type").notNull(), // 'speed_writing', 'word_count', 'consistency', 'genre_exploration', 'collaborative'
  difficulty: varchar("difficulty").default("medium"), // 'easy', 'medium', 'hard', 'expert'
  duration: integer("duration").notNull(), // in days
  targetMetric: varchar("target_metric").notNull(), // 'words', 'time', 'sessions', 'consistency'
  targetValue: integer("target_value").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  maxParticipants: integer("max_participants"),
  currentParticipants: integer("current_participants").default(0),
  prizeDescription: text("prize_description"),
  rules: text("rules"),
  isPublic: boolean("is_public").default(true),
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// User participation in writing challenges
export const challengeParticipants = pgTable("challenge_participants", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id").notNull().references(() => writingChallenges.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  joinedAt: timestamp("joined_at").defaultNow(),
  currentProgress: integer("current_progress").default(0),
  status: varchar("status").default("active"), // 'active', 'completed', 'dropped_out'
  completedAt: timestamp("completed_at"),
  finalScore: integer("final_score"),
  ranking: integer("ranking"),
  dailyProgress: jsonb("daily_progress").default({}), // { "2025-06-13": 500, "2025-06-14": 750 }
}, (table) => [
  unique().on(table.challengeId, table.userId)
]);

// User motivation preferences and settings
export const userMotivationSettings = pgTable("user_motivation_settings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  enableDailyMotivation: boolean("enable_daily_motivation").default(true),
  enableGoalReminders: boolean("enable_goal_reminders").default(true),
  enableChallengeNotifications: boolean("enable_challenge_notifications").default(true),
  enableStreakReminders: boolean("enable_streak_reminders").default(true),
  preferredMotivationType: varchar("preferred_motivation_type").default("mixed"), // 'quotes', 'tips', 'challenges', 'mixed'
  motivationTime: varchar("motivation_time").default("09:00"), // HH:MM
  weekendMotivation: boolean("weekend_motivation").default(true),
  preferredCategories: text("preferred_categories").array().default(['inspiration', 'productivity']),
  motivationFrequency: varchar("motivation_frequency").default("daily"), // 'daily', 'weekly', 'on_login'
  lastMotivationShown: timestamp("last_motivation_shown"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Writing mood and productivity tracking
export const writingMoodEntries = pgTable("writing_mood_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: text("date").notNull(), // Date in YYYY-MM-DD format
  mood: text("mood").notNull(), // 'positive', 'neutral', 'negative'
  energy: integer("energy").notNull(), // 1-5 scale
  motivation: integer("motivation").notNull(), // 1-5 scale
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Real-time collaborative documents
export const collaborativeDocuments = pgTable("collaborative_documents", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  content: text("content").default(""),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  documentType: varchar("document_type").default("chapter"), // 'chapter', 'outline', 'notes', 'draft'
  isPublic: boolean("is_public").default(false),
  allowComments: boolean("allow_comments").default(true),
  allowSuggestions: boolean("allow_suggestions").default(true),
  version: integer("version").default(1),
  lastEditedBy: varchar("last_edited_by").references(() => users.id),
  lastEditedAt: timestamp("last_edited_at").defaultNow(),
  roomId: varchar("room_id").unique().notNull(), // WebSocket room identifier
  activeCollaborators: jsonb("active_collaborators").default([]), // Array of user IDs currently editing
  editHistory: jsonb("edit_history").default([]), // Array of edit operations
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document collaborators and permissions
export const documentCollaborators = pgTable("document_collaborators", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => collaborativeDocuments.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").default("editor"), // 'owner', 'editor', 'viewer', 'commenter'
  permissions: jsonb("permissions").default({
    canEdit: true,
    canComment: true,
    canSuggest: true,
    canShare: false
  }),
  invitedBy: varchar("invited_by").references(() => users.id),
  invitedAt: timestamp("invited_at").defaultNow(),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  isOnline: boolean("is_online").default(false),
  cursorPosition: integer("cursor_position").default(0),
  selectedText: jsonb("selected_text").default({}), // { start: number, end: number }
}, (table) => [
  unique().on(table.documentId, table.userId)
]);

// Real-time document edits and operations
export const documentEdits = pgTable("document_edits", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => collaborativeDocuments.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  operation: varchar("operation").notNull(), // 'insert', 'delete', 'replace', 'format'
  position: integer("position").notNull(),
  content: text("content"),
  length: integer("length").default(0),
  previousContent: text("previous_content"),
  timestamp: timestamp("timestamp").defaultNow(),
  version: integer("version").notNull(),
  isReverted: boolean("is_reverted").default(false),
  revertedBy: varchar("reverted_by").references(() => users.id),
  revertedAt: timestamp("reverted_at"),
});

// Document comments and suggestions
export const documentComments = pgTable("document_comments", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => collaborativeDocuments.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  commentType: varchar("comment_type").default("comment"), // 'comment', 'suggestion', 'question'
  position: integer("position").notNull(), // Character position in document
  selectedText: text("selected_text"), // Text that was selected when commenting
  parentCommentId: integer("parent_comment_id"),
  isResolved: boolean("is_resolved").default(false),
  resolvedBy: varchar("resolved_by").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  reactions: jsonb("reactions").default({}), // { emoji: { count: number, users: string[] } }
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Live reading sessions for synchronized reading
export const liveReadingSessions = pgTable("live_reading_sessions", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  hostId: varchar("host_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  scheduledTime: timestamp("scheduled_time").notNull(),
  actualStartTime: timestamp("actual_start_time"),
  actualEndTime: timestamp("actual_end_time"),
  duration: integer("duration").default(60), // minutes
  status: varchar("status").default("scheduled"), // 'scheduled', 'live', 'ended', 'cancelled'
  currentPage: integer("current_page").default(1),
  totalPages: integer("total_pages"),
  readingSpeed: integer("reading_speed").default(200), // words per minute
  allowParticipantControl: boolean("allow_participant_control").default(false),
  maxParticipants: integer("max_participants").default(100),
  isPublic: boolean("is_public").default(true),
  roomId: varchar("room_id").unique().notNull(),
  participantCount: integer("participant_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Live reading session participants
export const readingSessionParticipants = pgTable("reading_session_participants", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => liveReadingSessions.id),
  userId: varchar("user_id").references(() => users.id),
  displayName: varchar("display_name").notNull(),
  role: varchar("role").default("participant"), // 'host', 'moderator', 'participant'
  currentPage: integer("current_page").default(1),
  readingProgress: integer("reading_progress").default(0), // percentage
  joinedAt: timestamp("joined_at").defaultNow(),
  leftAt: timestamp("left_at"),
  isOnline: boolean("is_online").default(true),
  isActive: boolean("is_active").default(true), // Phase 1: Add missing isActive column
  connectionId: varchar("connection_id"),
  lastSeen: timestamp("last_seen").defaultNow(),
}, (table) => [
  unique().on(table.sessionId, table.userId)
]);

// Collaborative Document Type Exports
export type CollaborativeDocument = typeof collaborativeDocuments.$inferSelect;
export type DocumentCollaborator = typeof documentCollaborators.$inferSelect;
export type DocumentEdit = typeof documentEdits.$inferSelect;
export type DocumentComment = typeof documentComments.$inferSelect;
export type LiveReadingSession = typeof liveReadingSessions.$inferSelect;
export type ReadingSessionParticipant = typeof readingSessionParticipants.$inferSelect;

export type InsertCollaborativeDocument = typeof collaborativeDocuments.$inferInsert;
export type InsertDocumentCollaborator = typeof documentCollaborators.$inferInsert;
export type InsertDocumentEdit = typeof documentEdits.$inferInsert;
export type InsertDocumentComment = typeof documentComments.$inferInsert;
export type InsertLiveReadingSession = typeof liveReadingSessions.$inferInsert;
export type InsertReadingSessionParticipant = typeof readingSessionParticipants.$inferInsert;

// Motivational milestone tracking
export const motivationMilestones = pgTable("motivation_milestones", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // 'streak', 'word_count', 'time_spent', 'goals_completed', 'challenges_won'
  value: integer("value").notNull(), // milestone threshold
  title: varchar("title").notNull(),
  description: text("description"),
  rewardPoints: integer("reward_points").default(0),
  badgeImageUrl: varchar("badge_image_url"),
  achievedAt: timestamp("achieved_at").defaultNow(),
  isVisible: boolean("is_visible").default(true),
  celebrationShown: boolean("celebration_shown").default(false),
});

// Q&A Session recordings and highlights
export const qaRecordings = pgTable("qa_recordings", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => qaSessions.id),
  recordingUrl: varchar("recording_url").notNull(),
  duration: integer("duration"), // seconds
  fileSize: integer("file_size"), // bytes
  highlights: jsonb("highlights").default([]), // Timestamped highlights
  transcription: text("transcription"),
  isPublic: boolean("is_public").default(true),
  downloadCount: integer("download_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Forum Categories for organizing community discussions
export const forumCategories = pgTable("forum_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  slug: varchar("slug").notNull().unique(),
  description: text("description"),
  color: varchar("color").default("#6366f1"),
  icon: varchar("icon").default("MessageSquare"),
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  isModerated: boolean("is_moderated").default(false),
  moderatorIds: text("moderator_ids").array().default([]),
  postCount: integer("post_count").default(0),
  lastPostId: integer("last_post_id"),
  lastPostAt: timestamp("last_post_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Forum Posts for community discussions
export const forumPosts = pgTable("forum_posts", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull().references(() => forumCategories.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  slug: varchar("slug").notNull(),
  content: text("content").notNull(),
  contentHtml: text("content_html"), // Rendered HTML version
  type: varchar("type").default("discussion"), // 'discussion', 'question', 'announcement', 'showcase'
  status: varchar("status").default("published"), // 'draft', 'published', 'locked', 'archived', 'deleted'
  isPinned: boolean("is_pinned").default(false),
  isLocked: boolean("is_locked").default(false),
  isFeatured: boolean("is_featured").default(false),
  viewCount: integer("view_count").default(0),
  replyCount: integer("reply_count").default(0),
  likeCount: integer("like_count").default(0),
  lastReplyId: integer("last_reply_id"),
  lastReplyAt: timestamp("last_reply_at"),
  lastActivityAt: timestamp("last_activity_at").defaultNow(),
  tags: text("tags").array().default([]),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_forum_posts_category").on(table.categoryId),
  index("idx_forum_posts_author").on(table.authorId),
  index("idx_forum_posts_activity").on(table.lastActivityAt),
  index("idx_forum_posts_status").on(table.status),
]);

// Forum Replies for post discussions
export const forumReplies = pgTable("forum_replies", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull().references(() => forumPosts.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  parentReplyId: integer("parent_reply_id"), // For nested replies - self-reference
  content: text("content").notNull(),
  contentHtml: text("content_html"), // Rendered HTML version
  status: varchar("status").default("published"), // 'published', 'deleted', 'moderated'
  isAcceptedAnswer: boolean("is_accepted_answer").default(false), // For question posts
  likeCount: integer("like_count").default(0),
  level: integer("level").default(0), // Nesting level for threaded discussions
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_forum_replies_post").on(table.postId),
  index("idx_forum_replies_author").on(table.authorId),
  index("idx_forum_replies_parent").on(table.parentReplyId),
]);

// Forum Likes for posts and replies
export const forumLikes = pgTable("forum_likes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  postId: integer("post_id").references(() => forumPosts.id),
  replyId: integer("reply_id").references(() => forumReplies.id),
  type: varchar("type").notNull(), // 'like', 'dislike', 'love', 'helpful'
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique("unique_post_like").on(table.userId, table.postId),
  unique("unique_reply_like").on(table.userId, table.replyId),
  index("idx_forum_likes_user").on(table.userId),
  index("idx_forum_likes_post").on(table.postId),
  index("idx_forum_likes_reply").on(table.replyId),
]);

// Forum Subscriptions for following posts
export const forumSubscriptions = pgTable("forum_subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  postId: integer("post_id").notNull().references(() => forumPosts.id),
  type: varchar("type").default("replies"), // 'replies', 'all_activity'
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique("unique_post_subscription").on(table.userId, table.postId),
  index("idx_forum_subscriptions_user").on(table.userId),
  index("idx_forum_subscriptions_post").on(table.postId),
]);

// Forum User Stats for tracking participation
export const forumUserStats = pgTable("forum_user_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  postCount: integer("post_count").default(0),
  replyCount: integer("reply_count").default(0),
  likesReceived: integer("likes_received").default(0),
  likesGiven: integer("likes_given").default(0),
  reputationScore: integer("reputation_score").default(0),
  acceptedAnswers: integer("accepted_answers").default(0),
  helpfulReplies: integer("helpful_replies").default(0),
  lastPostAt: timestamp("last_post_at"),
  lastReplyAt: timestamp("last_reply_at"),
  joinedForumAt: timestamp("joined_forum_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});



// Book Annotations table
export const bookAnnotations = pgTable("book_annotations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").notNull().references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  annotationType: varchar("annotation_type").notNull(), // 'note', 'highlight', 'bookmark'
  content: text("content"), // for notes
  selectedText: text("selected_text"), // highlighted text
  contextBefore: text("context_before"), // text before selection
  contextAfter: text("context_after"), // text after selection
  position: jsonb("position"), // detailed position info (paragraph, sentence, word)
  color: varchar("color").default("#ffeb3b"), // highlight color
  isPrivate: boolean("is_private").default(true),
  tags: text("tags").array(), // array of tags
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Reading Sessions table for analytics
export const readingSessions = pgTable("reading_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").notNull().references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  sessionStart: timestamp("session_start").defaultNow(),
  sessionEnd: timestamp("session_end"),
  duration: integer("duration"), // in seconds
  pagesRead: integer("pages_read").default(0),
  wordsRead: integer("words_read").default(0),
  annotationsCreated: integer("annotations_created").default(0),
  deviceType: varchar("device_type"), // 'desktop', 'tablet', 'mobile'
  readingEnvironment: jsonb("reading_environment"), // font size, theme, etc.
  isActive: boolean("is_active").default(true), // Phase 1: Add missing isActive column
  createdAt: timestamp("created_at").defaultNow(),
});

// Photo Stories table (for drafts and saved stories)
export const photoStories = pgTable("photo_stories", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  description: text("description"),
  template: varchar("template").notNull(), // 'modern', 'vintage', 'journal', 'magazine', 'quote_book'
  coverImageUrl: varchar("cover_image_url"),
  tags: text("tags").array(),
  status: varchar("status").default("draft"), // 'draft', 'published'
  chapters: jsonb("chapters").default([]), // Array of chapter objects
  photos: jsonb("photos").default([]), // Array of photo objects
  settings: jsonb("settings").default({}), // Story-specific settings
  storyData: jsonb("story_data").default({}), // Complete story content with chapters and photos
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Published Photo Stories table
export const publishedPhotoStories = pgTable("published_photo_stories", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  description: text("description"),
  slug: varchar("slug").notNull().unique(), // URL-friendly identifier
  coverImageUrl: varchar("cover_image_url"),
  template: varchar("template").notNull(), // 'modern', 'vintage', 'journal', 'magazine', 'quote_book'
  theme: varchar("theme").default("gallery"), // 'gallery', 'magazine', 'minimal'
  isPublic: boolean("is_public").default(true),
  viewCount: integer("view_count").default(0),
  shareCount: integer("share_count").default(0),
  tags: text("tags").array(),
  storyData: jsonb("story_data").notNull(), // Complete story content with chapters
  publishSettings: jsonb("publish_settings").default({}), // Privacy, sharing options
  publishedAt: timestamp("published_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Published Story Views table for analytics
export const publishedStoryViews = pgTable("published_story_views", {
  id: serial("id").primaryKey(),
  storyId: integer("story_id").notNull().references(() => publishedPhotoStories.id),
  viewerUserId: varchar("viewer_user_id").references(() => users.id), // null for anonymous
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  referrer: varchar("referrer"),
  country: varchar("country"),
  deviceType: varchar("device_type"), // 'desktop', 'tablet', 'mobile'
  viewDuration: integer("view_duration"), // seconds spent viewing
  pagesViewed: integer("pages_viewed").default(1),
  viewedAt: timestamp("viewed_at").defaultNow(),
});

// Reading Preferences table
export const readingPreferences = pgTable("reading_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  fontSize: integer("font_size").default(16),
  fontFamily: varchar("font_family").default("Georgia"),
  lineHeight: decimal("line_height", { precision: 3, scale: 1 }).default("1.6"),
  pageWidth: integer("page_width").default(800),
  theme: varchar("theme").default("light"), // 'light', 'dark', 'sepia'
  backgroundColor: varchar("background_color").default("#ffffff"),
  textColor: varchar("text_color").default("#000000"),
  autoBookmark: boolean("auto_bookmark").default(true),
  syncAcrossDevices: boolean("sync_across_devices").default(true),
  enableAnnotations: boolean("enable_annotations").default(true),
  defaultHighlightColor: varchar("default_highlight_color").default("#ffeb3b"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.userId),
]);

export const collaborationContributions = pgTable("collaboration_contributions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").notNull().references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  contributionType: varchar("contribution_type").notNull(),
  wordCount: integer("word_count").default(0),
  timeSpentMinutes: integer("time_spent_minutes").default(0),
  qualityScore: decimal("quality_score", { precision: 3, scale: 2 }).default("0.00"),
  collaborationScore: decimal("collaboration_score", { precision: 3, scale: 2 }).default("0.00"),
  pointsEarned: integer("points_earned").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const collaborationMilestones = pgTable("collaboration_milestones", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  milestoneType: varchar("milestone_type").notNull(),
  currentValue: integer("current_value").default(0),
  targetValue: integer("target_value").notNull(),
  rewardPoints: integer("reward_points").default(0),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const collaborationLeaderboards = pgTable("collaboration_leaderboards", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  leaderboardType: varchar("leaderboard_type").notNull(),
  rank: integer("rank").notNull(),
  score: integer("score").default(0),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const collaborationRewards = pgTable("collaboration_rewards", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  rewardType: varchar("reward_type").notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  pointsAwarded: integer("points_awarded").default(0),
  badgeUrl: varchar("badge_url"),
  isSpecial: boolean("is_special").default(false),
  awardedAt: timestamp("awarded_at").defaultNow(),
  isViewed: boolean("is_viewed").default(false),
});

// Writing Sessions table for tracking writing sessions and time
export const writingSessions = pgTable("writing_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  projectName: varchar("project_name").notNull(),
  sessionType: varchar("session_type").notNull(), // 'draft', 'edit', 'research', 'outline', 'review'
  targetWordCount: integer("target_word_count").default(0),
  actualWordCount: integer("actual_word_count").default(0),
  durationMinutes: integer("duration_minutes").default(0),
  status: varchar("status").default("active"), // 'active', 'completed', 'cancelled'
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_writing_sessions_user").on(table.userId),
  index("idx_writing_sessions_status").on(table.status),
  index("idx_writing_sessions_date").on(table.createdAt),
]);

// Daily snapshots of total word count per user/book — powers trend charts &
// the analytics service's "words written today" metric. Captured automatically
// on chapter save when the day's snapshot doesn't yet exist.
export const wordCountSnapshots = pgTable("word_count_snapshots", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  snapshotDate: timestamp("snapshot_date").notNull().defaultNow(),
  totalWords: integer("total_words").notNull().default(0),
  wordsAddedToday: integer("words_added_today").notNull().default(0),
  chapterCount: integer("chapter_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_word_count_snapshots_user_date").on(table.userId, table.snapshotDate),
  index("idx_word_count_snapshots_book").on(table.bookId),
]);



// User Notification Settings table for Phase 6
export const userNotificationSettings = pgTable("user_notification_settings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  enableRealTime: boolean("enable_real_time").default(true),
  enableDailySummary: boolean("enable_daily_summary").default(true),
  enableWeeklyHighlights: boolean("enable_weekly_highlights").default(true),
  enableMonthlyReports: boolean("enable_monthly_reports").default(true),
  enableAchievements: boolean("enable_achievements").default(true),
  enableMilestones: boolean("enable_milestones").default(true),
  quietHoursStart: varchar("quiet_hours_start"),
  quietHoursEnd: varchar("quiet_hours_end"),
  preferredTime: varchar("preferred_time").default("09:00"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Type definitions for Phase 6 notification system  
export type UserNotificationSettings = typeof userNotificationSettings.$inferSelect;
export type InsertUserNotificationSettings = typeof userNotificationSettings.$inferInsert;



// Subscription Events table for audit trail
export const subscriptionEvents = pgTable("subscription_events", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  subscriptionId: integer("subscription_id").references(() => userSubscriptions.id),
  eventType: varchar("event_type").notNull(), // 'created', 'updated', 'canceled', 'payment_succeeded', 'payment_failed', 'trial_ended'
  stripeEventId: varchar("stripe_event_id").unique(),
  eventData: jsonb("event_data"), // Raw Stripe event data
  processedAt: timestamp("processed_at"),
  isProcessed: boolean("is_processed").default(false),
  errorMessage: text("error_message"),
  retryCount: integer("retry_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_subscription_events_user").on(table.userId),
  index("idx_subscription_events_type").on(table.eventType),
  index("idx_subscription_events_processed").on(table.isProcessed),
]);

// Payment History table for revenue tracking
export const paymentHistory = pgTable("payment_history", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  subscriptionId: integer("subscription_id").references(() => userSubscriptions.id),
  stripePaymentIntentId: varchar("stripe_payment_intent_id").unique(),
  stripeInvoiceId: varchar("stripe_invoice_id"),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("usd"),
  status: varchar("status").notNull(), // 'succeeded', 'failed', 'pending', 'canceled', 'refunded'
  paymentMethod: varchar("payment_method"), // 'card', 'bank_transfer', etc.
  failureReason: text("failure_reason"),
  refundAmount: decimal("refund_amount", { precision: 10, scale: 2 }),
  refundedAt: timestamp("refunded_at"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_payment_history_user").on(table.userId),
  index("idx_payment_history_status").on(table.status),
  index("idx_payment_history_date").on(table.createdAt),
]);

// Stripe webhook event log — captures all incoming Stripe events for audit & revenue analytics
export const stripeEvents = pgTable("stripe_events", {
  id: serial("id").primaryKey(),
  stripeEventId: varchar("stripe_event_id").unique().notNull(),
  eventType: varchar("event_type").notNull(),
  customerId: varchar("customer_id"),
  userId: varchar("user_id").references(() => users.id),
  subscriptionId: varchar("subscription_id"),
  amountCents: integer("amount_cents"),
  currency: varchar("currency", { length: 8 }),
  status: varchar("status"),
  payload: jsonb("payload").notNull(),
  occurredAt: timestamp("occurred_at").notNull(),
  receivedAt: timestamp("received_at").defaultNow(),
}, (table) => [
  index("idx_stripe_events_type").on(table.eventType),
  index("idx_stripe_events_user").on(table.userId),
  index("idx_stripe_events_occurred").on(table.occurredAt),
]);

export type StripeEvent = typeof stripeEvents.$inferSelect;
export type InsertStripeEvent = typeof stripeEvents.$inferInsert;

// Persistent generation jobs (AI content generation, book generation, format export, photo PDF, etc.)
export const generationJobs = pgTable("generation_jobs", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  type: varchar("type").notNull(), // 'ai_content' | 'ai_book' | 'ai_chapter' | 'ai_outline' | 'ai_summary' | 'format_export' | 'photo_pdf' | ...
  status: varchar("status").notNull().default("queued"), // 'queued' | 'running' | 'done' | 'failed'
  step: varchar("step"),
  progress: integer("progress").default(0),
  payload: jsonb("payload"),
  result: jsonb("result"),
  resultUrl: varchar("result_url"),
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_generation_jobs_user").on(table.userId),
  index("idx_generation_jobs_book").on(table.bookId),
  index("idx_generation_jobs_status").on(table.status),
  index("idx_generation_jobs_type").on(table.type),
]);

export type GenerationJob = typeof generationJobs.$inferSelect;
export type InsertGenerationJob = typeof generationJobs.$inferInsert;

// Distribution partner credentials — once a row exists for a partner the
// matching channel surfaces as `enabled` in self-publishing distribution.
// Secrets are stored as opaque JSON so the schema does not need to know about
// each provider's auth shape (KDP API key, OAuth token, D2D login, etc.).
export const distributionPartnerCredentials = pgTable("distribution_partner_credentials", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  partner: varchar("partner").notNull(), // 'amazon_kdp' | 'draft2digital' | future partners
  status: varchar("status").notNull().default("active"), // 'active' | 'needs_reconnect' | 'revoked'
  credentials: jsonb("credentials").notNull(), // opaque per-partner credential blob
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_dpc_user").on(table.userId),
  index("idx_dpc_partner").on(table.partner),
]);

export type DistributionPartnerCredential = typeof distributionPartnerCredentials.$inferSelect;
export type InsertDistributionPartnerCredential = typeof distributionPartnerCredentials.$inferInsert;

// Per-book publish attempts to a distribution partner. Logs every call so
// authors can see what was sent and what came back, even if the call failed.
export const bookDistributions = pgTable("book_distributions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").notNull().references(() => books.id),
  partner: varchar("partner").notNull(), // 'amazon_kdp' | 'draft2digital'
  status: varchar("status").notNull().default("pending"), // 'pending' | 'succeeded' | 'failed' | 'manual_export'
  externalId: varchar("external_id"), // partner-side identifier when available
  externalUrl: varchar("external_url"), // partner-side listing URL when available
  errorMessage: text("error_message"),
  requestPayload: jsonb("request_payload").default({}),
  responsePayload: jsonb("response_payload").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_bd_user").on(table.userId),
  index("idx_bd_book").on(table.bookId),
  index("idx_bd_partner").on(table.partner),
]);

export type BookDistribution = typeof bookDistributions.$inferSelect;
export type InsertBookDistribution = typeof bookDistributions.$inferInsert;

// Per-book submissions to external distribution partners (Amazon KDP,
// Draft2Digital, etc.). Each row records one upload attempt and the
// partner's response so the UI can show listing status / errors.
export const bookDistributionSubmissions = pgTable("book_distribution_submissions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").notNull().references(() => books.id),
  partner: varchar("partner").notNull(), // 'amazon_kdp' | 'draft2digital'
  status: varchar("status").notNull(), // 'uploading' | 'awaiting_asin' | 'submitted' | 'failed' | 'manual_review' | 'pending'
  externalId: varchar("external_id"), // partner-side listing/job id when known
  listingUrl: varchar("listing_url"), // direct link to partner listing when known
  message: text("message"), // success message or error string surfaced to UI
  response: jsonb("response").default({}), // raw partner response body for debugging
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_bds_user").on(table.userId),
  index("idx_bds_book").on(table.bookId),
  index("idx_bds_partner").on(table.partner),
]);

export type BookDistributionSubmission = typeof bookDistributionSubmissions.$inferSelect;
export type InsertBookDistributionSubmission = typeof bookDistributionSubmissions.$inferInsert;

// Subscription Analytics table for business intelligence
export const subscriptionAnalytics = pgTable("subscription_analytics", {
  id: serial("id").primaryKey(),
  date: timestamp("date").notNull(),
  planId: integer("plan_id").references(() => subscriptionPlans.id),
  newSubscriptions: integer("new_subscriptions").default(0),
  canceledSubscriptions: integer("canceled_subscriptions").default(0),
  activeSubscriptions: integer("active_subscriptions").default(0),
  totalRevenue: decimal("total_revenue", { precision: 10, scale: 2 }).default("0"),
  monthlyRecurringRevenue: decimal("monthly_recurring_revenue", { precision: 10, scale: 2 }).default("0"),
  churnRate: decimal("churn_rate", { precision: 5, scale: 4 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_subscription_analytics_date").on(table.date),
  index("idx_subscription_analytics_plan").on(table.planId),
  unique().on(table.date, table.planId),
]);

// Subscription system type definitions
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = typeof subscriptionPlans.$inferInsert;

export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = typeof userSubscriptions.$inferInsert;

export type UsageTracking = typeof usageTracking.$inferSelect;
export type InsertUsageTracking = typeof usageTracking.$inferInsert;

// Resource type union for consistent usage tracking
export type ResourceType = 'aiQueries' | 'booksPublished' | 'storageUsed' | 'readerEngagements';

export type SubscriptionEvent = typeof subscriptionEvents.$inferSelect;
export type InsertSubscriptionEvent = typeof subscriptionEvents.$inferInsert;

export type PaymentHistory = typeof paymentHistory.$inferSelect;
export type InsertPaymentHistory = typeof paymentHistory.$inferInsert;

export type SubscriptionAnalytics = typeof subscriptionAnalytics.$inferSelect;
export type InsertSubscriptionAnalytics = typeof subscriptionAnalytics.$inferInsert;

// Type definitions for chapter invitations
export type ChapterInvitation = typeof chapterInvitations.$inferSelect;
export type InsertChapterInvitation = typeof chapterInvitations.$inferInsert;

export type BookCollaborationSettings = typeof bookCollaborationSettings.$inferSelect;
export type InsertBookCollaborationSettings = typeof bookCollaborationSettings.$inferInsert;

export type ChapterCollaborationHistory = typeof chapterCollaborationHistory.$inferSelect;

// Type definitions for collaborative rewards
export type CollaborativeAchievement = typeof collaborativeAchievements.$inferSelect;
export type InsertCollaborativeAchievement = typeof collaborativeAchievements.$inferInsert;
export type CollaborationContribution = typeof collaborationContributions.$inferSelect;
export type InsertCollaborationContribution = typeof collaborationContributions.$inferInsert;
export type CollaborationMilestone = typeof collaborationMilestones.$inferSelect;
export type InsertCollaborationMilestone = typeof collaborationMilestones.$inferInsert;
export type CollaborationReward = typeof collaborationRewards.$inferSelect;
export type InsertCollaborationReward = typeof collaborationRewards.$inferInsert;

// Writing Sessions types
export type WritingSession = typeof writingSessions.$inferSelect;
export type InsertWritingSession = typeof writingSessions.$inferInsert;

// Advanced Data Export System Tables
export const exportTemplates = pgTable("export_templates", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  templateType: varchar("template_type").notNull(), // 'dashboard', 'analytics', 'custom'
  dataSource: varchar("data_source").notNull(), // 'platform_analytics', 'user_analytics', 'revenue', etc.
  configuration: jsonb("configuration").notNull(), // Chart types, filters, time ranges, etc.
  outputFormats: jsonb("output_formats").notNull(), // ['pdf', 'excel', 'csv']
  createdBy: varchar("created_by").references(() => users.id),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const scheduledReports = pgTable("scheduled_reports", {
  id: serial("id").primaryKey(),
  templateId: integer("template_id").references(() => exportTemplates.id),
  userId: varchar("user_id").references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  frequency: varchar("frequency").notNull(), // 'daily', 'weekly', 'monthly', 'quarterly'
  dayOfWeek: integer("day_of_week"), // 1-7 for weekly reports
  dayOfMonth: integer("day_of_month"), // 1-31 for monthly reports
  timeOfDay: varchar("time_of_day").notNull(), // '09:00', '14:30', etc.
  emailRecipients: jsonb("email_recipients").notNull(), // Array of email addresses
  isActive: boolean("is_active").default(true),
  lastRun: timestamp("last_run"),
  nextRun: timestamp("next_run"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const exportJobs = pgTable("export_jobs", {
  id: serial("id").primaryKey(),
  templateId: integer("template_id").references(() => exportTemplates.id),
  scheduledReportId: integer("scheduled_report_id").references(() => scheduledReports.id),
  userId: varchar("user_id").references(() => users.id),
  jobType: varchar("job_type").notNull(), // 'manual', 'scheduled'
  status: varchar("status").notNull().default("pending"), // 'pending', 'processing', 'completed', 'failed'
  format: varchar("format").notNull(), // 'pdf', 'excel', 'csv'
  parameters: jsonb("parameters"), // Time range, filters, etc.
  filePath: varchar("file_path"), // Path to generated file
  fileSize: integer("file_size"), // File size in bytes
  errorMessage: text("error_message"),
  processingStarted: timestamp("processing_started"),
  processingCompleted: timestamp("processing_completed"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customReports = pgTable("custom_reports", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  reportConfig: jsonb("report_config").notNull(), // Drag-and-drop configuration
  isShared: boolean("is_shared").default(false),
  sharedWith: jsonb("shared_with"), // Array of user IDs or organization IDs
  accessLevel: varchar("access_level").default("private"), // 'private', 'organization', 'public'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Export System Types
export type ExportTemplate = typeof exportTemplates.$inferSelect;
export type InsertExportTemplate = typeof exportTemplates.$inferInsert;
export type ScheduledReport = typeof scheduledReports.$inferSelect;
export type InsertScheduledReport = typeof scheduledReports.$inferInsert;
export type ExportJob = typeof exportJobs.$inferSelect;
export type InsertExportJob = typeof exportJobs.$inferInsert;
export type CustomReport = typeof customReports.$inferSelect;
export type InsertCustomReport = typeof customReports.$inferInsert;

// Predictive Analytics Module Tables
export const predictiveModels = pgTable("predictive_models", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  modelType: varchar("model_type").notNull(), // 'sales_forecasting', 'reader_behavior', 'content_performance', 'market_trends'
  algorithm: varchar("algorithm").notNull(), // 'linear_regression', 'neural_network', 'random_forest', 'time_series'
  version: varchar("version").notNull().default("1.0"),
  configuration: jsonb("configuration").notNull(), // Model parameters and settings
  trainingData: jsonb("training_data"), // Historical data used for training
  accuracy: decimal("accuracy", { precision: 5, scale: 4 }), // Model accuracy score (0-1)
  isActive: boolean("is_active").default(true),
  lastTrained: timestamp("last_trained"),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const predictions = pgTable("predictions", {
  id: serial("id").primaryKey(),
  modelId: integer("model_id").references(() => predictiveModels.id),
  userId: varchar("user_id").references(() => users.id), // For user-specific predictions
  predictionType: varchar("prediction_type").notNull(), // 'revenue', 'engagement', 'retention', 'content_success', 'market_opportunity'
  targetPeriod: varchar("target_period").notNull(), // '1_week', '1_month', '3_months', '6_months', '1_year'
  inputData: jsonb("input_data").notNull(), // Data used to generate prediction
  predictedValue: decimal("predicted_value", { precision: 15, scale: 2 }),
  confidenceScore: decimal("confidence_score", { precision: 5, scale: 4 }), // 0-1 confidence level
  actualValue: decimal("actual_value", { precision: 15, scale: 2 }), // For validation
  variance: decimal("variance", { precision: 15, scale: 2 }), // Difference between predicted and actual
  metadata: jsonb("metadata"), // Additional prediction details
  isValidated: boolean("is_validated").default(false),
  validatedAt: timestamp("validated_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_predictions_model").on(table.modelId),
  index("idx_predictions_user").on(table.userId),
  index("idx_predictions_type").on(table.predictionType),
  index("idx_predictions_date").on(table.createdAt),
]);

export const readerBehaviorPatterns = pgTable("reader_behavior_patterns", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  behaviorType: varchar("behavior_type").notNull(), // 'reading_frequency', 'genre_preference', 'engagement_level', 'retention_risk'
  pattern: jsonb("pattern").notNull(), // Detailed behavior pattern data
  strength: decimal("strength", { precision: 5, scale: 4 }), // Pattern strength (0-1)
  frequency: integer("frequency").default(0), // How often this pattern occurs
  lastObserved: timestamp("last_observed"),
  predictiveValue: decimal("predictive_value", { precision: 5, scale: 4 }), // How useful for predictions
  associatedMetrics: jsonb("associated_metrics"), // Related engagement metrics
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_reader_patterns_user").on(table.userId),
  index("idx_reader_patterns_type").on(table.behaviorType),
  index("idx_reader_patterns_strength").on(table.strength),
]);

export const contentPerformanceScores = pgTable("content_performance_scores", {
  id: serial("id").primaryKey(),
  contentId: integer("content_id").notNull(), // References books, chapters, etc.
  contentType: varchar("content_type").notNull(), // 'book', 'chapter', 'quote_book', 'photo_story'
  performanceScore: decimal("performance_score", { precision: 5, scale: 2 }), // 0-100 score
  engagementMetrics: jsonb("engagement_metrics").notNull(), // Views, likes, shares, etc.
  readerFeedback: jsonb("reader_feedback"), // Comments, ratings, reviews
  predictedSuccess: decimal("predicted_success", { precision: 5, scale: 4 }), // 0-1 success probability
  recommendationStrength: decimal("recommendation_strength", { precision: 5, scale: 4 }), // How strongly to recommend
  trendsAnalysis: jsonb("trends_analysis"), // Trending patterns and insights
  competitivePosition: jsonb("competitive_position"), // How it compares to similar content
  improvementSuggestions: jsonb("improvement_suggestions"), // AI-generated recommendations
  lastAnalyzed: timestamp("last_analyzed").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_content_performance_content").on(table.contentId, table.contentType),
  index("idx_content_performance_score").on(table.performanceScore),
  index("idx_content_performance_date").on(table.lastAnalyzed),
]);

export const marketTrendAnalysis = pgTable("market_trend_analysis", {
  id: serial("id").primaryKey(),
  trendCategory: varchar("trend_category").notNull(), // 'genre', 'format', 'engagement', 'monetization', 'technology'
  trendName: varchar("trend_name").notNull(),
  description: text("description"),
  currentStrength: decimal("current_strength", { precision: 5, scale: 4 }), // 0-1 trend strength
  growthRate: decimal("growth_rate", { precision: 8, scale: 4 }), // Percentage growth rate
  projectedImpact: varchar("projected_impact").notNull(), // 'low', 'medium', 'high', 'critical'
  timeHorizon: varchar("time_horizon").notNull(), // 'short_term', 'medium_term', 'long_term'
  opportunityScore: decimal("opportunity_score", { precision: 5, scale: 2 }), // 0-100 opportunity rating
  competitiveAdvantage: jsonb("competitive_advantage"), // How BookBridge can leverage this trend
  actionableInsights: jsonb("actionable_insights"), // Specific recommendations
  dataSource: varchar("data_source").notNull(), // 'internal', 'market_research', 'ai_analysis'
  confidence: decimal("confidence", { precision: 5, scale: 4 }), // Analysis confidence level
  relatedTrends: jsonb("related_trends"), // Array of related trend IDs
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_market_trends_category").on(table.trendCategory),
  index("idx_market_trends_strength").on(table.currentStrength),
  index("idx_market_trends_opportunity").on(table.opportunityScore),
]);

export const predictionValidations = pgTable("prediction_validations", {
  id: serial("id").primaryKey(),
  predictionId: integer("prediction_id").references(() => predictions.id),
  validationType: varchar("validation_type").notNull(), // 'accuracy_check', 'outcome_verification', 'model_evaluation'
  validationMethod: varchar("validation_method").notNull(), // 'actual_comparison', 'statistical_test', 'business_impact'
  accuracyScore: decimal("accuracy_score", { precision: 5, scale: 4 }), // How accurate the prediction was
  businessImpact: varchar("business_impact"), // 'positive', 'negative', 'neutral'
  improvementSuggestions: jsonb("improvement_suggestions"), // How to improve future predictions
  validatorNotes: text("validator_notes"),
  validatedBy: varchar("validated_by").references(() => users.id),
  validatedAt: timestamp("validated_at").defaultNow(),
});

// Predictive Analytics Types
export type PredictiveModel = typeof predictiveModels.$inferSelect;
export type InsertPredictiveModel = typeof predictiveModels.$inferInsert;
export type Prediction = typeof predictions.$inferSelect;
export type InsertPrediction = typeof predictions.$inferInsert;
export type ReaderBehaviorPattern = typeof readerBehaviorPatterns.$inferSelect;
export type InsertReaderBehaviorPattern = typeof readerBehaviorPatterns.$inferInsert;
export type ContentPerformanceScore = typeof contentPerformanceScores.$inferSelect;
export type InsertContentPerformanceScore = typeof contentPerformanceScores.$inferInsert;
export type MarketTrendAnalysis = typeof marketTrendAnalysis.$inferSelect;
export type InsertMarketTrendAnalysis = typeof marketTrendAnalysis.$inferInsert;
export type PredictionValidation = typeof predictionValidations.$inferSelect;
export type InsertPredictionValidation = typeof predictionValidations.$inferInsert;

// Create insert schemas
export const insertChapterInvitationSchema = createInsertSchema(chapterInvitations, {
  id: z.number().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  invitationToken: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  invitationToken: true,
});

export const insertBookCollaborationSettingsSchema = createInsertSchema(bookCollaborationSettings, {
  id: z.number().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Writing Sessions insert schema
export const insertWritingSessionSchema = createInsertSchema(writingSessions, {
  id: z.number().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Predictive Analytics insert schemas
export const insertPredictiveModelSchema = createInsertSchema(predictiveModels).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPredictionSchema = createInsertSchema(predictions).omit({
  id: true,
  createdAt: true,
});

export const insertReaderBehaviorPatternSchema = createInsertSchema(readerBehaviorPatterns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContentPerformanceScoreSchema = createInsertSchema(contentPerformanceScores).omit({
  id: true,
  createdAt: true,
});

export const insertMarketTrendAnalysisSchema = createInsertSchema(marketTrendAnalysis).omit({
  id: true,
  createdAt: true,
  lastUpdated: true,
});

export const insertPredictionValidationSchema = createInsertSchema(predictionValidations).omit({
  id: true,
  validatedAt: true,
});

// Define relations
export const usersRelations = relations(users, ({ one, many }) => ({
  primaryOrganization: one(organizations, {
    fields: [users.primaryOrganizationId],
    references: [organizations.id],
  }),
  organizationMemberships: many(organizationMemberships),
  ownedBooks: many(bookOwnerships),
  authoredBooks: many(books),
  sentMessages: many(messages, { relationName: "sentMessages" }),
  receivedMessages: many(messages, { relationName: "receivedMessages" }),
  forumPosts: many(forumPosts),
  forumReplies: many(forumReplies),
  readingProgress: many(readingProgress),
  liveSessions: many(liveSessions),
  notifications: many(notifications),
  subscription: one(userSubscriptions),
  usageTracking: many(usageTracking),
  selfPublishingAnalytics: many(selfPublishingAnalytics),
  authoredARCs: many(advanceReaderCopies, { relationName: "authoredARCs" }),
  reviewerARCs: many(advanceReaderCopies, { relationName: "reviewerARCs" }),
  hostedQASessions: many(qaSessions),
  qaParticipations: many(qaParticipants),
  qaMessages: many(qaMessages),
  qaQuestions: many(qaQuestions),
  aiUsageLogs: many(aiUsageLogs),
  readerQuestions: many(readerQuestions),
  collaborationSessions: many(collaborationSessions),
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  members: many(organizationMemberships),
  books: many(books),
  chapters: many(chapters),
  messages: many(messages),
  forumPosts: many(forumPosts),
  forumReplies: many(forumReplies),
  readingProgress: many(readingProgress),
  liveSessions: many(liveSessions),
  notifications: many(notifications),
  primaryUsers: many(users),
  apiKeys: many(organizationApiKeys),
}));

export const organizationMembershipsRelations = relations(organizationMemberships, ({ one }) => ({
  organization: one(organizations, {
    fields: [organizationMemberships.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [organizationMemberships.userId],
    references: [users.id],
  }),
  inviter: one(users, {
    fields: [organizationMemberships.invitedBy],
    references: [users.id],
  }),
}));

export const organizationApiKeysRelations = relations(organizationApiKeys, ({ one }) => ({
  organization: one(organizations, {
    fields: [organizationApiKeys.organizationId],
    references: [organizations.id],
  }),
  createdByUser: one(users, {
    fields: [organizationApiKeys.createdBy],
    references: [users.id],
    relationName: "apiKeysCreated",
  }),
  revokedByUser: one(users, {
    fields: [organizationApiKeys.revokedBy],
    references: [users.id],
    relationName: "apiKeysRevoked",
  }),
}));

export const booksRelations = relations(books, ({ one, many }) => ({
  author: one(users, {
    fields: [books.authorUserId],
    references: [users.id],
  }),
  ownerships: many(bookOwnerships),
  messages: many(messages),
  forumPosts: many(forumPosts),
  readingProgress: many(readingProgress),
  liveSessions: many(liveSessions),
  chapters: many(chapters),
}));

export const bookOwnershipsRelations = relations(bookOwnerships, ({ one }) => ({
  user: one(users, {
    fields: [bookOwnerships.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [bookOwnerships.bookId],
    references: [books.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
  fromUser: one(users, {
    fields: [messages.fromUserId],
    references: [users.id],
    relationName: "sentMessages",
  }),
  toUser: one(users, {
    fields: [messages.toUserId],
    references: [users.id],
    relationName: "receivedMessages",
  }),
  book: one(books, {
    fields: [messages.bookId],
    references: [books.id],
  }),
  parentMessage: one(messages, {
    fields: [messages.parentMessageId],
    references: [messages.id],
  }),
  replies: many(messages),
}));



export const readingProgressRelations = relations(readingProgress, ({ one }) => ({
  user: one(users, {
    fields: [readingProgress.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [readingProgress.bookId],
    references: [books.id],
  }),
}));

export const liveSessionsRelations = relations(liveSessions, ({ one }) => ({
  author: one(users, {
    fields: [liveSessions.authorId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [liveSessions.bookId],
    references: [books.id],
  }),
}));

export const chaptersRelations = relations(chapters, ({ one, many }) => ({
  book: one(books, {
    fields: [chapters.bookId],
    references: [books.id],
  }),
  organization: one(organizations, {
    fields: [chapters.organizationId],
    references: [organizations.id],
  }),
  assignedAuthor: one(users, {
    fields: [chapters.assignedAuthorId],
    references: [users.id],
  }),
  currentEditor: one(users, {
    fields: [chapters.currentEditorId],
    references: [users.id],
  }),
  lastEditor: one(users, {
    fields: [chapters.lastEditedBy],
    references: [users.id],
  }),
  lockedByUser: one(users, {
    fields: [chapters.lockedBy],
    references: [users.id],
  }),
  collaborationHistory: many(chapterCollaborationHistory),
}));

export const chapterCollaborationHistoryRelations = relations(chapterCollaborationHistory, ({ one }) => ({
  chapter: one(chapters, {
    fields: [chapterCollaborationHistory.chapterId],
    references: [chapters.id],
  }),
  user: one(users, {
    fields: [chapterCollaborationHistory.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [notifications.organizationId],
    references: [organizations.id],
  }),
}));

// New table relations
export const userSubscriptionsRelations = relations(userSubscriptions, ({ one, many }) => ({
  user: one(users, {
    fields: [userSubscriptions.userId],
    references: [users.id],
  }),
  plan: one(subscriptionPlans, {
    fields: [userSubscriptions.planId],
    references: [subscriptionPlans.id],
  }),
  usageTracking: many(usageTracking),
  aiUsageLogs: many(aiUsageLogs),
}));

export const subscriptionPlansRelations = relations(subscriptionPlans, ({ many }) => ({
  userSubscriptions: many(userSubscriptions),
}));

export const usageTrackingRelations = relations(usageTracking, ({ one }) => ({
  user: one(users, {
    fields: [usageTracking.userId],
    references: [users.id],
  }),
  subscription: one(userSubscriptions, {
    fields: [usageTracking.subscriptionId],
    references: [userSubscriptions.id],
  }),
}));

export const selfPublishingAnalyticsRelations = relations(selfPublishingAnalytics, ({ one }) => ({
  user: one(users, {
    fields: [selfPublishingAnalytics.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [selfPublishingAnalytics.bookId],
    references: [books.id],
  }),
}));

// Q&A System Relations
export const qaSessionsRelations = relations(qaSessions, ({ one, many }) => ({
  author: one(users, {
    fields: [qaSessions.authorId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [qaSessions.bookId],
    references: [books.id],
  }),
  chapter: one(chapters, {
    fields: [qaSessions.chapterId],
    references: [chapters.id],
  }),
  participants: many(qaParticipants),
  messages: many(qaMessages),
  questions: many(qaQuestions),
  recordings: many(qaRecordings),
}));

export const qaParticipantsRelations = relations(qaParticipants, ({ one }) => ({
  session: one(qaSessions, {
    fields: [qaParticipants.sessionId],
    references: [qaSessions.id],
  }),
  user: one(users, {
    fields: [qaParticipants.userId],
    references: [users.id],
  }),
}));

export const qaMessagesRelations = relations(qaMessages, ({ one }) => ({
  session: one(qaSessions, {
    fields: [qaMessages.sessionId],
    references: [qaSessions.id],
  }),
  user: one(users, {
    fields: [qaMessages.userId],
    references: [users.id],
  }),
  moderatedByUser: one(users, {
    fields: [qaMessages.moderatedBy],
    references: [users.id],
  }),
}));

export const qaQuestionsRelations = relations(qaQuestions, ({ one }) => ({
  session: one(qaSessions, {
    fields: [qaQuestions.sessionId],
    references: [qaSessions.id],
  }),
  user: one(users, {
    fields: [qaQuestions.userId],
    references: [users.id],
  }),
}));

export const qaRecordingsRelations = relations(qaRecordings, ({ one }) => ({
  session: one(qaSessions, {
    fields: [qaRecordings.sessionId],
    references: [qaSessions.id],
  }),
}));

export const advanceReaderCopiesRelations = relations(advanceReaderCopies, ({ one }) => ({
  book: one(books, {
    fields: [advanceReaderCopies.bookId],
    references: [books.id],
  }),
  author: one(users, {
    fields: [advanceReaderCopies.authorId],
    references: [users.id],
    relationName: "authoredARCs",
  }),
  reviewer: one(users, {
    fields: [advanceReaderCopies.reviewerId],
    references: [users.id],
    relationName: "reviewerARCs",
  }),
}));

export const aiUsageLogsRelations = relations(aiUsageLogs, ({ one }) => ({
  user: one(users, {
    fields: [aiUsageLogs.userId],
    references: [users.id],
  }),
  subscription: one(userSubscriptions, {
    fields: [aiUsageLogs.subscriptionId],
    references: [userSubscriptions.id],
  }),
  book: one(books, {
    fields: [aiUsageLogs.bookId],
    references: [books.id],
  }),
}));

export const aiConversationsRelations = relations(aiConversations, ({ one, many }) => ({
  user: one(users, {
    fields: [aiConversations.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [aiConversations.bookId],
    references: [books.id],
  }),
  messages: many(aiMessages),
}));

export const aiMessagesRelations = relations(aiMessages, ({ one }) => ({
  conversation: one(aiConversations, {
    fields: [aiMessages.conversationId],
    references: [aiConversations.id],
  }),
}));

export const readerQuestionsRelations = relations(readerQuestions, ({ one }) => ({
  user: one(users, {
    fields: [readerQuestions.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [readerQuestions.bookId],
    references: [books.id],
  }),
  chapter: one(chapters, {
    fields: [readerQuestions.chapterId],
    references: [chapters.id],
  }),
  answeredByUser: one(users, {
    fields: [readerQuestions.answeredBy],
    references: [users.id],
  }),
}));

export const emojiReactionsRelations = relations(emojiReactions, ({ one }) => ({
  user: one(users, {
    fields: [emojiReactions.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [emojiReactions.bookId],
    references: [books.id],
  }),
  chapter: one(chapters, {
    fields: [emojiReactions.chapterId],
    references: [chapters.id],
  }),
  organization: one(organizations, {
    fields: [emojiReactions.organizationId],
    references: [organizations.id],
  }),
}));

export const collaborationSessionsRelations = relations(collaborationSessions, ({ one }) => ({
  author: one(users, {
    fields: [collaborationSessions.authorId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [collaborationSessions.bookId],
    references: [books.id],
  }),
  chapter: one(chapters, {
    fields: [collaborationSessions.chapterId],
    references: [chapters.id],
  }),
}));

export const selfPublishingPlansRelations = relations(selfPublishingPlans, ({ many }) => ({
  subscriptions: many(selfPublishingSubscriptions),
}));

export const selfPublishingSubscriptionsRelations = relations(selfPublishingSubscriptions, ({ one }) => ({
  user: one(users, {
    fields: [selfPublishingSubscriptions.userId],
    references: [users.id],
  }),
  plan: one(selfPublishingPlans, {
    fields: [selfPublishingSubscriptions.planId],
    references: [selfPublishingPlans.id],
  }),
}));

export const aiGeneratedMetadataRelations = relations(aiGeneratedMetadata, ({ one }) => ({
  book: one(books, {
    fields: [aiGeneratedMetadata.bookId],
    references: [books.id],
  }),
  user: one(users, {
    fields: [aiGeneratedMetadata.userId],
    references: [users.id],
  }),
}));

export const aiEditingSuggestionsRelations = relations(aiEditingSuggestions, ({ one }) => ({
  chapter: one(chapters, {
    fields: [aiEditingSuggestions.chapterId],
    references: [chapters.id],
  }),
  user: one(users, {
    fields: [aiEditingSuggestions.userId],
    references: [users.id],
  }),
}));

export const aiAssistantFavoritesRelations = relations(aiAssistantFavorites, ({ one }) => ({
  user: one(users, {
    fields: [aiAssistantFavorites.userId],
    references: [users.id],
  }),
}));

export const readingHeatmapsRelations = relations(readingHeatmaps, ({ one }) => ({
  book: one(books, {
    fields: [readingHeatmaps.bookId],
    references: [books.id],
  }),
  chapter: one(chapters, {
    fields: [readingHeatmaps.chapterId],
    references: [chapters.id],
  }),
  user: one(users, {
    fields: [readingHeatmaps.userId],
    references: [users.id],
  }),
}));

// Forum Relations
export const forumCategoriesRelations = relations(forumCategories, ({ many, one }) => ({
  posts: many(forumPosts),
  lastPost: one(forumPosts, {
    fields: [forumCategories.lastPostId],
    references: [forumPosts.id],
  }),
}));

export const forumPostsRelations = relations(forumPosts, ({ one, many }) => ({
  category: one(forumCategories, {
    fields: [forumPosts.categoryId],
    references: [forumCategories.id],
  }),
  author: one(users, {
    fields: [forumPosts.authorId],
    references: [users.id],
  }),
  replies: many(forumReplies),
  likes: many(forumLikes),
  subscriptions: many(forumSubscriptions),
  lastReply: one(forumReplies, {
    fields: [forumPosts.lastReplyId],
    references: [forumReplies.id],
  }),
}));

export const forumRepliesRelations = relations(forumReplies, ({ one, many }) => ({
  post: one(forumPosts, {
    fields: [forumReplies.postId],
    references: [forumPosts.id],
  }),
  author: one(users, {
    fields: [forumReplies.authorId],
    references: [users.id],
  }),
  parentReply: one(forumReplies, {
    fields: [forumReplies.parentReplyId],
    references: [forumReplies.id],
    relationName: "parentReply",
  }),
  childReplies: many(forumReplies, { relationName: "parentReply" }),
  likes: many(forumLikes),
}));

export const forumLikesRelations = relations(forumLikes, ({ one }) => ({
  user: one(users, {
    fields: [forumLikes.userId],
    references: [users.id],
  }),
  post: one(forumPosts, {
    fields: [forumLikes.postId],
    references: [forumPosts.id],
  }),
  reply: one(forumReplies, {
    fields: [forumLikes.replyId],
    references: [forumReplies.id],
  }),
}));

export const forumSubscriptionsRelations = relations(forumSubscriptions, ({ one }) => ({
  user: one(users, {
    fields: [forumSubscriptions.userId],
    references: [users.id],
  }),
  post: one(forumPosts, {
    fields: [forumSubscriptions.postId],
    references: [forumPosts.id],
  }),
}));

export const forumUserStatsRelations = relations(forumUserStats, ({ one }) => ({
  user: one(users, {
    fields: [forumUserStats.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertBookSchema = createInsertSchema(books).omit({
  id: true,
  createdAt: true,
});

export const insertBookOwnershipSchema = createInsertSchema(bookOwnerships).omit({
  id: true,
  verifiedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertForumCategorySchema = createInsertSchema(forumCategories).omit({
  id: true,
  postCount: true,
  lastPostId: true,
  lastPostAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertForumPostSchema = createInsertSchema(forumPosts).omit({
  id: true,
  slug: true,
  contentHtml: true,
  viewCount: true,
  replyCount: true,
  likeCount: true,
  lastReplyId: true,
  lastReplyAt: true,
  lastActivityAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertForumReplySchema = createInsertSchema(forumReplies).omit({
  id: true,
  contentHtml: true,
  likeCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertForumLikeSchema = createInsertSchema(forumLikes).omit({
  id: true,
  createdAt: true,
});

// Q&A System Type Definitions
export type QASession = typeof qaSessions.$inferSelect;
export type InsertQASession = typeof qaSessions.$inferInsert;
export type QAParticipant = typeof qaParticipants.$inferSelect;
export type InsertQAParticipant = typeof qaParticipants.$inferInsert;
export type QAMessage = typeof qaMessages.$inferSelect;
export type InsertQAMessage = typeof qaMessages.$inferInsert;
export type QAQuestion = typeof qaQuestions.$inferSelect;
export type InsertQAQuestion = typeof qaQuestions.$inferInsert;
export type QARecording = typeof qaRecordings.$inferSelect;
export type InsertQARecording = typeof qaRecordings.$inferInsert;

// Q&A System Insert Schemas
export const insertQASessionSchema = createInsertSchema(qaSessions).omit({
  id: true,
  participantCount: true,
  createdAt: true,
  updatedAt: true,
  roomId: true,
});

export const insertQAParticipantSchema = createInsertSchema(qaParticipants).omit({
  id: true,
  joinedAt: true,
});

export const insertQAMessageSchema = createInsertSchema(qaMessages).omit({
  id: true,
  createdAt: true,
});

export const insertQAQuestionSchema = createInsertSchema(qaQuestions).omit({
  id: true,
  createdAt: true,
});

export const insertQARecordingSchema = createInsertSchema(qaRecordings).omit({
  id: true,
  downloadCount: true,
  createdAt: true,
});

export const insertForumSubscriptionSchema = createInsertSchema(forumSubscriptions).omit({
  id: true,
  createdAt: true,
});

// Voice AI System Tables
export const voiceProfiles = pgTable("voice_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  voiceName: varchar("voice_name").notNull(),
  voiceType: varchar("voice_type").notNull(), // 'system', 'custom', 'cloned'
  voiceSettings: jsonb("voice_settings").default('{}'),
  audioSampleUrl: varchar("audio_sample_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const voiceLearningProgress = pgTable("voice_learning_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  contentType: varchar("content_type").notNull(), // 'pronunciation', 'comprehension', 'fluency'
  progressData: jsonb("progress_data").default('{}'),
  accuracyScore: decimal("accuracy_score", { precision: 5, scale: 2 }),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const audiobooks = pgTable("audiobooks", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").references(() => books.id),
  voiceProfileId: integer("voice_profile_id").references(() => voiceProfiles.id),
  audioFileUrl: varchar("audio_file_url").notNull(),
  durationSeconds: integer("duration_seconds"),
  generationStatus: varchar("generation_status").default('processing'),
  metadata: jsonb("metadata").default('{}'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Workflow Automation System Tables
export const workflowDefinitions = pgTable("workflow_definitions", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // 'publishing', 'marketing', 'review', 'custom'
  workflowData: jsonb("workflow_data").notNull(),
  createdBy: varchar("created_by").references(() => users.id),
  isTemplate: boolean("is_template").default(false),
  isShared: boolean("is_shared").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const workflowExecutions = pgTable("workflow_executions", {
  id: serial("id").primaryKey(),
  workflowId: integer("workflow_id").references(() => workflowDefinitions.id),
  triggeredBy: varchar("triggered_by").references(() => users.id),
  entityId: varchar("entity_id").notNull(), // book_id, campaign_id, etc.
  entityType: varchar("entity_type").notNull(),
  status: varchar("status").default('running'),
  currentStep: integer("current_step").default(0),
  executionData: jsonb("execution_data").default('{}'),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const workflowSteps = pgTable("workflow_steps", {
  id: serial("id").primaryKey(),
  executionId: integer("execution_id").references(() => workflowExecutions.id),
  stepNumber: integer("step_number").notNull(),
  stepName: varchar("step_name").notNull(),
  stepType: varchar("step_type").notNull(), // 'ai_analysis', 'human_review', 'automated_action'
  status: varchar("status").default('pending'),
  inputData: jsonb("input_data").default('{}'),
  outputData: jsonb("output_data").default('{}'),
  assignedTo: varchar("assigned_to").references(() => users.id),
  completedAt: timestamp("completed_at"),
});

// AI Personalities System Tables
export const aiPersonalities = pgTable("ai_personalities", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  personalityTraits: jsonb("personality_traits").default('{}'),
  voiceCharacteristics: jsonb("voice_characteristics").default('{}'),
  knowledgeDomains: jsonb("knowledge_domains").default('{}'),
  conversationStyle: jsonb("conversation_style").default('{}'),
  learningEnabled: boolean("learning_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const personalityConversations = pgTable("personality_conversations", {
  id: serial("id").primaryKey(),
  personalityId: integer("personality_id").references(() => aiPersonalities.id),
  userId: varchar("user_id").references(() => users.id),
  conversationData: jsonb("conversation_data").notNull(),
  contextType: varchar("context_type"), // 'writing_assistance', 'general_chat', 'learning'
  satisfactionScore: integer("satisfaction_score"), // 1-5 rating
  createdAt: timestamp("created_at").defaultNow(),
});

export const personalityLearningData = pgTable("personality_learning_data", {
  id: serial("id").primaryKey(),
  personalityId: integer("personality_id").references(() => aiPersonalities.id),
  learningType: varchar("learning_type").notNull(), // 'user_content', 'conversation', 'feedback'
  inputData: jsonb("input_data").notNull(),
  processedInsights: jsonb("processed_insights").default('{}'),
  appliedAt: timestamp("applied_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Voice Reading Assistant Tables
export const voiceCommands = pgTable("voice_commands", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  command: varchar("command").notNull(),
  context: jsonb("context").default('{}'),
  response: text("response"),
  accuracy: decimal("accuracy", { precision: 3, scale: 2 }),
  executedAt: timestamp("executed_at").defaultNow(),
});

export const voiceBookmarks = pgTable("voice_bookmarks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  voiceNote: text("voice_note"),
  audioUrl: varchar("audio_url"),
  position: jsonb("position").default('{}'), // page, paragraph, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Enhanced Collaboration AI Tables  
export const collaborationInsights = pgTable("collaboration_insights", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").references(() => collaborationSessions.id),
  insightType: varchar("insight_type").notNull(), // 'conflict_resolution', 'style_analysis', 'suggestion'
  content: text("content").notNull(),
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  aiModel: varchar("ai_model"),
  generatedAt: timestamp("generated_at").defaultNow(),
});

// Relations for Voice AI system
export const voiceProfilesRelations = relations(voiceProfiles, ({ one, many }) => ({
  user: one(users, { fields: [voiceProfiles.userId], references: [users.id] }),
  audiobooks: many(audiobooks),
}));

export const voiceLearningProgressRelations = relations(voiceLearningProgress, ({ one }) => ({
  user: one(users, { fields: [voiceLearningProgress.userId], references: [users.id] }),
}));

export const audiobooksRelations = relations(audiobooks, ({ one }) => ({
  book: one(books, { fields: [audiobooks.bookId], references: [books.id] }),
  voiceProfile: one(voiceProfiles, { fields: [audiobooks.voiceProfileId], references: [voiceProfiles.id] }),
}));

// Relations for Workflow system
export const workflowDefinitionsRelations = relations(workflowDefinitions, ({ one, many }) => ({
  creator: one(users, { fields: [workflowDefinitions.createdBy], references: [users.id] }),
  executions: many(workflowExecutions),
}));

export const workflowExecutionsRelations = relations(workflowExecutions, ({ one, many }) => ({
  workflow: one(workflowDefinitions, { fields: [workflowExecutions.workflowId], references: [workflowDefinitions.id] }),
  triggeredByUser: one(users, { fields: [workflowExecutions.triggeredBy], references: [users.id] }),
  steps: many(workflowSteps),
}));

export const workflowStepsRelations = relations(workflowSteps, ({ one }) => ({
  execution: one(workflowExecutions, { fields: [workflowSteps.executionId], references: [workflowExecutions.id] }),
  assignee: one(users, { fields: [workflowSteps.assignedTo], references: [users.id] }),
}));

// Relations for AI Personalities
export const aiPersonalitiesRelations = relations(aiPersonalities, ({ one, many }) => ({
  user: one(users, { fields: [aiPersonalities.userId], references: [users.id] }),
  conversations: many(personalityConversations),
  learningData: many(personalityLearningData),
}));

export const personalityConversationsRelations = relations(personalityConversations, ({ one }) => ({
  personality: one(aiPersonalities, { fields: [personalityConversations.personalityId], references: [aiPersonalities.id] }),
  user: one(users, { fields: [personalityConversations.userId], references: [users.id] }),
}));

export const personalityLearningDataRelations = relations(personalityLearningData, ({ one }) => ({
  personality: one(aiPersonalities, { fields: [personalityLearningData.personalityId], references: [aiPersonalities.id] }),
}));

// Relations for Voice Reading Assistant
export const voiceCommandsRelations = relations(voiceCommands, ({ one }) => ({
  user: one(users, { fields: [voiceCommands.userId], references: [users.id] }),
}));

export const voiceBookmarksRelations = relations(voiceBookmarks, ({ one }) => ({
  user: one(users, { fields: [voiceBookmarks.userId], references: [users.id] }),
  book: one(books, { fields: [voiceBookmarks.bookId], references: [books.id] }),
  chapter: one(chapters, { fields: [voiceBookmarks.chapterId], references: [chapters.id] }),
}));

// Relations for Enhanced Collaboration AI
export const collaborationInsightsRelations = relations(collaborationInsights, ({ one }) => ({
  session: one(collaborationSessions, { fields: [collaborationInsights.sessionId], references: [collaborationSessions.id] }),
}));

// Voice AI Types
export type VoiceProfile = typeof voiceProfiles.$inferSelect;
export type VoiceLearningProgress = typeof voiceLearningProgress.$inferSelect;
export type Audiobook = typeof audiobooks.$inferSelect;

// Workflow Types
export type WorkflowDefinition = typeof workflowDefinitions.$inferSelect;
export type WorkflowExecution = typeof workflowExecutions.$inferSelect;
export type WorkflowStep = typeof workflowSteps.$inferSelect;

// AI Personality Types
export type AIPersonality = typeof aiPersonalities.$inferSelect;
export type PersonalityConversation = typeof personalityConversations.$inferSelect;
export type PersonalityLearningData = typeof personalityLearningData.$inferSelect;

// Voice Reading Assistant Types
export type VoiceCommand = typeof voiceCommands.$inferSelect;
export type VoiceBookmark = typeof voiceBookmarks.$inferSelect;

// Enhanced Collaboration Types
export type CollaborationInsight = typeof collaborationInsights.$inferSelect;

export const insertReadingProgressSchema = createInsertSchema(readingProgress).omit({
  id: true,
  lastReadAt: true,
  updatedAt: true,
});

export const insertLiveSessionSchema = createInsertSchema(liveSessions).omit({
  id: true,
  currentAttendees: true,
  createdAt: true,
});

// Writing Motivation System Type Definitions
export type WritingGoal = typeof writingGoals.$inferSelect;
export type InsertWritingGoal = typeof writingGoals.$inferInsert;

export const insertWritingGoalSchema = createInsertSchema(writingGoals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWritingProgressSessionSchema = createInsertSchema(writingProgressSessions).omit({
  id: true,
  createdAt: true,
});

export type InsertWritingProgressSession = z.infer<typeof insertWritingProgressSessionSchema>;
export type WritingProgressSession = typeof writingProgressSessions.$inferSelect;

export const insertAuthorNotificationSettingsSchema = createInsertSchema(authorNotificationSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAuthorNotificationSettings = z.infer<typeof insertAuthorNotificationSettingsSchema>;
export type AuthorNotificationSettings = typeof authorNotificationSettings.$inferSelect;
export type MotivationContent = typeof motivationContent.$inferSelect;
export type InsertMotivationContent = typeof motivationContent.$inferInsert;
export type UserMotivationHistory = typeof userMotivationHistory.$inferSelect;
export type InsertUserMotivationHistory = typeof userMotivationHistory.$inferInsert;
export type WritingChallenge = typeof writingChallenges.$inferSelect;
export type InsertWritingChallenge = typeof writingChallenges.$inferInsert;
export type ChallengeParticipant = typeof challengeParticipants.$inferSelect;
export type InsertChallengeParticipant = typeof challengeParticipants.$inferInsert;
export type UserMotivationSettings = typeof userMotivationSettings.$inferSelect;
export type InsertUserMotivationSettings = typeof userMotivationSettings.$inferInsert;
export type WritingMoodEntry = typeof writingMoodEntries.$inferSelect;
export type InsertWritingMoodEntry = typeof writingMoodEntries.$inferInsert;
export type MotivationMilestone = typeof motivationMilestones.$inferSelect;
export type InsertMotivationMilestone = typeof motivationMilestones.$inferInsert;

// Writing Motivation System Insert Schemas
export const insertMotivationContentSchema = createInsertSchema(motivationContent).omit({
  id: true,
  usageCount: true,
  createdAt: true,
});

export const insertUserMotivationHistorySchema = createInsertSchema(userMotivationHistory).omit({
  id: true,
  dateShown: true,
});

export const insertWritingChallengeSchema = createInsertSchema(writingChallenges).omit({
  id: true,
  currentParticipants: true,
  createdAt: true,
});

export const insertChallengeParticipantSchema = createInsertSchema(challengeParticipants).omit({
  id: true,
  joinedAt: true,
});

export const insertUserMotivationSettingsSchema = createInsertSchema(userMotivationSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWritingMoodEntrySchema = createInsertSchema(writingMoodEntries).omit({
  id: true,
  date: true,
});

export const insertMotivationMilestoneSchema = createInsertSchema(motivationMilestones).omit({
  id: true,
  achievedAt: true,
});

// Nexus-One Character Builder Type Definitions
export type PersonaTrait = typeof personaTraits.$inferSelect;
export type InsertPersonaTrait = typeof personaTraits.$inferInsert;
export type IconicFigure = typeof iconicFigures.$inferSelect;
export type InsertIconicFigure = typeof iconicFigures.$inferInsert;
export type NexusOnePersona = typeof nexusOnePersonas.$inferSelect;
export type InsertNexusOnePersona = typeof nexusOnePersonas.$inferInsert;
export type CommunicationStyle = typeof communicationStyles.$inferSelect;
export type InsertCommunicationStyle = typeof communicationStyles.$inferInsert;

// Nexus-One Character Builder Insert Schemas
export const insertPersonaTraitSchema = createInsertSchema(personaTraits).omit({
  id: true,
  createdAt: true,
});

export const insertIconicFigureSchema = createInsertSchema(iconicFigures).omit({
  id: true,
  createdAt: true,
});

export const insertNexusOnePersonaSchema = createInsertSchema(nexusOnePersonas).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommunicationStyleSchema = createInsertSchema(communicationStyles).omit({
  id: true,
  createdAt: true,
});

export const insertChapterSchema = createInsertSchema(chapters).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChapterCollaborationHistorySchema = createInsertSchema(chapterCollaborationHistory).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
}).extend({
  content: z.string().optional(),
  message: z.string().optional(),
}).refine(value => !!(value.content?.trim() || value.message?.trim()), {
  message: "Notification content or message is required",
});

export const insertUserNotificationSettingsSchema = createInsertSchema(userNotificationSettings).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrganizationMembershipSchema = createInsertSchema(organizationMemberships).omit({
  id: true,
  createdAt: true,
});

export const insertOrganizationApiKeySchema = createInsertSchema(organizationApiKeys, {
  permissions: z.record(z.any()).optional(),
  expiresAt: z.date().optional(),
}).omit({
  id: true,
  keyHash: true,
  salt: true,
  keyPrefix: true,
  lastUsedAt: true,
  lastUsedFrom: true,
  usageCount: true,
  revokedBy: true,
  revokedAt: true,
  revokeReason: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  id: true,
  createdAt: true,
});

export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUsageTrackingSchema = createInsertSchema(usageTracking).omit({
  id: true,
  lastUpdated: true,
});

export const insertDemoSessionSchema = createInsertSchema(demoSessions).omit({
  id: true,
  startedAt: true,
  lastActivity: true,
});

export const insertSelfPublishingAnalyticsSchema = createInsertSchema(selfPublishingAnalytics).omit({
  id: true,
  createdAt: true,
});

export const insertAdvanceReaderCopySchema = createInsertSchema(advanceReaderCopies).omit({
  id: true,
  createdAt: true,
});

export const insertAiUsageLogSchema = createInsertSchema(aiUsageLogs).omit({
  id: true,
  createdAt: true,
});

export const insertAiConversationSchema = createInsertSchema(aiConversations).omit({
  id: true,
  totalMessages: true,
  totalTokens: true,
  lastMessageAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAiMessageSchema = createInsertSchema(aiMessages).omit({
  id: true,
  createdAt: true,
});

export const insertAiFeaturesSchema = createInsertSchema(aiFeatures).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReaderQuestionSchema = createInsertSchema(readerQuestions).omit({
  id: true,
  createdAt: true,
});

export const insertEmojiReactionSchema = createInsertSchema(emojiReactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCollaborationSessionSchema = createInsertSchema(collaborationSessions).omit({
  id: true,
  currentParticipants: true,
  createdAt: true,
});

export const insertSelfPublishingPlanSchema = createInsertSchema(selfPublishingPlans).omit({
  id: true,
  createdAt: true,
});

export const insertSelfPublishingSubscriptionSchema = createInsertSchema(selfPublishingSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAiGeneratedMetadataSchema = createInsertSchema(aiGeneratedMetadata).omit({
  id: true,
  createdAt: true,
});

export const insertAiEditingSuggestionSchema = createInsertSchema(aiEditingSuggestions).omit({
  id: true,
  createdAt: true,
});

export const insertReadingHeatmapSchema = createInsertSchema(readingHeatmaps).omit({
  id: true,
  createdAt: true,
});

export const insertPhotoStorySchema = createInsertSchema(photoStories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPublishedPhotoStorySchema = createInsertSchema(publishedPhotoStories).omit({
  id: true,
  publishedAt: true,
  updatedAt: true,
  viewCount: true,
  shareCount: true,
});

export const insertPublishedStoryViewSchema = createInsertSchema(publishedStoryViews).omit({
  id: true,
  viewedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Phase 1: Foundation Layer - Unified User Type Definitions
// Resolves email: string|null conflicts across codebase
export interface AuthenticatedUser {
  id: string;
  email: string | null;
  password?: string | null;
  firstName: string | null;
  lastName: string | null;
  // Missing properties for authentication compatibility
  username?: string | null;
  displayName?: string | null;
  avatar?: string | null;
  profileImageUrl: string | null;
  primaryOrganizationId: number | null;
  platformRole: string | null;
  isPlatformAdmin: boolean | null;
  isAuthor: boolean | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  subscriptionTier: string | null;
  openaiApiKey: string | null;
  anthropicApiKey: string | null;
  deepseekApiKey: string | null;
  preferredAiProvider: string | null;
  aiUsageEnabled: boolean | null;
  isFoundingAuthor: boolean | null;
  isFoundingReader: boolean | null;
  foundingMemberNumber: number | null;
  lifetimeMembership: boolean | null;
  emailNotifications: boolean | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

// Standardized API Response Wrapper
export interface ApiResponse<T = unknown> {
  data: T;
  status: 'success' | 'error';
  message?: string;
  timestamp?: string;
}

// API Response Types for common endpoints
export interface WritingStats {
  totalWords: number;
  wordsThisMonth: number;
  booksInProgress: number;
  chaptersCompleted: number;
  currentStreak: number;
  longestStreak: number;
}

export interface BookWithProgress {
  id: number;
  title: string;
  description?: string;
  authorId: string;
  status: string;
  visibility: string;
  category?: string;
  totalWords?: number;
  progress?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BulletJournalReflection {
  aiReflection: string;
  insights: string[];
  suggestions: string[];
}

// Platform Admin Data Interfaces
export interface FoundingMembersData {
  engagement?: {
    weeklyActive?: number;
    recentLogins?: Array<{
      userId: string;
      email: string;
      lastLogin: string;
    }>;
  };
  allMembers?: Array<{
    id: string;
    foundingMemberNumber: number;
    firstName: string;
    lastName: string;
    email: string;
    type: string;
    enrolledAt: string;
    lastLogin?: string;
    status: string;
  }>;
  totalReactions?: number;
  activeReactors?: number;
  engagementRate?: number;
  dailyAverage?: number;
  topEmojis?: Array<{
    emoji: string;
    count: number;
  }>;
  dailyTrends?: Array<{
    date: string;
    count: number;
  }>;
}

// Session Summary Data Interface
export interface SessionSummaryData {
  bookTitle?: string;
  bookAuthor?: string;
  duration?: number;
  pagesRead?: number;
  wordsRead?: number;
  averageWPM?: number;
  goalMet?: boolean;
  chapterProgress?: {
    current: number;
    total: number;
  };
}

// Tag Intelligence Response Interface
export interface TagIntelligenceResponse {
  appliedTags?: string[];
  suggestions?: string[];
}

// Generic list response for paginated data
export interface ListResponse<T = unknown> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Standardized error response
export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

// Phase 1: Database Entity Types - Additional needed interfaces
export interface ContentValidation {
  isAuthentic: boolean;
  confidence: number;
  flags: string[];
}

// Sparkle Effect Props for components
export interface SparkleEffectProps {
  isActive: boolean;
  origin?: { x: number; y: number };
  duration: number;
  particleCount: number;
  colors: string[];
}

// Community engagement data structures
export interface PostData {
  id: string;
  title: string;
  content: string;
  author: string;
  likes: number;
  comments: number;
  timestamp: string;
}

export interface TrendingTopic {
  id: string;
  name: string;
  count: number;
  trend: 'up' | 'down' | 'stable';
}

export interface CommunityBookClub {
  id: string;
  name: string;
  members: number;
  currentBook: string;
  nextMeeting: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  rank: number;
  avatar?: string;
}

// Referral System Tables
export const referralCodes = pgTable("referral_codes", {
  id: serial("id").primaryKey(),
  founderId: varchar("founder_id").notNull().references(() => users.id),
  code: varchar("code", { length: 20 }).notNull().unique(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"), // null for never expires
  maxUses: integer("max_uses"), // null for unlimited
  currentUses: integer("current_uses").default(0),
  metadata: jsonb("metadata"), // Additional tracking data
});

export const referralInvitations = pgTable("referral_invitations", {
  id: serial("id").primaryKey(),
  founderId: varchar("founder_id").notNull().references(() => users.id),
  referralCodeId: integer("referral_code_id").references(() => referralCodes.id),
  invitedEmail: varchar("invited_email").notNull(),
  personalMessage: text("personal_message"),
  status: varchar("status").default("sent"), // sent, opened, clicked, registered, converted
  sentAt: timestamp("sent_at").defaultNow(),
  openedAt: timestamp("opened_at"),
  clickedAt: timestamp("clicked_at"),
  registeredAt: timestamp("registered_at"),
  convertedAt: timestamp("converted_at"),
  metadata: jsonb("metadata"),
});

export const referralConversions = pgTable("referral_conversions", {
  id: serial("id").primaryKey(),
  founderId: varchar("founder_id").notNull().references(() => users.id),
  referredUserId: varchar("referred_user_id").notNull().references(() => users.id),
  invitationId: integer("invitation_id").references(() => referralInvitations.id),
  conversionType: varchar("conversion_type").notNull(), // signup, subscription, upgrade
  subscriptionTier: varchar("subscription_tier"), // free, premium, max
  revenueValue: decimal("revenue_value", { precision: 10, scale: 2 }),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }), // e.g., 0.0500 for 5%
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }),
  conversionDate: timestamp("conversion_date").defaultNow(),
  metadata: jsonb("metadata"),
});

export const founderPoints = pgTable("founder_points", {
  id: serial("id").primaryKey(),
  founderId: varchar("founder_id").notNull().references(() => users.id),
  actionType: varchar("action_type").notNull(), // invitation_sent, signup, conversion, retention
  pointsEarned: integer("points_earned").notNull(),
  referenceId: integer("reference_id"), // Links to invitation, conversion, etc.
  referenceType: varchar("reference_type"), // invitation, conversion, milestone
  description: text("description"),
  earnedAt: timestamp("earned_at").defaultNow(),
  metadata: jsonb("metadata"),
});

export const founderAnalytics = pgTable("founder_analytics", {
  id: serial("id").primaryKey(),
  founderId: varchar("founder_id").notNull().references(() => users.id),
  metricType: varchar("metric_type").notNull(), // daily_invites, monthly_conversions, total_revenue
  metricValue: decimal("metric_value", { precision: 15, scale: 2 }).notNull(),
  calculationPeriod: varchar("calculation_period").notNull(), // daily, weekly, monthly, all_time
  calculatedAt: timestamp("calculated_at").defaultNow(),
  metadata: jsonb("metadata"),
});

export const referralRewards = pgTable("referral_rewards", {
  id: serial("id").primaryKey(),
  founderId: varchar("founder_id").notNull().references(() => users.id),
  rewardType: varchar("reward_type").notNull(), // points, commission, badge, tier_upgrade
  rewardValue: decimal("reward_value", { precision: 10, scale: 2 }),
  pointsCost: integer("points_cost"),
  status: varchar("status").default("pending"), // pending, approved, redeemed, expired
  requestedAt: timestamp("requested_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
  redeemedAt: timestamp("redeemed_at"),
  expiresAt: timestamp("expires_at"),
  metadata: jsonb("metadata"),
});

// Referral System Types
export type ReferralCode = typeof referralCodes.$inferSelect;
export type UpsertReferralCode = typeof referralCodes.$inferInsert;

export type ReferralInvitation = typeof referralInvitations.$inferSelect;
export type UpsertReferralInvitation = typeof referralInvitations.$inferInsert;

export type ReferralConversion = typeof referralConversions.$inferSelect;
export type UpsertReferralConversion = typeof referralConversions.$inferInsert;

export type FounderPoints = typeof founderPoints.$inferSelect;
export type UpsertFounderPoints = typeof founderPoints.$inferInsert;

export type FounderAnalytics = typeof founderAnalytics.$inferSelect;
export type UpsertFounderAnalytics = typeof founderAnalytics.$inferInsert;

export type ReferralReward = typeof referralRewards.$inferSelect;
export type UpsertReferralReward = typeof referralRewards.$inferInsert;

// Referral System Zod Schemas
export const insertReferralCodeSchema = createInsertSchema(referralCodes).omit({
  id: true,
  createdAt: true,
  currentUses: true,
});

export const insertReferralInvitationSchema = createInsertSchema(referralInvitations).omit({
  id: true,
  sentAt: true,
  openedAt: true,
  clickedAt: true,
  registeredAt: true,
  convertedAt: true,
});

export const insertReferralConversionSchema = createInsertSchema(referralConversions).omit({
  id: true,
  conversionDate: true,
});

export const insertFounderPointsSchema = createInsertSchema(founderPoints).omit({
  id: true,
  earnedAt: true,
});

export const insertReferralRewardSchema = createInsertSchema(referralRewards).omit({
  id: true,
  requestedAt: true,
  approvedAt: true,
  redeemedAt: true,
});

// Password reset token types
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type InsertPasswordResetToken = typeof passwordResetTokens.$inferInsert;

// Password reset token schemas
export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  used: true,
  createdAt: true,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(8, "Password confirmation is required"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

// Real-time features tables for collaboration and messaging
export const instantMessages = pgTable("instant_messages", {
  id: serial("id").primaryKey(),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  recipientId: varchar("recipient_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  messageType: varchar("message_type").default("text"), // 'text', 'image', 'file'
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const collaborativeOperations = pgTable("collaborative_operations", {
  id: serial("id").primaryKey(),
  documentId: varchar("document_id").notNull(),
  documentType: varchar("document_type").notNull(), // 'photo_book', 'book', 'quote_book'
  userId: varchar("user_id").references(() => users.id).notNull(),
  operationType: varchar("operation_type").notNull(), // 'insert', 'delete', 'update', 'format'
  operation: jsonb("operation").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  version: integer("version").notNull(),
});

// Book Clubs Management System
export const bookClubs = pgTable("book_clubs", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description"),
  privacy: varchar("privacy").default("public"), // 'public', 'private', 'invite_only'
  category: varchar("category"), // 'fiction', 'non-fiction', 'mystery', 'sci-fi', etc.
  maxMembers: integer("max_members").default(50),
  creatorId: varchar("creator_id").references(() => users.id).notNull(),
  currentBookId: integer("current_book_id").references(() => books.id),
  status: varchar("status").default("active"), // 'active', 'paused', 'completed'
  readingSchedule: jsonb("reading_schedule"), // { start_date, end_date, chapters_per_week }
  guidelines: text("guidelines"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bookClubMemberships = pgTable("book_club_memberships", {
  id: serial("id").primaryKey(),
  clubId: integer("club_id").references(() => bookClubs.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  role: varchar("role").default("member"), // 'admin', 'moderator', 'member'
  joinedAt: timestamp("joined_at").defaultNow(),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  readingProgress: integer("reading_progress").default(0), // percentage
  isActive: boolean("is_active").default(true),
}, (table) => [
  unique().on(table.clubId, table.userId),
]);

export const bookClubDiscussions = pgTable("book_club_discussions", {
  id: serial("id").primaryKey(),
  clubId: integer("club_id").references(() => bookClubs.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  discussionType: varchar("discussion_type").default("general"), // 'general', 'chapter', 'spoiler', 'announcement'
  chapterReference: varchar("chapter_reference"), // e.g., "Chapter 5"
  isPinned: boolean("is_pinned").default(false),
  isLocked: boolean("is_locked").default(false),
  likeCount: integer("like_count").default(0),
  replyCount: integer("reply_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bookClubReplies = pgTable("book_club_replies", {
  id: serial("id").primaryKey(),
  discussionId: integer("discussion_id").references(() => bookClubDiscussions.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  parentReplyId: integer("parent_reply_id"), // for nested replies
  likeCount: integer("like_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bookClubEvents = pgTable("book_club_events", {
  id: serial("id").primaryKey(),
  clubId: integer("club_id").references(() => bookClubs.id).notNull(),
  creatorId: varchar("creator_id").references(() => users.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  eventType: varchar("event_type").notNull(), // 'discussion', 'reading_marathon', 'author_qa', 'book_review'
  scheduledAt: timestamp("scheduled_at").notNull(),
  duration: integer("duration").default(60), // minutes
  maxAttendees: integer("max_attendees"),
  meetingUrl: varchar("meeting_url"),
  status: varchar("status").default("scheduled"), // 'scheduled', 'live', 'completed', 'cancelled'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bookClubEventAttendees = pgTable("book_club_event_attendees", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").references(() => bookClubEvents.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  rsvpStatus: varchar("rsvp_status").default("attending"), // 'attending', 'maybe', 'not_attending'
  attendedAt: timestamp("attended_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.eventId, table.userId),
]);

export const bookClubActivities = pgTable("book_club_activities", {
  id: serial("id").primaryKey(),
  clubId: integer("club_id").references(() => bookClubs.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  activityType: varchar("activity_type").notNull(), // 'discussion', 'reading_progress', 'comment', 'join', 'leave', 'book_change'
  activityData: jsonb("activity_data"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const realtimeNotifications = pgTable("realtime_notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: varchar("type").notNull(),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  data: jsonb("data"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for real-time features
export const insertInstantMessageSchema = createInsertSchema(instantMessages).omit({
  id: true,
  createdAt: true,
});

export const insertCollaborativeOperationSchema = createInsertSchema(collaborativeOperations).omit({
  id: true,
  timestamp: true,
});

// Book Clubs insert schemas
export const insertBookClubSchema = createInsertSchema(bookClubs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBookClubMembershipSchema = createInsertSchema(bookClubMemberships).omit({
  id: true,
  joinedAt: true,
  lastActiveAt: true,
});

export const insertBookClubDiscussionSchema = createInsertSchema(bookClubDiscussions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBookClubReplySchema = createInsertSchema(bookClubReplies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBookClubEventSchema = createInsertSchema(bookClubEvents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBookClubEventAttendeeSchema = createInsertSchema(bookClubEventAttendees).omit({
  id: true,
  createdAt: true,
});

export const insertBookClubActivitySchema = createInsertSchema(bookClubActivities).omit({
  id: true,
  createdAt: true,
});

export const insertRealtimeNotificationSchema = createInsertSchema(realtimeNotifications).omit({
  id: true,
  createdAt: true,
});

// Removed duplicate bullet journal schemas - using the ones at the end of file

// Removed remaining duplicates - using schemas at end of file
export type Organization = typeof organizations.$inferSelect;
export type OrganizationMembership = typeof organizationMemberships.$inferSelect;
export type OrganizationApiKey = typeof organizationApiKeys.$inferSelect;
export type InsertOrganizationApiKey = z.infer<typeof insertOrganizationApiKeySchema>;
// Duplicate types removed - definitions exist at line 1380-1387
export type DemoSession = typeof demoSessions.$inferSelect;
export type SelfPublishingAnalytics = typeof selfPublishingAnalytics.$inferSelect;
export type AdvanceReaderCopy = typeof advanceReaderCopies.$inferSelect;
export type AiUsageLog = typeof aiUsageLogs.$inferSelect;
export type Book = typeof books.$inferSelect;
export type BookOwnership = typeof bookOwnerships.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type ForumCategory = typeof forumCategories.$inferSelect;
export type ForumPost = typeof forumPosts.$inferSelect;
export type ForumReply = typeof forumReplies.$inferSelect;
export type ForumLike = typeof forumLikes.$inferSelect;
export type ForumSubscription = typeof forumSubscriptions.$inferSelect;
export type ForumUserStats = typeof forumUserStats.$inferSelect;
export type ReadingProgress = typeof readingProgress.$inferSelect;
export type LiveSession = typeof liveSessions.$inferSelect;
export type Chapter = typeof chapters.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type AiConversation = typeof aiConversations.$inferSelect;
export type AiMessage = typeof aiMessages.$inferSelect;
export type AiFeature = typeof aiFeatures.$inferSelect;
export type ReaderQuestion = typeof readerQuestions.$inferSelect;
export type EmojiReaction = typeof emojiReactions.$inferSelect;
export type CollaborationSession = typeof collaborationSessions.$inferSelect;
export type SelfPublishingPlan = typeof selfPublishingPlans.$inferSelect;
export type SelfPublishingSubscription = typeof selfPublishingSubscriptions.$inferSelect;
export type AiGeneratedMetadata = typeof aiGeneratedMetadata.$inferSelect;
export type AiEditingSuggestion = typeof aiEditingSuggestions.$inferSelect;
export type ReadingHeatmap = typeof readingHeatmaps.$inferSelect;
export type WritingSessionTimer = typeof writingSessionTimers.$inferSelect;
export type WritingReward = typeof writingRewards.$inferSelect;
export type UserWritingStats = typeof userWritingStats.$inferSelect;
export type WritingSessionParticipant = typeof writingSessionParticipants.$inferSelect;
export type PhotoStory = typeof photoStories.$inferSelect;
export type PublishedPhotoStory = typeof publishedPhotoStories.$inferSelect;
export type PublishedStoryView = typeof publishedStoryViews.$inferSelect;

// Book Clubs types
export type BookClub = typeof bookClubs.$inferSelect;
export type BookClubMembership = typeof bookClubMemberships.$inferSelect;
export type BookClubDiscussion = typeof bookClubDiscussions.$inferSelect;
export type BookClubReply = typeof bookClubReplies.$inferSelect;
export type BookClubEvent = typeof bookClubEvents.$inferSelect;
export type BookClubEventAttendee = typeof bookClubEventAttendees.$inferSelect;
export type BookClubActivity = typeof bookClubActivities.$inferSelect;

export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type InsertOrganizationMembership = z.infer<typeof insertOrganizationMembershipSchema>;
// Duplicate insert types removed - definitions exist at line 1380-1387
export type InsertDemoSession = z.infer<typeof insertDemoSessionSchema>;
export type InsertSelfPublishingAnalytics = z.infer<typeof insertSelfPublishingAnalyticsSchema>;
export type InsertAdvanceReaderCopy = z.infer<typeof insertAdvanceReaderCopySchema>;
export type InsertAiUsageLog = z.infer<typeof insertAiUsageLogSchema>;
export type InsertBook = z.infer<typeof insertBookSchema>;
export type InsertBookOwnership = z.infer<typeof insertBookOwnershipSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type InsertForumReply = z.infer<typeof insertForumReplySchema>;
export type InsertReadingProgress = z.infer<typeof insertReadingProgressSchema>;
export type InsertLiveSession = z.infer<typeof insertLiveSessionSchema>;
export type InsertChapter = z.infer<typeof insertChapterSchema>;
export type InsertChapterCollaborationHistory = z.infer<typeof insertChapterCollaborationHistorySchema>;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type InsertAiConversation = z.infer<typeof insertAiConversationSchema>;
export type InsertAiMessage = z.infer<typeof insertAiMessageSchema>;
export type InsertAiFeature = z.infer<typeof insertAiFeaturesSchema>;
export type InsertEmojiReaction = z.infer<typeof insertEmojiReactionSchema>;
export type InsertSelfPublishingPlan = z.infer<typeof insertSelfPublishingPlanSchema>;
export type InsertSelfPublishingSubscription = z.infer<typeof insertSelfPublishingSubscriptionSchema>;
export type InsertAiGeneratedMetadata = z.infer<typeof insertAiGeneratedMetadataSchema>;
export type InsertAiEditingSuggestion = z.infer<typeof insertAiEditingSuggestionSchema>;
export type InsertReadingHeatmap = z.infer<typeof insertReadingHeatmapSchema>;
export type InsertPhotoStory = z.infer<typeof insertPhotoStorySchema>;
export type InsertPublishedPhotoStory = z.infer<typeof insertPublishedPhotoStorySchema>;
export type InsertPublishedStoryView = z.infer<typeof insertPublishedStoryViewSchema>;

// Enhanced Reading Experience Types
export type BookAnnotation = typeof bookAnnotations.$inferSelect;
export type InsertBookAnnotation = typeof bookAnnotations.$inferInsert;
export type ReadingSession = typeof readingSessions.$inferSelect;
export type InsertReadingSession = typeof readingSessions.$inferInsert;
export type ReadingPreferences = typeof readingPreferences.$inferSelect;
export type InsertReadingPreferences = typeof readingPreferences.$inferInsert;
export type InsertWritingSessionTimer = typeof writingSessionTimers.$inferInsert;
export type InsertUserWritingStats = typeof userWritingStats.$inferInsert;

// Book Clubs insert types
export type InsertBookClub = z.infer<typeof insertBookClubSchema>;
export type InsertBookClubMembership = z.infer<typeof insertBookClubMembershipSchema>;
export type InsertBookClubDiscussion = z.infer<typeof insertBookClubDiscussionSchema>;
export type InsertBookClubReply = z.infer<typeof insertBookClubReplySchema>;
export type InsertBookClubEvent = z.infer<typeof insertBookClubEventSchema>;
export type InsertBookClubEventAttendee = z.infer<typeof insertBookClubEventAttendeeSchema>;
export type InsertBookClubActivity = z.infer<typeof insertBookClubActivitySchema>;

// AI Assistant Favorites Types
export type AiAssistantFavorite = typeof aiAssistantFavorites.$inferSelect;
export type InsertAiAssistantFavorite = typeof aiAssistantFavorites.$inferInsert;



// Micro-Achievements Gamification System
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 50 }).notNull(), // writing, reading, social, collaboration, streak
  type: varchar("type", { length: 30 }).notNull(), // word_count, chapter_complete, book_finish, streak, social_interaction
  targetValue: integer("target_value"), // numeric goal (words, chapters, days, etc.)
  points: integer("points").notNull().default(10),
  badgeIcon: varchar("badge_icon", { length: 50 }).notNull(),
  badgeColor: varchar("badge_color", { length: 20 }).notNull().default("#3B82F6"),
  rarity: varchar("rarity", { length: 20 }).notNull().default("common"), // common, rare, epic, legendary
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  achievementId: integer("achievement_id").notNull().references(() => achievements.id),
  progress: integer("progress").notNull().default(0),
  isCompleted: boolean("is_completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => [
  unique().on(table.userId, table.achievementId)
]);

export const userPoints = pgTable("user_points", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  totalPoints: integer("total_points").notNull().default(0),
  writingPoints: integer("writing_points").notNull().default(0),
  readingPoints: integer("reading_points").notNull().default(0),
  socialPoints: integer("social_points").notNull().default(0),
  collaborationPoints: integer("collaboration_points").notNull().default(0),
  streakPoints: integer("streak_points").notNull().default(0),
  currentLevel: integer("current_level").notNull().default(1),
  pointsToNextLevel: integer("points_to_next_level").notNull().default(100),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const userStreaks = pgTable("user_streaks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  writingStreak: integer("writing_streak").notNull().default(0),
  readingStreak: integer("reading_streak").notNull().default(0),
  loginStreak: integer("login_streak").notNull().default(0),
  lastWritingDate: timestamp("last_writing_date"),
  lastReadingDate: timestamp("last_reading_date"),
  lastLoginDate: timestamp("last_login_date"),
  longestWritingStreak: integer("longest_writing_streak").notNull().default(0),
  longestReadingStreak: integer("longest_reading_streak").notNull().default(0),
  longestLoginStreak: integer("longest_login_streak").notNull().default(0),
  writingStreakFrozenUntil: timestamp("writing_streak_frozen_until"),
  readingStreakFrozenUntil: timestamp("reading_streak_frozen_until"),
  freezesAvailable: integer("freezes_available").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  activityType: varchar("activity_type", { length: 50 }).notNull(), // write, read, login, comment, like, share
  entityType: varchar("entity_type", { length: 50 }), // book, chapter, comment, message
  entityId: integer("entity_id"),
  value: integer("value").notNull().default(1), // words written, pages read, etc.
  metadata: jsonb("metadata"), // additional activity data
  createdAt: timestamp("created_at").defaultNow()
});

export const weeklyChallenge = pgTable("weekly_challenges", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 150 }).notNull(),
  description: text("description").notNull(),
  challengeType: varchar("challenge_type", { length: 50 }).notNull(), // word_count, reading_pages, social_interactions
  targetValue: integer("target_value").notNull(),
  points: integer("points").notNull().default(50),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow()
});

// Photo Books Collaboration System
export const photoBooks = pgTable("photo_books", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  coverPhotoUrl: varchar("cover_photo_url"),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  organizationId: integer("organization_id").references(() => organizations.id),
  isPublic: boolean("is_public").notNull().default(false),
  isCollaborative: boolean("is_collaborative").notNull().default(false),
  status: varchar("status", { length: 20 }).notNull().default("draft"), // draft, published, archived
  tags: text("tags").array().default([]),
  collaborationSettings: jsonb("collaboration_settings").default({
    allowContributions: true,
    requireApproval: false,
    maxCollaborators: 10,
    permissions: {
      canAddPhotos: true,
      canEditPhotos: false,
      canDeletePhotos: false,
      canEditBook: false
    }
  }),
  views: integer("views").notNull().default(0),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const photoBookCollaborators = pgTable("photo_book_collaborators", {
  id: serial("id").primaryKey(),
  photoBookId: integer("photo_book_id").notNull().references(() => photoBooks.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role", { length: 20 }).notNull().default("contributor"), // owner, editor, contributor, viewer
  permissions: jsonb("permissions").default({
    canAddPhotos: true,
    canEditPhotos: false,
    canDeletePhotos: false,
    canEditBook: false,
    canInviteOthers: false
  }),
  contributionCount: integer("contribution_count").notNull().default(0),
  joinedAt: timestamp("joined_at").defaultNow(),
  lastActive: timestamp("last_active").defaultNow()
}, (table) => [
  unique().on(table.photoBookId, table.userId)
]);

export const photos = pgTable("photos", {
  id: serial("id").primaryKey(),
  photoBookId: integer("photo_book_id").notNull().references(() => photoBooks.id, { onDelete: "cascade" }),
  filename: varchar("filename", { length: 255 }).notNull(),
  url: varchar("url", { length: 500 }).notNull(),
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  title: varchar("title", { length: 200 }),
  description: text("description"),
  dateTaken: timestamp("date_taken"),
  location: jsonb("location"), // { latitude, longitude, address, city, country }
  tags: text("tags").array().default([]),
  people: text("people").array().default([]),
  fileSize: integer("file_size").notNull(),
  dimensions: jsonb("dimensions").notNull(), // { width, height }
  metadata: jsonb("metadata"), // { camera, lens, settings: { aperture, shutter, iso } }
  contributorId: varchar("contributor_id").notNull().references(() => users.id),
  approvalStatus: varchar("approval_status", { length: 20 }).notNull().default("approved"), // pending, approved, rejected
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  likes: integer("likes").notNull().default(0),
  orderIndex: integer("order_index").notNull().default(0),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const photoComments = pgTable("photo_comments", {
  id: serial("id").primaryKey(),
  photoId: integer("photo_id").notNull().references(() => photos.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  position: jsonb("position"), // { x, y } coordinates on photo
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const quoteComments = pgTable("quote_comments", {
  id: serial("id").primaryKey(),
  photoStoryId: integer("photo_story_id").notNull().references(() => photoStories.id, { onDelete: "cascade" }),
  quoteIndex: integer("quote_index").notNull(), // Index of quote in the quotes array
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  parentCommentId: integer("parent_comment_id"),
  isAuthorReply: boolean("is_author_reply").default(false),
  likeCount: integer("like_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Quote Reactions table for emoji reactions on individual quotes
export const quoteReactions = pgTable("quote_reactions", {
  id: serial("id").primaryKey(),
  photoStoryId: integer("photo_story_id").references(() => photoStories.id, { onDelete: "cascade" }),
  publishedStoryId: integer("published_story_id").references(() => books.id, { onDelete: "cascade" }),
  quoteIndex: integer("quote_index").notNull(), // Index of quote in the quotes array
  userId: varchar("user_id").notNull().references(() => users.id),
  emoji: varchar("emoji", { length: 10 }).notNull(), // The emoji character (e.g., "❤️", "👍", "😂")
  emojiCode: varchar("emoji_code", { length: 50 }).notNull(), // The emoji code (e.g., "heart", "thumbs_up", "laughing")
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  // Ensure one reaction per user per quote
  unique().on(table.photoStoryId, table.quoteIndex, table.userId, table.emojiCode),
  unique().on(table.publishedStoryId, table.quoteIndex, table.userId, table.emojiCode)
]);

export const aiQuoteSuggestions = pgTable("ai_quote_suggestions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  photoStoryId: integer("photo_story_id").references(() => photoStories.id), // Optional - for context
  theme: varchar("theme").notNull(),
  prompt: text("prompt").notNull(),
  suggestedQuote: text("suggested_quote").notNull(),
  suggestedAuthor: varchar("suggested_author"),
  suggestedReflection: text("suggested_reflection"),
  aiProvider: varchar("ai_provider").notNull(), // 'openai', 'anthropic', 'deepseek'
  model: varchar("model").notNull(),
  tokensUsed: integer("tokens_used"),
  cost: decimal("cost", { precision: 10, scale: 4 }),
  responseTime: integer("response_time"), // milliseconds
  isAccepted: boolean("is_accepted").default(false),
  isRejected: boolean("is_rejected").default(false),
  feedback: text("feedback"), // User feedback on suggestion quality
  createdAt: timestamp("created_at").defaultNow()
});

export const photoBookInvitations = pgTable("photo_book_invitations", {
  id: serial("id").primaryKey(),
  photoBookId: integer("photo_book_id").notNull().references(() => photoBooks.id, { onDelete: "cascade" }),
  inviterUserId: varchar("inviter_user_id").notNull().references(() => users.id),
  inviteeEmail: varchar("invitee_email", { length: 255 }).notNull(),
  inviteeUserId: varchar("invitee_user_id").references(() => users.id),
  role: varchar("role", { length: 20 }).notNull().default("contributor"),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending, accepted, declined, expired
  invitedAt: timestamp("invited_at").defaultNow(),
  respondedAt: timestamp("responded_at"),
  expiresAt: timestamp("expires_at").notNull()
});

export const userWeeklyChallenges = pgTable("user_weekly_challenges", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  challengeId: integer("challenge_id").notNull().references(() => weeklyChallenge.id),
  progress: integer("progress").notNull().default(0),
  isCompleted: boolean("is_completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => [
  unique().on(table.userId, table.challengeId)
]);

// Marketplace Wishlist table
export const bookWishlist = pgTable("book_wishlist", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").notNull().references(() => books.id),
  addedAt: timestamp("added_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.bookId)
]);

// Relations for achievements system
export const achievementsRelations = relations(achievements, ({ many }) => ({
  userAchievements: many(userAchievements)
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, { fields: [userAchievements.userId], references: [users.id] }),
  achievement: one(achievements, { fields: [userAchievements.achievementId], references: [achievements.id] })
}));

export const userPointsRelations = relations(userPoints, ({ one }) => ({
  user: one(users, { fields: [userPoints.userId], references: [users.id] })
}));

export const userStreaksRelations = relations(userStreaks, ({ one }) => ({
  user: one(users, { fields: [userStreaks.userId], references: [users.id] })
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, { fields: [activityLogs.userId], references: [users.id] })
}));

export const weeklyChallengeRelations = relations(weeklyChallenge, ({ many }) => ({
  userWeeklyChallenges: many(userWeeklyChallenges)
}));

export const userWeeklyChallengesRelations = relations(userWeeklyChallenges, ({ one }) => ({
  user: one(users, { fields: [userWeeklyChallenges.userId], references: [users.id] }),
  challenge: one(weeklyChallenge, { fields: [userWeeklyChallenges.challengeId], references: [weeklyChallenge.id] })
}));

// Insert schemas for achievements system
export const insertAchievementSchema = createInsertSchema(achievements);
export const insertUserAchievementSchema = createInsertSchema(userAchievements);
export const insertUserPointsSchema = createInsertSchema(userPoints);
export const insertUserStreaksSchema = createInsertSchema(userStreaks);
export const insertActivityLogSchema = createInsertSchema(activityLogs);

// Insert schemas for marketplace
export const insertBookWishlistSchema = createInsertSchema(bookWishlist);
export const insertBookSaleSchema = createInsertSchema(bookSales);
export const insertWeeklyChallengeSchema = createInsertSchema(weeklyChallenge);
export const insertUserWeeklyChallengeSchema = createInsertSchema(userWeeklyChallenges);

// Export types
export type Achievement = typeof achievements.$inferSelect;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type UserPoints = typeof userPoints.$inferSelect;
export type UserStreaks = typeof userStreaks.$inferSelect;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type WeeklyChallenge = typeof weeklyChallenge.$inferSelect;
export type UserWeeklyChallenge = typeof userWeeklyChallenges.$inferSelect;

export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type InsertUserPoints = z.infer<typeof insertUserPointsSchema>;
export type InsertUserStreaks = z.infer<typeof insertUserStreaksSchema>;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type InsertWeeklyChallenge = z.infer<typeof insertWeeklyChallengeSchema>;
export type InsertUserWeeklyChallenge = z.infer<typeof insertUserWeeklyChallengeSchema>;

// Author invitations table for Author Management
export const authorInvitations = pgTable("author_invitations", {
  id: serial("id").primaryKey(),
  email: varchar("email").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  role: varchar("role").notNull(), // 'author', 'senior_author', 'editor', 'admin'
  message: text("message"),
  permissions: jsonb("permissions"), // Store permissions object
  organizationId: integer("organization_id").references(() => organizations.id).notNull(),
  invitedBy: varchar("invited_by").references(() => users.id).notNull(),
  token: varchar("token").unique().notNull(),
  status: varchar("status").default("pending"), // 'pending', 'accepted', 'expired', 'revoked'
  expiresAt: timestamp("expires_at").notNull(),
  acceptedAt: timestamp("accepted_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Add relation for author invitations
export const authorInvitationsRelations = relations(authorInvitations, ({ one }) => ({
  organization: one(organizations, {
    fields: [authorInvitations.organizationId],
    references: [organizations.id],
  }),
  inviter: one(users, {
    fields: [authorInvitations.invitedBy],
    references: [users.id],
  }),
}));

// Export author invitation schemas and types
export const insertAuthorInvitationSchema = createInsertSchema(authorInvitations);
export type AuthorInvitation = typeof authorInvitations.$inferSelect;
export type InsertAuthorInvitation = z.infer<typeof insertAuthorInvitationSchema>;

// Platform Settings for admin-configurable platform options
export const platformSettings = pgTable("platform_settings", {
  id: serial("id").primaryKey(),
  setting: varchar("setting").unique().notNull(), // Unique setting key
  value: text("value").notNull(), // Setting value as text (JSON for complex values)
  description: text("description"), // Description of what this setting controls
  category: varchar("category").default("general"), // 'general', 'founding_members', 'features', 'limits'
  dataType: varchar("data_type").default("string"), // 'string', 'number', 'boolean', 'json'
  isPublic: boolean("is_public").default(false), // Whether setting is visible to non-admins
  updatedBy: varchar("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_platform_settings_category").on(table.category),
  index("idx_platform_settings_setting").on(table.setting),
]);

// Platform settings relations
export const platformSettingsRelations = relations(platformSettings, ({ one }) => ({
  updater: one(users, {
    fields: [platformSettings.updatedBy],
    references: [users.id],
  }),
}));

// Export platform settings schemas and types
export const insertPlatformSettingSchema = createInsertSchema(platformSettings);
export type PlatformSetting = typeof platformSettings.$inferSelect;
export type InsertPlatformSetting = z.infer<typeof insertPlatformSettingSchema>;

// Platform Features for tracking real feature updates and enhancements
export const platformFeatures = pgTable("platform_features", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  type: varchar("type").notNull(), // 'feature', 'bugfix', 'performance', 'security'
  status: varchar("status").notNull(), // 'planned', 'in_progress', 'completed', 'deprecated'
  priority: varchar("priority").default("medium"), // 'low', 'medium', 'high', 'critical'
  impact: varchar("impact").default("medium"), // 'low', 'medium', 'high'
  version: varchar("version"), // Version where feature was introduced
  category: varchar("category"), // 'ui', 'api', 'database', 'security', 'performance'
  affectedAreas: text("affected_areas").array().default([]), // Areas of the platform affected
  metadata: jsonb("metadata").default({}), // Additional feature-specific data
  isPublic: boolean("is_public").default(true), // Whether to show to users
  releaseNotes: text("release_notes"), // Detailed release notes
  createdById: varchar("created_by_id").references(() => users.id),
  assignedToId: varchar("assigned_to_id").references(() => users.id),
  startDate: timestamp("start_date"),
  completedAt: timestamp("completed_at"),
  plannedReleaseDate: timestamp("planned_release_date"),
  actualReleaseDate: timestamp("actual_release_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_platform_features_status").on(table.status),
  index("idx_platform_features_type").on(table.type),
  index("idx_platform_features_priority").on(table.priority),
  index("idx_platform_features_created_by").on(table.createdById),
]);

// Unified Tagging System Tables
export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  category: varchar("category", { length: 50 }), // 'genre', 'theme', 'audience', 'format', 'status', 'mood', 'technique'
  color: varchar("color", { length: 7 }).default("#6366f1"), // Hex color for UI
  icon: varchar("icon", { length: 50 }), // Icon identifier for UI
  usageCount: integer("usage_count").default(0),
  isSystemTag: boolean("is_system_tag").default(false), // Platform-managed vs user-created
  isPublic: boolean("is_public").default(true), // Visible to all users vs private
  createdById: varchar("created_by_id").references(() => users.id),
  parentTagId: integer("parent_tag_id"),
  metadata: jsonb("metadata").default({}), // Additional properties
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_tags_name").on(table.name),
  index("idx_tags_category").on(table.category),
  index("idx_tags_usage_count").on(table.usageCount),
  index("idx_tags_parent").on(table.parentTagId),
]);

export const tagRelationships = pgTable("tag_relationships", {
  id: serial("id").primaryKey(),
  sourceTagId: integer("source_tag_id").notNull().references(() => tags.id),
  targetTagId: integer("target_tag_id").notNull().references(() => tags.id),
  relationshipType: varchar("relationship_type", { length: 50 }).notNull(), // 'synonym', 'related', 'broader', 'narrower'
  strength: decimal("strength", { precision: 3, scale: 2 }).default("1.0"), // Relationship strength 0.0-1.0
  createdById: varchar("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.sourceTagId, table.targetTagId, table.relationshipType)
]);

export const contentTags = pgTable("content_tags", {
  id: serial("id").primaryKey(),
  tagId: integer("tag_id").notNull().references(() => tags.id),
  contentType: varchar("content_type", { length: 50 }).notNull(), // 'book', 'chapter', 'quote_book', 'photo_story', 'quote', 'photo'
  contentId: varchar("content_id").notNull(), // Changed to varchar to support both integer and string IDs
  taggedById: varchar("tagged_by_id").references(() => users.id),
  confidence: decimal("confidence", { precision: 3, scale: 2 }).default("1.0"), // AI confidence score for auto-tags
  isAutoGenerated: boolean("is_auto_generated").default(false),
  taggedAt: timestamp("tagged_at").defaultNow(),
}, (table) => [
  unique().on(table.tagId, table.contentType, table.contentId),
  index("idx_content_tags_content").on(table.contentType, table.contentId),
  index("idx_content_tags_tag").on(table.tagId),
]);

export const tagAnalytics = pgTable("tag_analytics", {
  id: serial("id").primaryKey(),
  tagId: integer("tag_id").notNull().references(() => tags.id),
  periodDate: date("period_date").notNull(),
  usageCount: integer("usage_count").default(0),
  searchCount: integer("search_count").default(0),
  clickThroughRate: decimal("click_through_rate", { precision: 5, scale: 4 }).default("0.0"),
  contentDiscoveryRate: decimal("content_discovery_rate", { precision: 5, scale: 4 }).default("0.0"),
  userEngagementScore: decimal("user_engagement_score", { precision: 5, scale: 4 }).default("0.0"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.tagId, table.periodDate)
]);

// Platform Health Metrics for system monitoring
export const platformMetrics = pgTable("platform_metrics", {
  id: serial("id").primaryKey(),
  metricName: varchar("metric_name").notNull(),
  metricType: varchar("metric_type").notNull(), // 'performance', 'usage', 'error', 'business'
  value: decimal("value").notNull(),
  unit: varchar("unit"), // 'ms', '%', 'count', 'gb', etc.
  target: decimal("target"), // Target value for the metric
  status: varchar("status").default("normal"), // 'normal', 'warning', 'critical'
  metadata: jsonb("metadata").default({}),
  recordedAt: timestamp("recorded_at").defaultNow(),
}, (table) => [
  index("idx_platform_metrics_name").on(table.metricName),
  index("idx_platform_metrics_type").on(table.metricType),
  index("idx_platform_metrics_recorded").on(table.recordedAt),
]);

// Quote Reactions schema and types
export const insertQuoteReactionSchema = createInsertSchema(quoteReactions);
export type QuoteReaction = typeof quoteReactions.$inferSelect;
export type InsertQuoteReaction = z.infer<typeof insertQuoteReactionSchema>;

// Platform Features schema and types
export const insertPlatformFeatureSchema = createInsertSchema(platformFeatures).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type PlatformFeature = typeof platformFeatures.$inferSelect;
export type InsertPlatformFeature = z.infer<typeof insertPlatformFeatureSchema>;

// Unified Tagging System schema and types
export const insertTagSchema = createInsertSchema(tags).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type Tag = typeof tags.$inferSelect;
export type InsertTag = z.infer<typeof insertTagSchema>;

export const insertTagRelationshipSchema = createInsertSchema(tagRelationships).omit({
  id: true,
  createdAt: true,
});
export type TagRelationship = typeof tagRelationships.$inferSelect;
export type InsertTagRelationship = z.infer<typeof insertTagRelationshipSchema>;

export const insertContentTagSchema = createInsertSchema(contentTags).omit({
  id: true,
  taggedAt: true,
});
export type ContentTag = typeof contentTags.$inferSelect;
export type InsertContentTag = z.infer<typeof insertContentTagSchema>;

export const insertTagAnalyticsSchema = createInsertSchema(tagAnalytics).omit({
  id: true,
  createdAt: true,
});
export type TagAnalytics = typeof tagAnalytics.$inferSelect;
export type InsertTagAnalytics = z.infer<typeof insertTagAnalyticsSchema>;

// Platform Metrics schema and types
export const insertPlatformMetricSchema = createInsertSchema(platformMetrics).omit({
  id: true,
  recordedAt: true,
});
export type PlatformMetric = typeof platformMetrics.$inferSelect;
export type InsertPlatformMetric = z.infer<typeof insertPlatformMetricSchema>;

// Revenue tracking tables for publishing analytics
export const revenueTransactions = pgTable("revenue_transactions", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  authorUserId: varchar("author_user_id").references(() => users.id).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
  transactionType: varchar("transaction_type").notNull(), // 'sale', 'subscription', 'royalty_payout'
  grossAmount: decimal("gross_amount", { precision: 10, scale: 2 }).notNull(),
  platformFee: decimal("platform_fee", { precision: 10, scale: 2 }).notNull(),
  authorEarnings: decimal("author_earnings", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").default("USD").notNull(),
  paymentMethod: varchar("payment_method"), // 'stripe', 'paypal', 'bank_transfer'
  purchaserUserId: varchar("purchaser_user_id").references(() => users.id),
  metadata: jsonb("metadata"), // Additional transaction details
  processedAt: timestamp("processed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const publishingAnalytics = pgTable("publishing_analytics", {
  id: serial("id").primaryKey(),
  authorUserId: varchar("author_user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id),
  organizationId: integer("organization_id").references(() => organizations.id),
  metricType: varchar("metric_type").notNull(), // 'revenue', 'engagement', 'sales', 'reading_time'
  metricValue: decimal("metric_value", { precision: 15, scale: 4 }).notNull(),
  timeframe: varchar("timeframe").notNull(), // 'daily', 'weekly', 'monthly', 'yearly'
  recordDate: timestamp("record_date").notNull(),
  additionalData: jsonb("additional_data"), // Flexible data storage
  createdAt: timestamp("created_at").defaultNow(),
});

export const readerEngagement = pgTable("reader_engagement", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
  sessionDuration: integer("session_duration"), // in minutes
  pagesRead: integer("pages_read"),
  chaptersCompleted: integer("chapters_completed"),
  interactionType: varchar("interaction_type"), // 'comment', 'rating', 'bookmark', 'share'
  interactionData: jsonb("interaction_data"),
  engagementScore: decimal("engagement_score", { precision: 5, scale: 2 }),
  sessionDate: timestamp("session_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations for revenue and analytics
export const revenueTransactionsRelations = relations(revenueTransactions, ({ one }) => ({
  book: one(books, {
    fields: [revenueTransactions.bookId],
    references: [books.id],
  }),
  author: one(users, {
    fields: [revenueTransactions.authorUserId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [revenueTransactions.organizationId],
    references: [organizations.id],
  }),
  purchaser: one(users, {
    fields: [revenueTransactions.purchaserUserId],
    references: [users.id],
  }),
}));

export const publishingAnalyticsRelations = relations(publishingAnalytics, ({ one }) => ({
  author: one(users, {
    fields: [publishingAnalytics.authorUserId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [publishingAnalytics.bookId],
    references: [books.id],
  }),
  organization: one(organizations, {
    fields: [publishingAnalytics.organizationId],
    references: [organizations.id],
  }),
}));

export const readerEngagementRelations = relations(readerEngagement, ({ one }) => ({
  user: one(users, {
    fields: [readerEngagement.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [readerEngagement.bookId],
    references: [books.id],
  }),
  organization: one(organizations, {
    fields: [readerEngagement.organizationId],
    references: [organizations.id],
  }),
}));

// Export schemas and types for publishing analytics
export const insertRevenueTransactionSchema = createInsertSchema(revenueTransactions);
export const insertPublishingAnalyticsSchema = createInsertSchema(publishingAnalytics);
export const insertReaderEngagementSchema = createInsertSchema(readerEngagement);

export type RevenueTransaction = typeof revenueTransactions.$inferSelect;
export type PublishingAnalytics = typeof publishingAnalytics.$inferSelect;
export type ReaderEngagement = typeof readerEngagement.$inferSelect;

export type InsertRevenueTransaction = z.infer<typeof insertRevenueTransactionSchema>;
export type InsertPublishingAnalytics = z.infer<typeof insertPublishingAnalyticsSchema>;
export type InsertReaderEngagement = z.infer<typeof insertReaderEngagementSchema>;

// Bullet Journal Schema
export const bulletJournalEntries = pgTable("bullet_journal_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  entryType: varchar("entry_type").notNull().default("note"), // 'note', 'task', 'event', 'reflection'
  content: text("content").notNull(),
  tags: text("tags").array().default([]),
  entryDate: varchar("entry_date").notNull(), // YYYY-MM-DD format
  isCompleted: boolean("is_completed").default(false),
  isFavorite: boolean("is_favorite").default(false),
  mood: varchar("mood"), // 'happy', 'sad', 'neutral', 'excited', 'stressed'
  priority: varchar("priority").default("medium"), // 'low', 'medium', 'high', 'urgent'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bulletJournalGoals = pgTable("bullet_journal_goals", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category").notNull().default("personal"), // 'personal', 'work', 'health', 'learning', 'creative'
  targetValue: integer("target_value").default(1),
  currentProgress: integer("current_progress").default(0),
  targetDate: timestamp("target_date"),
  isActive: boolean("is_active").default(true),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const goalProgressUpdates = pgTable("goal_progress_updates", {
  id: serial("id").primaryKey(),
  goalId: integer("goal_id").references(() => bulletJournalGoals.id).notNull(),
  progressValue: integer("progress_value").notNull(),
  updateNote: text("update_note"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bulletJournalPrompts = pgTable("bullet_journal_prompts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  promptText: text("prompt_text").notNull(),
  keywords: text("keywords").array().default([]),
  category: varchar("category").notNull().default("generated"), // 'generated', 'favorite', 'custom'
  isFavorite: boolean("is_favorite").default(false),
  usedCount: integer("used_count").default(0),
  lastUsed: timestamp("last_used"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bullet Journal Relations
export const bulletJournalEntriesRelations = relations(bulletJournalEntries, ({ one }) => ({
  user: one(users, {
    fields: [bulletJournalEntries.userId],
    references: [users.id],
  }),
}));

export const bulletJournalGoalsRelations = relations(bulletJournalGoals, ({ one, many }) => ({
  user: one(users, {
    fields: [bulletJournalGoals.userId],
    references: [users.id],
  }),
  progressUpdates: many(goalProgressUpdates),
}));

export const goalProgressUpdatesRelations = relations(goalProgressUpdates, ({ one }) => ({
  goal: one(bulletJournalGoals, {
    fields: [goalProgressUpdates.goalId],
    references: [bulletJournalGoals.id],
  }),
}));

export const bulletJournalPromptsRelations = relations(bulletJournalPrompts, ({ one }) => ({
  user: one(users, {
    fields: [bulletJournalPrompts.userId],
    references: [users.id],
  }),
}));

// Bullet Journal Insert Schemas
export const insertBulletJournalEntrySchema = createInsertSchema(bulletJournalEntries);
export const insertBulletJournalGoalSchema = createInsertSchema(bulletJournalGoals);
export const insertGoalProgressUpdateSchema = createInsertSchema(goalProgressUpdates);
export const insertBulletJournalPromptSchema = createInsertSchema(bulletJournalPrompts);

// Journal Blog Posts - published blogs created from journal entries
export const journalBlogPosts = pgTable("journal_blog_posts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  intro: text("intro"),
  coverImage: varchar("cover_image"),
  theme: varchar("theme").default("modern"), // 'clean', 'modern', 'minimal'
  entryIds: integer("entry_ids").array().default([]),
  isPublic: boolean("is_public").default(true),
  slug: varchar("slug", { length: 300 }),
  views: integer("views").default(0),
  uniqueVisitors: integer("unique_visitors").default(0),
  shares: integer("shares").default(0),
  comments: integer("comments").default(0),
  publishedAt: timestamp("published_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertJournalBlogPostSchema = createInsertSchema(journalBlogPosts).omit({ id: true, createdAt: true, updatedAt: true });
export type JournalBlogPost = typeof journalBlogPosts.$inferSelect;
export type InsertJournalBlogPost = z.infer<typeof insertJournalBlogPostSchema>;

// Bullet Journal Types
export type BulletJournalEntry = typeof bulletJournalEntries.$inferSelect;
export type BulletJournalGoal = typeof bulletJournalGoals.$inferSelect;
export type GoalProgressUpdate = typeof goalProgressUpdates.$inferSelect;
export type BulletJournalPrompt = typeof bulletJournalPrompts.$inferSelect;

export type InsertBulletJournalEntry = z.infer<typeof insertBulletJournalEntrySchema>;
export type InsertBulletJournalGoal = z.infer<typeof insertBulletJournalGoalSchema>;
export type InsertGoalProgressUpdate = z.infer<typeof insertGoalProgressUpdateSchema>;
export type InsertBulletJournalPrompt = z.infer<typeof insertBulletJournalPromptSchema>;

// AI Custom Fields and Favorites Relations
export const aiCustomFieldsRelations = relations(aiCustomFields, ({ one }) => ({
  user: one(users, {
    fields: [aiCustomFields.userId],
    references: [users.id],
  }),
}));

export const aiFavoritesRelations = relations(aiFavorites, ({ one }) => ({
  user: one(users, {
    fields: [aiFavorites.userId],
    references: [users.id],
  }),
}));

// AI Custom Fields and Favorites Schemas and Types
export const insertAiCustomFieldSchema = createInsertSchema(aiCustomFields);
export const insertAiFavoriteSchema = createInsertSchema(aiFavorites);

export type AiCustomField = typeof aiCustomFields.$inferSelect;
export type AiFavorite = typeof aiFavorites.$inferSelect;

export type InsertAiCustomField = z.infer<typeof insertAiCustomFieldSchema>;
export type InsertAiFavorite = z.infer<typeof insertAiFavoriteSchema>;



// Photo Books Relations
export const photoBooksRelations = relations(photoBooks, ({ one, many }) => ({
  owner: one(users, {
    fields: [photoBooks.ownerId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [photoBooks.organizationId],
    references: [organizations.id],
  }),
  collaborators: many(photoBookCollaborators),
  photos: many(photos),
  invitations: many(photoBookInvitations),
}));

export const photoBookCollaboratorsRelations = relations(photoBookCollaborators, ({ one }) => ({
  photoBook: one(photoBooks, {
    fields: [photoBookCollaborators.photoBookId],
    references: [photoBooks.id],
  }),
  user: one(users, {
    fields: [photoBookCollaborators.userId],
    references: [users.id],
  }),
}));

export const photosRelations = relations(photos, ({ one, many }) => ({
  photoBook: one(photoBooks, {
    fields: [photos.photoBookId],
    references: [photoBooks.id],
  }),
  contributor: one(users, {
    fields: [photos.contributorId],
    references: [users.id],
  }),
  approver: one(users, {
    fields: [photos.approvedBy],
    references: [users.id],
  }),
  comments: many(photoComments),
}));

export const photoCommentsRelations = relations(photoComments, ({ one }) => ({
  photo: one(photos, {
    fields: [photoComments.photoId],
    references: [photos.id],
  }),
  author: one(users, {
    fields: [photoComments.authorId],
    references: [users.id],
  }),
}));

export const photoBookInvitationsRelations = relations(photoBookInvitations, ({ one }) => ({
  photoBook: one(photoBooks, {
    fields: [photoBookInvitations.photoBookId],
    references: [photoBooks.id],
  }),
  inviter: one(users, {
    fields: [photoBookInvitations.inviterUserId],
    references: [users.id],
  }),
  invitee: one(users, {
    fields: [photoBookInvitations.inviteeUserId],
    references: [users.id],
  }),
}));

// Photo Books Schema Exports
export const insertPhotoBookSchema = createInsertSchema(photoBooks);
export const insertPhotoBookCollaboratorSchema = createInsertSchema(photoBookCollaborators);
export const insertPhotoSchema = createInsertSchema(photos);
export const insertPhotoCommentSchema = createInsertSchema(photoComments);
export const insertPhotoBookInvitationSchema = createInsertSchema(photoBookInvitations);
export const insertQuoteCommentSchema = createInsertSchema(quoteComments);
export const insertAiQuoteSuggestionSchema = createInsertSchema(aiQuoteSuggestions);

export type PhotoBook = typeof photoBooks.$inferSelect;
export type PhotoBookCollaborator = typeof photoBookCollaborators.$inferSelect;
export type Photo = typeof photos.$inferSelect;
export type PhotoComment = typeof photoComments.$inferSelect;
export type PhotoBookInvitation = typeof photoBookInvitations.$inferSelect;
export type QuoteComment = typeof quoteComments.$inferSelect;
export type AiQuoteSuggestion = typeof aiQuoteSuggestions.$inferSelect;

export type InsertPhotoBook = z.infer<typeof insertPhotoBookSchema>;
export type InsertPhotoBookCollaborator = z.infer<typeof insertPhotoBookCollaboratorSchema>;
export type InsertPhoto = z.infer<typeof insertPhotoSchema>;
export type InsertPhotoComment = z.infer<typeof insertPhotoCommentSchema>;
export type InsertPhotoBookInvitation = z.infer<typeof insertPhotoBookInvitationSchema>;
export type InsertQuoteComment = z.infer<typeof insertQuoteCommentSchema>;
export type InsertAiQuoteSuggestion = z.infer<typeof insertAiQuoteSuggestionSchema>;

// Reading Dashboard Tables

// Reading goals tracking
export const readingGoals = pgTable("reading_goals", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  goalType: varchar("goal_type").notNull(), // 'books_per_month', 'pages_per_day', 'reading_time', 'specific_book'
  targetValue: integer("target_value").notNull(),
  currentProgress: integer("current_progress").default(0),
  deadline: timestamp("deadline"),
  status: varchar("status").default("active"), // 'active', 'completed', 'paused', 'failed'
  title: varchar("title").notNull(),
  description: text("description"),
  priority: varchar("priority").default("medium"), // 'low', 'medium', 'high'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User reading statistics
export const userReadingStats = pgTable("user_reading_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  totalBooksRead: integer("total_books_read").default(0),
  totalPagesRead: integer("total_pages_read").default(0),
  totalReadingTime: integer("total_reading_time").default(0), // in minutes
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  averageReadingSpeed: integer("average_reading_speed").default(0), // pages per hour
  favoriteGenres: text("favorite_genres").array().default([]),
  lastReadingSession: timestamp("last_reading_session"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Reading achievements
export const readingAchievements = pgTable("reading_achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  achievementId: varchar("achievement_id").notNull(),
  achievementType: varchar("achievement_type").notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  tier: varchar("tier").notNull(), // 'bronze', 'silver', 'gold', 'platinum', 'diamond'
  pointsValue: integer("points_value").notNull(),
  earnedAt: timestamp("earned_at").defaultNow(),
  celebrationShown: boolean("celebration_shown").default(false),
});

// Reading mood tracking (enhanced for achievement tracking)
export const readingMoodEntries = pgTable("reading_mood_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  moodLevel: integer("mood_level").notNull(), // 1-5 scale
  energyLevel: integer("energy_level").notNull(), // 1-5 scale
  focusLevel: integer("focus_level").notNull(), // 1-5 scale
  readingContext: text("reading_context"),
  sessionId: varchar("session_id", { length: 255 }),
  mood: varchar("mood", { length: 50 }),
  intensity: integer("intensity"),
  bookId: integer("book_id"),
  chapterId: integer("chapter_id"),
  pageNumber: integer("page_number"),
  quote: text("quote"),
  achievementTriggered: boolean("achievement_triggered").default(false),
  moodPattern: varchar("mood_pattern", { length: 100 }),
  date: timestamp("date").defaultNow(),
});

// Reading Companion Matches for AI-powered reader pairing
export const readingCompanionMatches = pgTable("reading_companion_matches", {
  id: varchar("id", { length: 255 }).primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id", { length: 255 }).notNull(),
  companionId: varchar("companion_id", { length: 255 }).notNull(),
  matchScore: integer("match_score").notNull(),
  sharedGenres: jsonb("shared_genres").default([]),
  readingPaceCompatibility: integer("reading_pace_compatibility").notNull(),
  moodCompatibility: integer("mood_compatibility").notNull(),
  goalAlignment: integer("goal_alignment").notNull(),
  conversationStyle: varchar("conversation_style", { length: 50 }),
  status: varchar("status", { length: 20 }).default("pending"),
  connectionStrength: integer("connection_strength").default(0),
  lastInteraction: timestamp("last_interaction"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Writing Accountability Partnerships
export const writingAccountabilityPartnerships = pgTable("writing_accountability_partnerships", {
  id: varchar("id", { length: 255 }).primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id", { length: 255 }).notNull(),
  partnerId: varchar("partner_id", { length: 255 }).notNull(),
  partnershipType: varchar("partnership_type", { length: 50 }).notNull(),
  sharedGoals: jsonb("shared_goals").default([]),
  individualGoals: jsonb("individual_goals").default([]),
  checkInFrequency: varchar("check_in_frequency", { length: 20 }).default("daily"),
  motivationStyle: varchar("motivation_style", { length: 50 }),
  currentStreak: integer("current_streak").default(0),
  totalCheckIns: integer("total_check_ins").default(0),
  successRate: integer("success_rate").default(0),
  status: varchar("status", { length: 20 }).default("active"),
  establishedAt: timestamp("established_at").defaultNow(),
  lastCheckIn: timestamp("last_check_in"),
});

// Enhanced Achievement Tracking with Mood and Social Context
export const enhancedAchievementProgress = pgTable("enhanced_achievement_progress", {
  id: varchar("id", { length: 255 }).primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id", { length: 255 }).notNull(),
  achievementId: integer("achievement_id").notNull(),
  progressValue: integer("progress_value").default(0),
  targetValue: integer("target_value").notNull(),
  moodContext: jsonb("mood_context").default([]),
  socialContext: jsonb("social_context").default([]),
  predictedCompletionDate: timestamp("predicted_completion_date"),
  confidenceScore: integer("confidence_score"),
  motivationalFactors: jsonb("motivational_factors").default([]),
  strugglingIndicators: jsonb("struggling_indicators").default([]),
  lastUpdated: timestamp("last_updated").defaultNow(),
});



// Book reading progress
export const bookReadingProgress = pgTable("book_reading_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  bookTitle: varchar("book_title").notNull(),
  totalPages: integer("total_pages"),
  currentPage: integer("current_page").default(0),
  progressPercentage: decimal("progress_percentage", { precision: 5, scale: 2 }).default("0"),
  status: varchar("status").default("reading"), // 'to_read', 'reading', 'completed', 'paused'
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  lastReadAt: timestamp("last_read_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Reading challenges
export const readingChallenges = pgTable("reading_challenges", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  challengeType: varchar("challenge_type").notNull(), // 'books_count', 'pages_count', 'genre_diversity'
  targetValue: integer("target_value").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User reading challenge participation
export const userReadingChallenges = pgTable("user_reading_challenges", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  challengeId: integer("challenge_id").notNull().references(() => readingChallenges.id),
  currentProgress: integer("current_progress").default(0),
  status: varchar("status").default("active"), // 'active', 'completed', 'failed'
  joinedAt: timestamp("joined_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Reading bookmarks
export const readingBookmarks = pgTable("reading_bookmarks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  bookTitle: varchar("book_title").notNull(),
  pageNumber: integer("page_number"),
  chapterTitle: varchar("chapter_title"),
  notes: text("notes"),
  isPrivate: boolean("is_private").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reading Dashboard Schema Exports
export const insertReadingGoalSchema = createInsertSchema(readingGoals);
export const insertReadingMoodEntrySchema = createInsertSchema(readingMoodEntries);
export const insertUserReadingStatsSchema = createInsertSchema(userReadingStats);


export const insertReadingChallengeSchema = createInsertSchema(readingChallenges);
export const insertUserReadingChallengeSchema = createInsertSchema(userReadingChallenges);
export const insertReadingAchievementSchema = createInsertSchema(readingAchievements);
export const insertBookReadingProgressSchema = createInsertSchema(bookReadingProgress);
export const insertReadingBookmarkSchema = createInsertSchema(readingBookmarks);

export type ReadingGoal = typeof readingGoals.$inferSelect;
export type ReadingMoodEntry = typeof readingMoodEntries.$inferSelect;
export type UserReadingStats = typeof userReadingStats.$inferSelect;
export type ReadingChallenge = typeof readingChallenges.$inferSelect;
export type UserReadingChallenge = typeof userReadingChallenges.$inferSelect;
export type ReadingAchievement = typeof readingAchievements.$inferSelect;
export type BookReadingProgress = typeof bookReadingProgress.$inferSelect;
export type ReadingBookmark = typeof readingBookmarks.$inferSelect;

export type InsertReadingGoal = z.infer<typeof insertReadingGoalSchema>;
export type InsertReadingMoodEntry = z.infer<typeof insertReadingMoodEntrySchema>;
export type InsertUserReadingStats = z.infer<typeof insertUserReadingStatsSchema>;
export type InsertReadingChallenge = z.infer<typeof insertReadingChallengeSchema>;
export type InsertUserReadingChallenge = z.infer<typeof insertUserReadingChallengeSchema>;
export type InsertReadingAchievement = z.infer<typeof insertReadingAchievementSchema>;
export type InsertBookReadingProgress = z.infer<typeof insertBookReadingProgressSchema>;

// Enhanced gamification insert schemas and types
export const insertReadingCompanionMatchSchema = createInsertSchema(readingCompanionMatches).omit({
  id: true,
  createdAt: true,
});

export const insertWritingAccountabilityPartnershipSchema = createInsertSchema(writingAccountabilityPartnerships).omit({
  id: true,
  establishedAt: true,
});

export const insertEnhancedAchievementProgressSchema = createInsertSchema(enhancedAchievementProgress).omit({
  id: true,
  lastUpdated: true,
});

export type ReadingCompanionMatch = typeof readingCompanionMatches.$inferSelect;
export type WritingAccountabilityPartnership = typeof writingAccountabilityPartnerships.$inferSelect;
export type EnhancedAchievementProgress = typeof enhancedAchievementProgress.$inferSelect;

export type InsertReadingCompanionMatch = z.infer<typeof insertReadingCompanionMatchSchema>;
export type InsertWritingAccountabilityPartnership = z.infer<typeof insertWritingAccountabilityPartnershipSchema>;
export type InsertEnhancedAchievementProgress = z.infer<typeof insertEnhancedAchievementProgressSchema>;
export type InsertReadingBookmark = z.infer<typeof insertReadingBookmarkSchema>;

// Enhanced Notification System Tables
export const notificationTemplates = pgTable("notification_templates", {
  id: serial("id").primaryKey(),
  templateKey: varchar("template_key", { length: 100 }).notNull().unique(),
  templateName: varchar("template_name", { length: 200 }).notNull(),
  subscriptionTier: varchar("subscription_tier", { length: 50 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  triggerType: varchar("trigger_type", { length: 50 }).notNull(),
  emailSubject: text("email_subject"),
  emailBody: text("email_body"),
  inAppTitle: varchar("in_app_title", { length: 200 }),
  inAppContent: text("in_app_content"),
  actionUrl: varchar("action_url", { length: 500 }),
  personalizationTokens: jsonb("personalization_tokens"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userAnalytics = pgTable("user_analytics", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 50 }).notNull(),
  date: date("date").notNull(),
  wordsWritten: integer("words_written").default(0),
  chaptersCompleted: integer("chapters_completed").default(0),
  readingTime: integer("reading_time").default(0),
  booksCompleted: integer("books_completed").default(0),
  commentsReceived: integer("comments_received").default(0),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
  readerRetention: decimal("reader_retention", { precision: 5, scale: 2 }),
  revenue: decimal("revenue", { precision: 10, scale: 2 }).default("0"),
  salesCount: integer("sales_count").default(0),
  salesRevenue: decimal("sales_revenue", { precision: 10, scale: 2 }).default("0"),
  booksSold: integer("books_sold").default(0),
  engagementScore: decimal("engagement_score", { precision: 5, scale: 2 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const notificationDelivery = pgTable("notification_delivery", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 50 }).notNull(),
  templateKey: varchar("template_key", { length: 100 }).notNull(),
  deliveryMethod: varchar("delivery_method", { length: 20 }).notNull(), // email, in_app, push
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending, sent, failed, read
  personalizedData: jsonb("personalized_data"),
  sentAt: timestamp("sent_at"),
  readAt: timestamp("read_at"),
  errorMessage: text("error_message"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema exports for Enhanced Notification System
export const insertNotificationTemplateSchema = createInsertSchema(notificationTemplates);
export const insertUserAnalyticsSchema = createInsertSchema(userAnalytics);
export const insertNotificationDeliverySchema = createInsertSchema(notificationDelivery);

export type NotificationTemplate = typeof notificationTemplates.$inferSelect;
export type UserAnalytics = typeof userAnalytics.$inferSelect;
export type NotificationDelivery = typeof notificationDelivery.$inferSelect;

export type InsertNotificationTemplate = z.infer<typeof insertNotificationTemplateSchema>;
export type InsertUserAnalytics = z.infer<typeof insertUserAnalyticsSchema>;
export type InsertNotificationDelivery = z.infer<typeof insertNotificationDeliverySchema>;

// Reader Onboarding System Tables
export const readerOnboardingProgress = pgTable("reader_onboarding_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  onboardingStartedAt: timestamp("onboarding_started_at").defaultNow(),
  currentStep: integer("current_step").default(1), // 1-7 for day flow
  currentWeek: integer("current_week").default(1), // 1-4 for feature revelation
  completedSteps: jsonb("completed_steps").default({}), // { "day1": true, "day2": false, ... }
  readingPreferences: jsonb("reading_preferences").default({}), // { genres: [], readingTime: "", goals: {} }
  firstBookAdded: boolean("first_book_added").default(false),
  firstBookId: integer("first_book_id").references(() => books.id),
  readingGoalSet: boolean("reading_goal_set").default(false),
  dailyReadingGoal: integer("daily_reading_goal").default(15), // minutes
  weeklyReadingGoal: integer("weekly_reading_goal").default(2), // books
  preferredReadingTime: varchar("preferred_reading_time").default("evening"), // morning, afternoon, evening, night
  reminderSettings: jsonb("reminder_settings").default({}), // { enabled: true, time: "20:00", frequency: "daily" }
  onboardingCompleted: boolean("onboarding_completed").default(false),
  completedAt: timestamp("completed_at"),
  featureUnlocks: jsonb("feature_unlocks").default({}), // Track progressive feature revelation
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const onboardingSteps = pgTable("onboarding_steps", {
  id: serial("id").primaryKey(),
  stepKey: varchar("step_key").notNull().unique(), // "day1_welcome", "day2_preferences", etc.
  stepNumber: integer("step_number").notNull(),
  dayNumber: integer("day_number").notNull(),
  weekNumber: integer("week_number").notNull(),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  content: jsonb("content").notNull(), // Step-specific content and instructions
  requiredActions: jsonb("required_actions").default([]), // ["set_preferences", "add_book", "set_goal"]
  unlockedFeatures: jsonb("unlocked_features").default([]), // Features unlocked by completing this step
  isRequired: boolean("is_required").default(true),
  estimatedDuration: integer("estimated_duration").default(5), // minutes
  createdAt: timestamp("created_at").defaultNow(),
});

export const onboardingReminders = pgTable("onboarding_reminders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  reminderType: varchar("reminder_type").notNull(), // "daily_reading", "weekly_goal", "feature_discovery"
  reminderTitle: varchar("reminder_title").notNull(),
  reminderContent: text("reminder_content").notNull(),
  scheduledFor: timestamp("scheduled_for").notNull(),
  status: varchar("status").default("pending"), // "pending", "sent", "read", "dismissed"
  priority: varchar("priority").default("normal"), // "low", "normal", "high"
  actionUrl: varchar("action_url"),
  metadata: jsonb("metadata").default({}),
  sentAt: timestamp("sent_at"),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema exports for Reader Onboarding System
export const insertReaderOnboardingProgressSchema = createInsertSchema(readerOnboardingProgress);
export const insertOnboardingStepSchema = createInsertSchema(onboardingSteps);
export const insertOnboardingReminderSchema = createInsertSchema(onboardingReminders);

export type ReaderOnboardingProgress = typeof readerOnboardingProgress.$inferSelect;
export type OnboardingStep = typeof onboardingSteps.$inferSelect;
export type OnboardingReminder = typeof onboardingReminders.$inferSelect;

export type InsertReaderOnboardingProgress = z.infer<typeof insertReaderOnboardingProgressSchema>;
export type InsertOnboardingStep = z.infer<typeof insertOnboardingStepSchema>;
export type InsertOnboardingReminder = z.infer<typeof insertOnboardingReminderSchema>;

// Publishing-related Type Definitions and Schemas
export const insertPublishingProjectSchema = createInsertSchema(publishingProjects);
export const insertServiceProviderSchema = createInsertSchema(serviceProviders);
export const insertServiceBookingSchema = createInsertSchema(serviceBookings);
export const insertQueryLetterSchema = createInsertSchema(queryLetters);
export const insertLiteraryAgentSchema = createInsertSchema(literaryAgents);
export const insertQuerySubmissionSchema = createInsertSchema(querySubmissions);
export const insertMarketIntelligenceSchema = createInsertSchema(marketIntelligence);
export const insertPublishingMetricsSchema = createInsertSchema(publishingMetrics);
export const insertRevenueAnalyticsSchema = createInsertSchema(revenueAnalytics);

export type PublishingProject = typeof publishingProjects.$inferSelect;
export type ServiceProvider = typeof serviceProviders.$inferSelect;
export type ServiceBooking = typeof serviceBookings.$inferSelect;
export type QueryLetter = typeof queryLetters.$inferSelect;
export type LiteraryAgent = typeof literaryAgents.$inferSelect;
export type QuerySubmission = typeof querySubmissions.$inferSelect;
export type MarketIntelligence = typeof marketIntelligence.$inferSelect;
export type PublishingMetrics = typeof publishingMetrics.$inferSelect;
export type RevenueAnalytics = typeof revenueAnalytics.$inferSelect;

export type InsertPublishingProject = z.infer<typeof insertPublishingProjectSchema>;
export type InsertServiceProvider = z.infer<typeof insertServiceProviderSchema>;
export type InsertServiceBooking = z.infer<typeof insertServiceBookingSchema>;
export type InsertQueryLetter = z.infer<typeof insertQueryLetterSchema>;
export type InsertLiteraryAgent = z.infer<typeof insertLiteraryAgentSchema>;
export type InsertQuerySubmission = z.infer<typeof insertQuerySubmissionSchema>;
export type InsertMarketIntelligence = z.infer<typeof insertMarketIntelligenceSchema>;
export type InsertPublishingMetrics = z.infer<typeof insertPublishingMetricsSchema>;
export type InsertRevenueAnalytics = z.infer<typeof insertRevenueAnalyticsSchema>;

// Repository System - Family Quote Exports and Email Deliveries
export const familyQuoteExports = pgTable("family_quote_exports", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  description: text("description"),
  format: varchar("format").notNull(), // 'pdf', 'excel', 'csv'
  status: varchar("status").default("pending"), // 'pending', 'processing', 'completed', 'failed'
  totalQuotes: integer("total_quotes").default(0),
  filePath: varchar("file_path"),
  fileSize: integer("file_size"),
  content: text("content"), // Base64 encoded file content
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
  processingCompleted: timestamp("processing_completed"),
});

export const emailDeliveries = pgTable("email_deliveries", {
  id: serial("id").primaryKey(),
  exportId: integer("export_id").notNull().references(() => familyQuoteExports.id, { onDelete: "cascade" }),
  recipient: varchar("recipient").notNull(),
  subject: varchar("subject").notNull(),
  status: varchar("status").default("pending"), // 'pending', 'sent', 'failed'
  sentAt: timestamp("sent_at"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Repository Schema exports
export const insertFamilyQuoteExportSchema = createInsertSchema(familyQuoteExports);
export const insertEmailDeliverySchema = createInsertSchema(emailDeliveries);

export type FamilyQuoteExport = typeof familyQuoteExports.$inferSelect;
export type EmailDelivery = typeof emailDeliveries.$inferSelect;

export type InsertFamilyQuoteExport = z.infer<typeof insertFamilyQuoteExportSchema>;
export type InsertEmailDelivery = z.infer<typeof insertEmailDeliverySchema>;

// LaTeX CV Generation System
export const cvTemplates = pgTable("cv_templates", {
  id: serial("id").primaryKey(),
  templateKey: varchar("template_key").notNull().unique(), // 'author_professional', 'academic_literary', etc.
  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // 'literary', 'academic', 'business', 'creative'
  latexTemplate: text("latex_template").notNull(),
  thumbnailUrl: varchar("thumbnail_url"),
  subscriptionTier: varchar("subscription_tier").default("free"), // 'free', 'reader', 'author', 'self_publisher', 'publisher'
  literaryFocus: boolean("literary_focus").default(true),
  sections: jsonb("sections").default([]), // ["personal_info", "publications", "awards", "experience"]
  customizationOptions: jsonb("customization_options").default({}), // Available customization fields
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cvDocuments = pgTable("cv_documents", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  templateId: integer("template_id").notNull().references(() => cvTemplates.id),
  title: varchar("title").notNull(),
  contentData: jsonb("content_data").notNull(), // User CV data
  latexSource: text("latex_source"), // Generated LaTeX code
  pdfFilePath: varchar("pdf_file_path"),
  pdfFileSize: integer("pdf_file_size"),
  status: varchar("status").default("draft"), // 'draft', 'generating', 'completed', 'failed'
  errorMessage: text("error_message"),
  customization: jsonb("customization").default({}), // Colors, fonts, layout preferences
  generationCount: integer("generation_count").default(0), // Track regenerations
  lastGeneratedAt: timestamp("last_generated_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cvGenerationLogs = pgTable("cv_generation_logs", {
  id: serial("id").primaryKey(),
  cvDocumentId: integer("cv_document_id").notNull().references(() => cvDocuments.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  status: varchar("status").notNull(), // 'started', 'compiling', 'success', 'failed'
  compilationTime: integer("compilation_time"), // Milliseconds
  errorDetails: text("error_details"),
  latexLog: text("latex_log"),
  createdAt: timestamp("created_at").defaultNow(),
});

// CV System Schema exports
export const insertCvTemplateSchema = createInsertSchema(cvTemplates).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertCvDocumentSchema = createInsertSchema(cvDocuments).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  latexSource: true,
  pdfFilePath: true,
  pdfFileSize: true,
  lastGeneratedAt: true
});

export const insertCvGenerationLogSchema = createInsertSchema(cvGenerationLogs).omit({ 
  id: true, 
  createdAt: true 
});

export type CvTemplate = typeof cvTemplates.$inferSelect;
export type CvDocument = typeof cvDocuments.$inferSelect;
export type CvGenerationLog = typeof cvGenerationLogs.$inferSelect;

export type InsertCvTemplate = z.infer<typeof insertCvTemplateSchema>;
export type InsertCvDocument = z.infer<typeof insertCvDocumentSchema>;
export type InsertCvGenerationLog = z.infer<typeof insertCvGenerationLogSchema>;

// ==========================================
// Family Plan System (Phase 2 Free Tier Strategy)
// ==========================================

// Family accounts - main family subscription at $19.99/month (up to 6 members)
export const familyAccounts = pgTable("family_accounts", {
  id: serial("id").primaryKey(),
  ownerId: varchar("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(), // Family name (e.g., "The Smith Family")
  planType: varchar("plan_type").default("family"), // 'family' - $19.99/month
  status: varchar("status").default("active"), // 'active', 'cancelled', 'suspended', 'trial'
  maxMembers: integer("max_members").default(6),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  stripeCustomerId: varchar("stripe_customer_id"),
  billingEmail: varchar("billing_email"),
  monthlyCredits: integer("monthly_credits").default(1000), // Shared AI credits pool
  creditsUsedThisMonth: integer("credits_used_this_month").default(0),
  creditsResetDate: timestamp("credits_reset_date"),
  trialEndsAt: timestamp("trial_ends_at"),
  cancelledAt: timestamp("cancelled_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_family_accounts_owner").on(table.ownerId),
  index("idx_family_accounts_status").on(table.status),
]);

// Family members - users belonging to a family account
export const familyMembers = pgTable("family_members", {
  id: serial("id").primaryKey(),
  familyId: integer("family_id").notNull().references(() => familyAccounts.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role").notNull().default("member"), // 'owner', 'parent', 'child', 'member'
  displayName: varchar("display_name"), // Nickname within family
  ageGroup: varchar("age_group"), // 'adult', 'teen', 'child' (for parental controls)
  birthYear: integer("birth_year"), // For age-appropriate content
  isActive: boolean("is_active").default(true),
  invitedBy: varchar("invited_by").references(() => users.id),
  invitedAt: timestamp("invited_at"),
  joinedAt: timestamp("joined_at").defaultNow(),
  leftAt: timestamp("left_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.familyId, table.userId),
  index("idx_family_members_family").on(table.familyId),
  index("idx_family_members_user").on(table.userId),
]);

// Parental controls - settings for child accounts
export const parentalControls = pgTable("parental_controls", {
  id: serial("id").primaryKey(),
  familyId: integer("family_id").notNull().references(() => familyAccounts.id, { onDelete: "cascade" }),
  childUserId: varchar("child_user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  parentUserId: varchar("parent_user_id").notNull().references(() => users.id),
  isEnabled: boolean("is_enabled").default(true),
  // Content restrictions
  maxAgeRating: varchar("max_age_rating").default("all"), // 'all', 'teen', 'mature'
  allowedGenres: jsonb("allowed_genres").default([]), // Empty = all allowed
  blockedGenres: jsonb("blocked_genres").default([]),
  blockedKeywords: jsonb("blocked_keywords").default([]),
  // Reading oversight
  requireApprovalForNewBooks: boolean("require_approval_for_new_books").default(false),
  sendActivityReports: boolean("send_activity_reports").default(true),
  activityReportFrequency: varchar("activity_report_frequency").default("weekly"), // 'daily', 'weekly', 'monthly'
  // Time controls
  dailyReadingLimitMinutes: integer("daily_reading_limit_minutes"), // null = unlimited
  allowedReadingHoursStart: varchar("allowed_reading_hours_start"), // '08:00'
  allowedReadingHoursEnd: varchar("allowed_reading_hours_end"), // '21:00'
  // AI controls
  allowAiTutor: boolean("allow_ai_tutor").default(true),
  allowAiWritingAssistant: boolean("allow_ai_writing_assistant").default(true),
  dailyAiCreditsLimit: integer("daily_ai_credits_limit").default(50),
  // Social controls
  allowBookClubs: boolean("allow_book_clubs").default(true),
  allowMessaging: boolean("allow_messaging").default(false),
  allowForumPosting: boolean("allow_forum_posting").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.familyId, table.childUserId),
  index("idx_parental_controls_family").on(table.familyId),
  index("idx_parental_controls_child").on(table.childUserId),
]);

// Family AI credit usage - track individual member usage from shared pool
export const familyAiCreditUsage = pgTable("family_ai_credit_usage", {
  id: serial("id").primaryKey(),
  familyId: integer("family_id").notNull().references(() => familyAccounts.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  creditsUsed: integer("credits_used").notNull().default(1),
  featureType: varchar("feature_type").notNull(), // 'writing_assistant', 'ai_tutor', 'tag_suggestion', 'content_analysis'
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_family_credit_usage_family").on(table.familyId),
  index("idx_family_credit_usage_user").on(table.userId),
  index("idx_family_credit_usage_date").on(table.createdAt),
]);

// Family reading activity - for parental oversight and shared reading experiences
export const familyReadingActivity = pgTable("family_reading_activity", {
  id: serial("id").primaryKey(),
  familyId: integer("family_id").notNull().references(() => familyAccounts.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  bookId: integer("book_id").references(() => books.id),
  activityType: varchar("activity_type").notNull(), // 'started_reading', 'finished_chapter', 'finished_book', 'added_to_library', 'wrote_review', 'ai_tutor_session'
  duration: integer("duration"), // Minutes spent
  pagesRead: integer("pages_read"),
  chaptersCompleted: integer("chapters_completed"),
  aiTutorInteractions: integer("ai_tutor_interactions"),
  metadata: jsonb("metadata").default({}), // Additional activity data
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_family_reading_activity_family").on(table.familyId),
  index("idx_family_reading_activity_user").on(table.userId),
  index("idx_family_reading_activity_date").on(table.createdAt),
]);

// Educational AI tutor sessions - child-friendly AI assistance
export const educationalTutorSessions = pgTable("educational_tutor_sessions", {
  id: serial("id").primaryKey(),
  familyId: integer("family_id").notNull().references(() => familyAccounts.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  sessionType: varchar("session_type").notNull(), // 'reading_comprehension', 'vocabulary', 'writing_help', 'book_discussion', 'literary_analysis'
  bookId: integer("book_id").references(() => books.id),
  chapterId: integer("chapter_id").references(() => chapters.id),
  difficultyLevel: varchar("difficulty_level").default("age_appropriate"), // 'beginner', 'intermediate', 'advanced', 'age_appropriate'
  conversationHistory: jsonb("conversation_history").default([]),
  learningObjectives: jsonb("learning_objectives").default([]),
  progressNotes: text("progress_notes"),
  creditsUsed: integer("credits_used").default(1),
  duration: integer("duration"), // Minutes
  completedAt: timestamp("completed_at"),
  parentReviewed: boolean("parent_reviewed").default(false),
  parentNotes: text("parent_notes"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_tutor_sessions_family").on(table.familyId),
  index("idx_tutor_sessions_user").on(table.userId),
  index("idx_tutor_sessions_date").on(table.createdAt),
]);

// Family invitations - pending invites to join a family
export const familyInvitations = pgTable("family_invitations", {
  id: serial("id").primaryKey(),
  familyId: integer("family_id").notNull().references(() => familyAccounts.id, { onDelete: "cascade" }),
  invitedByUserId: varchar("invited_by_user_id").notNull().references(() => users.id),
  inviteeEmail: varchar("invitee_email").notNull(),
  inviteeRole: varchar("invitee_role").default("member"), // 'parent', 'child', 'member'
  inviteeAgeGroup: varchar("invitee_age_group"), // 'adult', 'teen', 'child'
  token: varchar("token").notNull().unique(),
  status: varchar("status").default("pending"), // 'pending', 'accepted', 'declined', 'expired'
  expiresAt: timestamp("expires_at").notNull(),
  acceptedAt: timestamp("accepted_at"),
  declinedAt: timestamp("declined_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_family_invitations_family").on(table.familyId),
  index("idx_family_invitations_email").on(table.inviteeEmail),
  index("idx_family_invitations_token").on(table.token),
]);

// Family Plan Schema exports
export const insertFamilyAccountSchema = createInsertSchema(familyAccounts).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  creditsUsedThisMonth: true,
  creditsResetDate: true,
});

export const insertFamilyMemberSchema = createInsertSchema(familyMembers).omit({ 
  id: true, 
  createdAt: true,
  joinedAt: true,
});

export const insertParentalControlsSchema = createInsertSchema(parentalControls).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const insertFamilyAiCreditUsageSchema = createInsertSchema(familyAiCreditUsage).omit({ 
  id: true, 
  createdAt: true 
});

export const insertFamilyReadingActivitySchema = createInsertSchema(familyReadingActivity).omit({ 
  id: true, 
  createdAt: true 
});

export const insertEducationalTutorSessionSchema = createInsertSchema(educationalTutorSessions).omit({ 
  id: true, 
  createdAt: true 
});

export const insertFamilyInvitationSchema = createInsertSchema(familyInvitations).omit({ 
  id: true, 
  createdAt: true 
});

// Family Plan Types
export type FamilyAccount = typeof familyAccounts.$inferSelect;
export type FamilyMember = typeof familyMembers.$inferSelect;
export type ParentalControls = typeof parentalControls.$inferSelect;
export type FamilyAiCreditUsage = typeof familyAiCreditUsage.$inferSelect;
export type FamilyReadingActivity = typeof familyReadingActivity.$inferSelect;
export type EducationalTutorSession = typeof educationalTutorSessions.$inferSelect;
export type FamilyInvitation = typeof familyInvitations.$inferSelect;

export type InsertFamilyAccount = z.infer<typeof insertFamilyAccountSchema>;
export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;
export type InsertParentalControls = z.infer<typeof insertParentalControlsSchema>;
export type InsertFamilyAiCreditUsage = z.infer<typeof insertFamilyAiCreditUsageSchema>;
export type InsertFamilyReadingActivity = z.infer<typeof insertFamilyReadingActivitySchema>;
export type InsertEducationalTutorSession = z.infer<typeof insertEducationalTutorSessionSchema>;
export type InsertFamilyInvitation = z.infer<typeof insertFamilyInvitationSchema>;

// ==========================================
// AI CONTENT MARKETPLACE SCHEMA
// User-generated AI content store with revenue sharing
// ==========================================

// AI Content Creators - users who sell AI content
export const aiContentCreators = pgTable("ai_content_creators", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  displayName: varchar("display_name").notNull(),
  bio: text("bio"),
  avatarUrl: varchar("avatar_url"),
  bannerUrl: varchar("banner_url"),
  payoutStripeAccountId: varchar("payout_stripe_account_id"),
  payoutStatus: varchar("payout_status").default("pending"), // 'pending', 'connected', 'disabled'
  defaultRevenueShare: decimal("default_revenue_share", { precision: 5, scale: 2 }).default("70.00"), // Creator gets 70% by default
  totalEarnings: decimal("total_earnings", { precision: 12, scale: 2 }).default("0"),
  totalSales: integer("total_sales").default(0),
  followerCount: integer("follower_count").default(0),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
  status: varchar("status").default("active"), // 'pending', 'active', 'suspended', 'banned'
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.userId),
  index("idx_ai_content_creators_user").on(table.userId),
  index("idx_ai_content_creators_status").on(table.status),
]);

// AI Content Items - the products being sold
export const aiContentItems = pgTable("ai_content_items", {
  id: serial("id").primaryKey(),
  creatorId: integer("creator_id").notNull().references(() => aiContentCreators.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 250 }).notNull().unique(),
  summary: text("summary").notNull(),
  description: text("description"),
  contentType: varchar("content_type").notNull(), // 'prompt', 'template', 'persona', 'workflow', 'bundle'
  accessModel: varchar("access_model").notNull().default("one_time"), // 'one_time', 'subscription', 'credit', 'free_preview'
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).default("0"),
  creditCost: integer("credit_cost").default(0), // Cost in AI credits
  tierAccess: jsonb("tier_access").default(["free", "reader", "author", "self_publisher", "publisher"]), // Which tiers can access
  coverImageUrl: varchar("cover_image_url"),
  previewContent: text("preview_content"), // Free preview sample
  metadata: jsonb("metadata").default({}), // Additional item-specific data
  aiProvider: varchar("ai_provider"), // 'openai', 'anthropic', 'deepseek', 'any'
  status: varchar("status").default("draft"), // 'draft', 'pending_review', 'published', 'suspended', 'rejected'
  rejectionReason: text("rejection_reason"),
  viewCount: integer("view_count").default(0),
  purchaseCount: integer("purchase_count").default(0),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }),
  reviewCount: integer("review_count").default(0),
  isFeatured: boolean("is_featured").default(false),
  featuredUntil: timestamp("featured_until"),
  currentVersionId: integer("current_version_id"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ai_content_items_creator").on(table.creatorId),
  index("idx_ai_content_items_type").on(table.contentType),
  index("idx_ai_content_items_status").on(table.status),
  index("idx_ai_content_items_slug").on(table.slug),
]);

// AI Content Versions - versioning for items
export const aiContentVersions = pgTable("ai_content_versions", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id, { onDelete: "cascade" }),
  versionNumber: varchar("version_number", { length: 20 }).notNull(), // e.g., '1.0.0'
  changelog: text("changelog"),
  payload: jsonb("payload").notNull(), // The actual AI content (prompts, templates, etc.)
  previewSample: text("preview_sample"),
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.itemId, table.versionNumber),
  index("idx_ai_content_versions_item").on(table.itemId),
]);

// AI Content Assets - media/files attached to items
export const aiContentAssets = pgTable("ai_content_assets", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id, { onDelete: "cascade" }),
  versionId: integer("version_id").references(() => aiContentVersions.id),
  assetType: varchar("asset_type").notNull(), // 'image', 'document', 'audio', 'video', 'file'
  filename: varchar("filename").notNull(),
  mimeType: varchar("mime_type"),
  fileSize: integer("file_size"), // bytes
  url: varchar("url").notNull(),
  checksum: varchar("checksum"),
  isPreview: boolean("is_preview").default(false), // If this asset is shown in preview
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_content_assets_item").on(table.itemId),
  index("idx_ai_content_assets_version").on(table.versionId),
]);

// AI Content Listings - search/ranking metadata for discovery
export const aiContentListings = pgTable("ai_content_listings", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id, { onDelete: "cascade" }).unique(),
  isFeatured: boolean("is_featured").default(false),
  featuredPriority: integer("featured_priority").default(0),
  rankingScore: decimal("ranking_score", { precision: 10, scale: 4 }).default("0"),
  popularityScore: decimal("popularity_score", { precision: 10, scale: 4 }).default("0"),
  qualityScore: decimal("quality_score", { precision: 10, scale: 4 }).default("0"),
  searchKeywords: text("search_keywords"), // Extracted/generated keywords for search
  lastCalculatedAt: timestamp("last_calculated_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ai_content_listings_item").on(table.itemId),
  index("idx_ai_content_listings_ranking").on(table.rankingScore),
]);

// AI Content Categories
export const aiContentCategories = pgTable("ai_content_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  description: text("description"),
  iconName: varchar("icon_name"), // Lucide icon name
  parentId: integer("parent_id"),
  sortOrder: integer("sort_order").default(0),
  itemCount: integer("item_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_content_categories_parent").on(table.parentId),
  index("idx_ai_content_categories_slug").on(table.slug),
]);

// AI Content Item Categories (many-to-many)
export const aiContentItemCategories = pgTable("ai_content_item_categories", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id, { onDelete: "cascade" }),
  categoryId: integer("category_id").notNull().references(() => aiContentCategories.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.itemId, table.categoryId),
  index("idx_ai_content_item_categories_item").on(table.itemId),
  index("idx_ai_content_item_categories_category").on(table.categoryId),
]);

// AI Content Tags
export const aiContentTags = pgTable("ai_content_tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  slug: varchar("slug", { length: 60 }).notNull().unique(),
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_content_tags_slug").on(table.slug),
]);

// AI Content Item Tags (many-to-many)
export const aiContentItemTags = pgTable("ai_content_item_tags", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id, { onDelete: "cascade" }),
  tagId: integer("tag_id").notNull().references(() => aiContentTags.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.itemId, table.tagId),
  index("idx_ai_content_item_tags_item").on(table.itemId),
  index("idx_ai_content_item_tags_tag").on(table.tagId),
]);

// AI Content Purchases
export const aiContentPurchases = pgTable("ai_content_purchases", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  purchaseType: varchar("purchase_type").notNull(), // 'one_time', 'subscription', 'credit'
  pricePaid: decimal("price_paid", { precision: 10, scale: 2 }).default("0"),
  creditsUsed: integer("credits_used").default(0),
  currency: varchar("currency", { length: 3 }).default("USD"),
  platformFeeAmount: decimal("platform_fee_amount", { precision: 10, scale: 2 }).default("0"),
  creatorRevenueAmount: decimal("creator_revenue_amount", { precision: 10, scale: 2 }).default("0"),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  stripeChargeId: varchar("stripe_charge_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"), // For subscription purchases
  accessExpiresAt: timestamp("access_expires_at"), // For subscription-based access
  refundedAt: timestamp("refunded_at"),
  refundAmount: decimal("refund_amount", { precision: 10, scale: 2 }),
  refundReason: text("refund_reason"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_content_purchases_item").on(table.itemId),
  index("idx_ai_content_purchases_buyer").on(table.buyerId),
  index("idx_ai_content_purchases_stripe").on(table.stripePaymentIntentId),
]);

// AI Content Subscriptions - recurring access to items/collections
export const aiContentSubscriptions = pgTable("ai_content_subscriptions", {
  id: serial("id").primaryKey(),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  itemId: integer("item_id").references(() => aiContentItems.id),
  collectionId: integer("collection_id").references(() => aiContentCollections.id),
  creatorId: integer("creator_id").references(() => aiContentCreators.id), // For creator-level subscriptions
  subscriptionType: varchar("subscription_type").notNull(), // 'item', 'collection', 'creator'
  status: varchar("status").default("active"), // 'active', 'paused', 'cancelled', 'expired'
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  pricePerPeriod: decimal("price_per_period", { precision: 10, scale: 2 }),
  renewalInterval: varchar("renewal_interval").default("month"), // 'week', 'month', 'year'
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelledAt: timestamp("cancelled_at"),
  cancelReason: text("cancel_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ai_content_subscriptions_buyer").on(table.buyerId),
  index("idx_ai_content_subscriptions_item").on(table.itemId),
  index("idx_ai_content_subscriptions_status").on(table.status),
]);

// AI Content Reviews
export const aiContentReviews = pgTable("ai_content_reviews", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id, { onDelete: "cascade" }),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  purchaseId: integer("purchase_id").references(() => aiContentPurchases.id),
  rating: integer("rating").notNull(), // 1-5
  title: varchar("title", { length: 200 }),
  body: text("body"),
  helpfulCount: integer("helpful_count").default(0),
  isFlagged: boolean("is_flagged").default(false),
  flagReason: text("flag_reason"),
  isVerifiedPurchase: boolean("is_verified_purchase").default(true),
  creatorResponse: text("creator_response"),
  creatorRespondedAt: timestamp("creator_responded_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.itemId, table.buyerId),
  index("idx_ai_content_reviews_item").on(table.itemId),
  index("idx_ai_content_reviews_buyer").on(table.buyerId),
]);

// AI Content Review Helpful Votes
export const aiContentReviewVotes = pgTable("ai_content_review_votes", {
  id: serial("id").primaryKey(),
  reviewId: integer("review_id").notNull().references(() => aiContentReviews.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  isHelpful: boolean("is_helpful").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.reviewId, table.userId),
  index("idx_ai_content_review_votes_review").on(table.reviewId),
]);

// AI Content Moderation Queue
export const aiContentModerationQueue = pgTable("ai_content_moderation_queue", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").references(() => aiContentItems.id, { onDelete: "cascade" }),
  versionId: integer("version_id").references(() => aiContentVersions.id),
  reviewId: integer("review_id").references(() => aiContentReviews.id),
  moderationType: varchar("moderation_type").notNull(), // 'new_item', 'version_update', 'review_flag', 'creator_report'
  reason: text("reason"),
  priority: varchar("priority").default("normal"), // 'low', 'normal', 'high', 'urgent'
  status: varchar("status").default("pending"), // 'pending', 'in_review', 'approved', 'rejected'
  reviewerId: varchar("reviewer_id").references(() => users.id),
  resolutionNotes: text("resolution_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
}, (table) => [
  index("idx_ai_content_moderation_status").on(table.status),
  index("idx_ai_content_moderation_item").on(table.itemId),
]);

// AI Content Creator Payouts
export const aiContentPayouts = pgTable("ai_content_payouts", {
  id: serial("id").primaryKey(),
  creatorId: integer("creator_id").notNull().references(() => aiContentCreators.id),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  grossSales: decimal("gross_sales", { precision: 12, scale: 2 }).notNull(),
  platformFees: decimal("platform_fees", { precision: 12, scale: 2 }).notNull(),
  adjustments: decimal("adjustments", { precision: 12, scale: 2 }).default("0"),
  amountDue: decimal("amount_due", { precision: 12, scale: 2 }).notNull(),
  stripeTransferId: varchar("stripe_transfer_id"),
  status: varchar("status").default("pending"), // 'pending', 'processing', 'completed', 'failed'
  paidAt: timestamp("paid_at"),
  failureReason: text("failure_reason"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_content_payouts_creator").on(table.creatorId),
  index("idx_ai_content_payouts_status").on(table.status),
]);

// AI Content Collections/Bundles
export const aiContentCollections = pgTable("ai_content_collections", {
  id: serial("id").primaryKey(),
  creatorId: integer("creator_id").notNull().references(() => aiContentCreators.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 250 }).notNull().unique(),
  description: text("description"),
  coverImageUrl: varchar("cover_image_url"),
  price: decimal("price", { precision: 10, scale: 2 }),
  bundleDiscountPercent: integer("bundle_discount_percent").default(0),
  status: varchar("status").default("draft"), // 'draft', 'published', 'archived'
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_ai_content_collections_creator").on(table.creatorId),
  index("idx_ai_content_collections_slug").on(table.slug),
]);

// AI Content Collection Items
export const aiContentCollectionItems = pgTable("ai_content_collection_items", {
  id: serial("id").primaryKey(),
  collectionId: integer("collection_id").notNull().references(() => aiContentCollections.id, { onDelete: "cascade" }),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id, { onDelete: "cascade" }),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.collectionId, table.itemId),
  index("idx_ai_content_collection_items_collection").on(table.collectionId),
]);

// AI Content Analytics
export const aiContentAnalytics = pgTable("ai_content_analytics", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  views: integer("views").default(0),
  previews: integer("previews").default(0),
  purchases: integer("purchases").default(0),
  refunds: integer("refunds").default(0),
  aiUsageCount: integer("ai_usage_count").default(0),
  revenueUsd: decimal("revenue_usd", { precision: 12, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.itemId, table.date),
  index("idx_ai_content_analytics_item").on(table.itemId),
  index("idx_ai_content_analytics_date").on(table.date),
]);

// AI Content Favorites (user wishlists)
export const aiContentFavorites = pgTable("ai_content_favorites", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  itemId: integer("item_id").notNull().references(() => aiContentItems.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.itemId),
  index("idx_ai_content_favorites_user").on(table.userId),
]);

// AI Content Creator Followers
export const aiContentCreatorFollowers = pgTable("ai_content_creator_followers", {
  id: serial("id").primaryKey(),
  creatorId: integer("creator_id").notNull().references(() => aiContentCreators.id, { onDelete: "cascade" }),
  followerId: varchar("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.creatorId, table.followerId),
  index("idx_ai_content_followers_creator").on(table.creatorId),
  index("idx_ai_content_followers_follower").on(table.followerId),
]);

// ==========================================
// AI CONTENT MARKETPLACE INSERT SCHEMAS
// ==========================================

export const insertAiContentCreatorSchema = createInsertSchema(aiContentCreators).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAiContentItemSchema = createInsertSchema(aiContentItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  publishedAt: true,
});

export const insertAiContentVersionSchema = createInsertSchema(aiContentVersions).omit({
  id: true,
  createdAt: true,
});

export const insertAiContentCategorySchema = createInsertSchema(aiContentCategories).omit({
  id: true,
  createdAt: true,
});

export const insertAiContentTagSchema = createInsertSchema(aiContentTags).omit({
  id: true,
  createdAt: true,
});

export const insertAiContentPurchaseSchema = createInsertSchema(aiContentPurchases).omit({
  id: true,
  createdAt: true,
});

export const insertAiContentReviewSchema = createInsertSchema(aiContentReviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAiContentPayoutSchema = createInsertSchema(aiContentPayouts).omit({
  id: true,
  createdAt: true,
});

export const insertAiContentCollectionSchema = createInsertSchema(aiContentCollections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAiContentAnalyticsSchema = createInsertSchema(aiContentAnalytics).omit({
  id: true,
  createdAt: true,
});

export const insertAiContentFavoriteSchema = createInsertSchema(aiContentFavorites).omit({
  id: true,
  createdAt: true,
});

export const insertAiContentAssetSchema = createInsertSchema(aiContentAssets).omit({
  id: true,
  createdAt: true,
});

export const insertAiContentListingSchema = createInsertSchema(aiContentListings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAiContentSubscriptionSchema = createInsertSchema(aiContentSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// ==========================================
// AI CONTENT MARKETPLACE TYPES
// ==========================================

export type AiContentCreator = typeof aiContentCreators.$inferSelect;
export type AiContentItem = typeof aiContentItems.$inferSelect;
export type AiContentVersion = typeof aiContentVersions.$inferSelect;
export type AiContentAsset = typeof aiContentAssets.$inferSelect;
export type AiContentListing = typeof aiContentListings.$inferSelect;
export type AiContentCategory = typeof aiContentCategories.$inferSelect;
export type AiContentTag = typeof aiContentTags.$inferSelect;
export type AiContentPurchase = typeof aiContentPurchases.$inferSelect;
export type AiContentSubscription = typeof aiContentSubscriptions.$inferSelect;
export type AiContentReview = typeof aiContentReviews.$inferSelect;
export type AiContentReviewVote = typeof aiContentReviewVotes.$inferSelect;
export type AiContentModerationQueue = typeof aiContentModerationQueue.$inferSelect;
export type AiContentPayout = typeof aiContentPayouts.$inferSelect;
export type AiContentCollection = typeof aiContentCollections.$inferSelect;
export type AiContentCollectionItem = typeof aiContentCollectionItems.$inferSelect;
export type AiContentAnalytics = typeof aiContentAnalytics.$inferSelect;
export type AiContentFavorite = typeof aiContentFavorites.$inferSelect;
export type AiContentCreatorFollower = typeof aiContentCreatorFollowers.$inferSelect;

export type InsertAiContentCreator = z.infer<typeof insertAiContentCreatorSchema>;
export type InsertAiContentItem = z.infer<typeof insertAiContentItemSchema>;
export type InsertAiContentVersion = z.infer<typeof insertAiContentVersionSchema>;
export type InsertAiContentAsset = z.infer<typeof insertAiContentAssetSchema>;
export type InsertAiContentListing = z.infer<typeof insertAiContentListingSchema>;
export type InsertAiContentCategory = z.infer<typeof insertAiContentCategorySchema>;
export type InsertAiContentTag = z.infer<typeof insertAiContentTagSchema>;
export type InsertAiContentPurchase = z.infer<typeof insertAiContentPurchaseSchema>;
export type InsertAiContentSubscription = z.infer<typeof insertAiContentSubscriptionSchema>;
export type InsertAiContentReview = z.infer<typeof insertAiContentReviewSchema>;
export type InsertAiContentPayout = z.infer<typeof insertAiContentPayoutSchema>;
export type InsertAiContentCollection = z.infer<typeof insertAiContentCollectionSchema>;
export type InsertAiContentAnalytics = z.infer<typeof insertAiContentAnalyticsSchema>;
export type InsertAiContentFavorite = z.infer<typeof insertAiContentFavoriteSchema>;

// ==========================================
// MARKETING AUTOMATION PLATFORM
// ==========================================

export const marketingCampaigns = pgTable("marketing_campaigns", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  campaignType: varchar("campaign_type", { length: 50 }).notNull(), // 'book_launch', 'newsletter', 'promotion', 'event', 'chapter_alert', 'review_request', 'custom'
  status: varchar("status", { length: 30 }).default("draft"), // 'draft', 'scheduled', 'sending', 'sent', 'paused', 'cancelled'
  subject: varchar("subject", { length: 255 }),
  previewText: varchar("preview_text", { length: 255 }),
  content: text("content"),
  htmlContent: text("html_content"),
  templateId: integer("template_id").references(() => campaignTemplates.id),
  targetAudience: jsonb("target_audience").default({}), // Segmentation criteria
  recipientCount: integer("recipient_count").default(0),
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  completedAt: timestamp("completed_at"),
  metrics: jsonb("metrics").default({}), // { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, unsubscribed: 0 }
  settings: jsonb("settings").default({}), // { trackOpens: true, trackClicks: true, abTestEnabled: false }
  bookId: integer("book_id").references(() => books.id), // Optional: associated book for book launches
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_marketing_campaigns_user").on(table.userId),
  index("idx_marketing_campaigns_status").on(table.status),
  index("idx_marketing_campaigns_type").on(table.campaignType),
]);

export const campaignTemplates = pgTable("campaign_templates", {
  id: serial("id").primaryKey(),
  templateKey: varchar("template_key", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }), // 'book_launch', 'newsletter', 'promotion', 'event'
  htmlContent: text("html_content").notNull(),
  textContent: text("text_content"),
  variables: jsonb("variables").default([]), // Available merge variables: ['{{first_name}}', '{{book_title}}', etc.]
  subscriptionTier: varchar("subscription_tier", { length: 50 }).default("author"), // Minimum tier required
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  isActive: boolean("is_active").default(true),
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const campaignRecipients = pgTable("campaign_recipients", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => marketingCampaigns.id, { onDelete: "cascade" }),
  recipientEmail: varchar("recipient_email", { length: 255 }).notNull(),
  recipientName: varchar("recipient_name", { length: 255 }),
  recipientUserId: varchar("recipient_user_id").references(() => users.id),
  variantId: integer("variant_id").references(() => abTestVariants.id), // For A/B testing
  status: varchar("status", { length: 30 }).default("pending"), // 'pending', 'sent', 'delivered', 'opened', 'clicked', 'bounced', 'unsubscribed', 'failed'
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  openedAt: timestamp("opened_at"),
  clickedAt: timestamp("clicked_at"),
  clickCount: integer("click_count").default(0),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address", { length: 50 }),
  errorMessage: text("error_message"),
}, (table) => [
  index("idx_campaign_recipients_campaign").on(table.campaignId),
  index("idx_campaign_recipients_status").on(table.status),
  index("idx_campaign_recipients_email").on(table.recipientEmail),
]);

export const campaignAnalytics = pgTable("campaign_analytics", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => marketingCampaigns.id, { onDelete: "cascade" }),
  eventType: varchar("event_type", { length: 50 }).notNull(), // 'sent', 'delivered', 'opened', 'clicked', 'bounced', 'unsubscribed', 'converted', 'purchased'
  eventCount: integer("event_count").default(1),
  uniqueCount: integer("unique_count").default(1),
  linkUrl: varchar("link_url", { length: 500 }), // For click events
  metadata: jsonb("metadata").default({}), // Additional event data
  recordedAt: timestamp("recorded_at").defaultNow(),
}, (table) => [
  index("idx_campaign_analytics_campaign").on(table.campaignId),
  index("idx_campaign_analytics_event").on(table.eventType),
]);

export const abTestVariants = pgTable("ab_test_variants", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => marketingCampaigns.id, { onDelete: "cascade" }),
  variantName: varchar("variant_name", { length: 50 }).notNull(), // 'A', 'B', 'C', etc.
  subject: varchar("subject", { length: 255 }),
  previewText: varchar("preview_text", { length: 255 }),
  content: text("content"),
  recipientPercentage: integer("recipient_percentage").default(50), // Percentage of recipients for this variant
  isWinner: boolean("is_winner").default(false),
  isControl: boolean("is_control").default(false), // Is this the control variant
  metrics: jsonb("metrics").default({}), // { sent: 0, opened: 0, clicked: 0, openRate: 0, clickRate: 0 }
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ab_test_variants_campaign").on(table.campaignId),
]);

export const audienceSegments = pgTable("audience_segments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  criteria: jsonb("criteria").notNull(), // Segmentation rules
  memberCount: integer("member_count").default(0),
  isActive: boolean("is_active").default(true),
  lastCalculated: timestamp("last_calculated"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_audience_segments_user").on(table.userId),
]);

// Marketing Automation Schema exports
export const insertMarketingCampaignSchema = createInsertSchema(marketingCampaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  sentAt: true,
  completedAt: true,
  recipientCount: true,
  metrics: true,
});

export const insertCampaignTemplateSchema = createInsertSchema(campaignTemplates).omit({
  id: true,
  createdAt: true,
  usageCount: true,
});

export const insertCampaignRecipientSchema = createInsertSchema(campaignRecipients).omit({
  id: true,
  sentAt: true,
  deliveredAt: true,
  openedAt: true,
  clickedAt: true,
});

export const insertCampaignAnalyticsSchema = createInsertSchema(campaignAnalytics).omit({
  id: true,
  recordedAt: true,
});

export const insertAbTestVariantSchema = createInsertSchema(abTestVariants).omit({
  id: true,
  createdAt: true,
  isWinner: true,
  metrics: true,
});

export const insertAudienceSegmentSchema = createInsertSchema(audienceSegments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  memberCount: true,
  lastCalculated: true,
});

// Campaign Conversions - Track purchases, subscriptions, and revenue attributed to campaigns
export const campaignConversions = pgTable("campaign_conversions", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull().references(() => marketingCampaigns.id, { onDelete: "cascade" }),
  recipientId: integer("recipient_id").references(() => campaignRecipients.id),
  userId: varchar("user_id").references(() => users.id),
  conversionType: varchar("conversion_type", { length: 50 }).notNull(), // 'book_purchase', 'subscription_upgrade', 'book_club_join', 'chapter_purchase', 'tip', 'other'
  sourceUrl: varchar("source_url", { length: 500 }), // The link clicked that led to conversion
  bookId: integer("book_id").references(() => books.id), // For book purchases
  revenueAmount: integer("revenue_amount").default(0), // Amount in cents
  currency: varchar("currency", { length: 3 }).default("USD"),
  subscriptionTierBefore: varchar("subscription_tier_before", { length: 50 }),
  subscriptionTierAfter: varchar("subscription_tier_after", { length: 50 }),
  metadata: jsonb("metadata").default({}), // Additional conversion data
  convertedAt: timestamp("converted_at").defaultNow(),
}, (table) => [
  index("idx_campaign_conversions_campaign").on(table.campaignId),
  index("idx_campaign_conversions_type").on(table.conversionType),
  index("idx_campaign_conversions_user").on(table.userId),
]);

export const insertCampaignConversionSchema = createInsertSchema(campaignConversions).omit({
  id: true,
  convertedAt: true,
});

// Marketing Automation Types
export type MarketingCampaign = typeof marketingCampaigns.$inferSelect;
export type CampaignTemplate = typeof campaignTemplates.$inferSelect;
export type CampaignRecipient = typeof campaignRecipients.$inferSelect;
export type CampaignAnalytic = typeof campaignAnalytics.$inferSelect;
export type AbTestVariant = typeof abTestVariants.$inferSelect;
export type AudienceSegment = typeof audienceSegments.$inferSelect;
export type CampaignConversion = typeof campaignConversions.$inferSelect;

export type InsertMarketingCampaign = z.infer<typeof insertMarketingCampaignSchema>;
export type InsertCampaignTemplate = z.infer<typeof insertCampaignTemplateSchema>;
export type InsertCampaignRecipient = z.infer<typeof insertCampaignRecipientSchema>;
export type InsertCampaignAnalytic = z.infer<typeof insertCampaignAnalyticsSchema>;
export type InsertAbTestVariant = z.infer<typeof insertAbTestVariantSchema>;
export type InsertAudienceSegment = z.infer<typeof insertAudienceSegmentSchema>;
export type InsertCampaignConversion = z.infer<typeof insertCampaignConversionSchema>;

// ─── Follow System ────────────────────────────────────────────────────────────
export const userFollows = pgTable("user_follows", {
  id: serial("id").primaryKey(),
  followerId: varchar("follower_id").notNull().references(() => users.id),
  followeeId: varchar("followee_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_user_follows_follower").on(table.followerId),
  index("idx_user_follows_followee").on(table.followeeId),
]);
export type UserFollow = typeof userFollows.$inferSelect;
export const insertUserFollowSchema = createInsertSchema(userFollows).omit({ id: true, createdAt: true });
export type InsertUserFollow = z.infer<typeof insertUserFollowSchema>;


// ─── Co-Reading Sessions ──────────────────────────────────────────────────────

export const coReadingSessions = pgTable("co_reading_sessions", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").notNull().references(() => books.id, { onDelete: "cascade" }),
  hostUserId: varchar("host_user_id").notNull().references(() => users.id),
  inviteCode: varchar("invite_code", { length: 8 }).notNull().unique(),
  title: varchar("title", { length: 200 }),
  currentChapter: integer("current_chapter").default(1),
  isActive: boolean("is_active").default(true),
  maxParticipants: integer("max_participants").default(8),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_co_reading_sessions_host").on(table.hostUserId),
  index("idx_co_reading_sessions_code").on(table.inviteCode),
]);
export type CoReadingSession = typeof coReadingSessions.$inferSelect;
export const insertCoReadingSessionSchema = createInsertSchema(coReadingSessions).omit({ id: true, createdAt: true });
export type InsertCoReadingSession = z.infer<typeof insertCoReadingSessionSchema>;

export const coReadingParticipants = pgTable("co_reading_participants", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => coReadingSessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  currentChapter: integer("current_chapter").default(1),
  joinedAt: timestamp("joined_at").defaultNow(),
  lastSeenAt: timestamp("last_seen_at").defaultNow(),
}, (table) => [
  index("idx_co_reading_participants_session").on(table.sessionId),
  unique("uq_co_reading_participant").on(table.sessionId, table.userId),
]);
export type CoReadingParticipant = typeof coReadingParticipants.$inferSelect;

export const coReadingMessages = pgTable("co_reading_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => coReadingSessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  messageType: varchar("message_type", { length: 20 }).default("chat"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_co_reading_messages_session").on(table.sessionId),
]);
export type CoReadingMessage = typeof coReadingMessages.$inferSelect;
export const insertCoReadingMessageSchema = createInsertSchema(coReadingMessages).omit({ id: true, createdAt: true });
export type InsertCoReadingMessage = z.infer<typeof insertCoReadingMessageSchema>;

// ── CV Studio saved CVs ───────────────────────────────────────────────────────
export const cvSaves = pgTable("cv_saves", {
  id:          serial("id").primaryKey(),
  userId:      varchar("user_id").notNull(),
  name:        varchar("name", { length: 200 }).notNull().default("Untitled CV"),
  latexSource: text("latex_source").notNull(),
  resumeJson:  jsonb("resume_json"),
  pdfFilename: varchar("pdf_filename", { length: 300 }),
  fitStatus:   varchar("fit_status", { length: 20 }),
  industry:    varchar("industry", { length: 100 }),
  pageBudget:  varchar("page_budget", { length: 20 }),
  density:     varchar("density", { length: 20 }),
  createdAt:   timestamp("created_at").defaultNow(),
});
export type CvSave = typeof cvSaves.$inferSelect;

// ── CV Studio compile event log (internal metrics) ──────────────────────────
export const cvCompileEvents = pgTable("cv_compile_events", {
  id:                serial("id").primaryKey(),
  userId:            varchar("user_id"),
  reqId:             varchar("req_id", { length: 16 }),
  eventType:         varchar("event_type", { length: 16 }).notNull(), // 'generate' | 'recompile'
  success:           boolean("success").notNull(),
  totalMs:           integer("total_ms"),
  aiMs:              integer("ai_ms"),
  renderMs:          integer("render_ms"),
  compileMs:         integer("compile_ms"),
  fitStatus:         varchar("fit_status", { length: 32 }),
  repairCount:       integer("repair_count").default(0),
  warnCount:         integer("warn_count").default(0),
  industry:          varchar("industry", { length: 64 }),
  pageBudgetActions: integer("page_budget_actions").default(0),
  pdfSizeKb:         integer("pdf_size_kb").default(0),
  createdAt:         timestamp("created_at").defaultNow(),
});
export type CvCompileEvent = typeof cvCompileEvents.$inferSelect;
