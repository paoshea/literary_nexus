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
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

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
  subscriptionTier: varchar("subscription_tier").default("free"), // free, premium, vip, enterprise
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
  createdAt: timestamp("created_at").defaultNow(),
});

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
  parentMessageId: integer("parent_message_id").references(() => messages.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Community forum posts
export const forumPosts = pgTable("forum_posts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  likes: integer("likes").default(0),
  replyCount: integer("reply_count").default(0),
  isPinned: boolean("is_pinned").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Forum post replies
export const forumReplies = pgTable("forum_replies", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").references(() => forumPosts.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
  content: text("content").notNull(),
  likes: integer("likes").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reading progress tracking
export const readingProgress = pgTable("reading_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  organizationId: integer("organization_id").references(() => organizations.id),
  currentChapter: integer("current_chapter").default(1),
  totalChapters: integer("total_chapters"),
  progressPercentage: integer("progress_percentage").default(0),
  conceptsApplied: integer("concepts_applied").default(0),
  lastReadAt: timestamp("last_read_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.bookId)
]);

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
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.bookId, table.chapterNumber)
]);

// Notifications for real-time updates
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // 'message', 'book_update', 'author_activity', 'live_session', 'forum_reply'
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  actionUrl: varchar("action_url"),
  metadata: jsonb("metadata"), // Store additional data like bookId, authorName, etc.
  organizationId: integer("organization_id").references(() => organizations.id),
  createdAt: timestamp("created_at").defaultNow(),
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

export const forumPostsRelations = relations(forumPosts, ({ one, many }) => ({
  user: one(users, {
    fields: [forumPosts.userId],
    references: [users.id],
  }),
  book: one(books, {
    fields: [forumPosts.bookId],
    references: [books.id],
  }),
  replies: many(forumReplies),
}));

export const forumRepliesRelations = relations(forumReplies, ({ one }) => ({
  post: one(forumPosts, {
    fields: [forumReplies.postId],
    references: [forumPosts.id],
  }),
  user: one(users, {
    fields: [forumReplies.userId],
    references: [users.id],
  }),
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

export const chaptersRelations = relations(chapters, ({ one }) => ({
  book: one(books, {
    fields: [chapters.bookId],
    references: [books.id],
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

export const insertForumPostSchema = createInsertSchema(forumPosts).omit({
  id: true,
  likes: true,
  replyCount: true,
  createdAt: true,
});

export const insertForumReplySchema = createInsertSchema(forumReplies).omit({
  id: true,
  likes: true,
  createdAt: true,
});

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

export const insertChapterSchema = createInsertSchema(chapters).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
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

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Organization = typeof organizations.$inferSelect;
export type OrganizationMembership = typeof organizationMemberships.$inferSelect;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type Book = typeof books.$inferSelect;
export type BookOwnership = typeof bookOwnerships.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type ForumPost = typeof forumPosts.$inferSelect;
export type ForumReply = typeof forumReplies.$inferSelect;
export type ReadingProgress = typeof readingProgress.$inferSelect;
export type LiveSession = typeof liveSessions.$inferSelect;
export type Chapter = typeof chapters.$inferSelect;
export type Notification = typeof notifications.$inferSelect;

export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type InsertOrganizationMembership = z.infer<typeof insertOrganizationMembershipSchema>;
export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type InsertBook = z.infer<typeof insertBookSchema>;
export type InsertBookOwnership = z.infer<typeof insertBookOwnershipSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type InsertForumReply = z.infer<typeof insertForumReplySchema>;
export type InsertReadingProgress = z.infer<typeof insertReadingProgressSchema>;
export type InsertLiveSession = z.infer<typeof insertLiveSessionSchema>;
export type InsertChapter = z.infer<typeof insertChapterSchema>;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
