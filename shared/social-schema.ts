import { pgTable, varchar, text, integer, timestamp, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Friend System Schema
export const friendships = pgTable("friendships", {
  id: varchar("id", { length: 255 }).primaryKey(),
  requesterId: varchar("requester_id", { length: 255 }).notNull(),
  recipientId: varchar("recipient_id", { length: 255 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending, accepted, blocked
  createdAt: timestamp("created_at").defaultNow(),
  acceptedAt: timestamp("accepted_at"),
  metadata: json("metadata")
});

export const friendActivities = pgTable("friend_activities", {
  id: varchar("id", { length: 255 }).primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull(),
  friendId: varchar("friend_id", { length: 255 }).notNull(),
  activityType: varchar("activity_type", { length: 50 }).notNull(), // achievement, milestone, level_up, streak
  activityData: json("activity_data").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow()
});

// Mentorship Program Schema
export const mentorships = pgTable("mentorships", {
  id: varchar("id", { length: 255 }).primaryKey(),
  mentorId: varchar("mentor_id", { length: 255 }).notNull(),
  menteeId: varchar("mentee_id", { length: 255 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, completed, paused
  programType: varchar("program_type", { length: 50 }).notNull(), // writing, publishing, reading
  level: varchar("level", { length: 20 }).notNull(), // beginner, intermediate, advanced
  goals: json("goals"),
  progress: json("progress"),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow()
});

export const mentorProfiles = pgTable("mentor_profiles", {
  id: varchar("id", { length: 255 }).primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull(),
  expertise: json("expertise").notNull(), // Array of expertise areas
  experience: text("experience"),
  availability: varchar("availability", { length: 20 }).notNull(), // high, medium, low
  maxMentees: integer("max_mentees").default(3),
  currentMentees: integer("current_mentees").default(0),
  rating: integer("rating").default(5),
  totalSessions: integer("total_sessions").default(0),
  specializations: json("specializations"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});

// Community Challenges Schema
export const communityChallenges = pgTable("community_challenges", {
  id: varchar("id", { length: 255 }).primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  type: varchar("type", { length: 30 }).notNull(), // collaborative, competitive, charity
  category: varchar("category", { length: 30 }).notNull(), // writing, reading, community
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, completed, paused
  targetMetric: varchar("target_metric", { length: 50 }).notNull(), // words_written, books_read, users_helped
  targetValue: integer("target_value").notNull(),
  currentValue: integer("current_value").default(0),
  participantCount: integer("participant_count").default(0),
  maxParticipants: integer("max_participants"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  rewards: json("rewards"),
  rules: json("rules"),
  createdBy: varchar("created_by", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

export const challengeParticipants = pgTable("challenge_participants", {
  id: varchar("id", { length: 255 }).primaryKey(),
  challengeId: varchar("challenge_id", { length: 255 }).notNull(),
  userId: varchar("user_id", { length: 255 }).notNull(),
  contribution: integer("contribution").default(0),
  rank: integer("rank"),
  isTeamLead: boolean("is_team_lead").default(false),
  teamId: varchar("team_id", { length: 255 }),
  joinedAt: timestamp("joined_at").defaultNow(),
  lastActivity: timestamp("last_activity").defaultNow(),
  achievements: json("achievements")
});

// Sharing System Schema
export const socialShares = pgTable("social_shares", {
  id: varchar("id", { length: 255 }).primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull(),
  shareType: varchar("share_type", { length: 30 }).notNull(), // achievement, milestone, progress, story
  contentType: varchar("content_type", { length: 30 }).notNull(), // internal, facebook, twitter, linkedin
  contentId: varchar("content_id", { length: 255 }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 500 }),
  shareData: json("share_data").notNull(),
  visibility: varchar("visibility", { length: 20 }).notNull().default("public"), // public, friends, private
  likes: integer("likes").default(0),
  comments: integer("comments").default(0),
  shares: integer("shares").default(0),
  createdAt: timestamp("created_at").defaultNow()
});

export const shareInteractions = pgTable("share_interactions", {
  id: varchar("id", { length: 255 }).primaryKey(),
  shareId: varchar("share_id", { length: 255 }).notNull(),
  userId: varchar("user_id", { length: 255 }).notNull(),
  interactionType: varchar("interaction_type", { length: 20 }).notNull(), // like, comment, share, view
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow()
});

// Type definitions
export type Friendship = typeof friendships.$inferSelect;
export type InsertFriendship = typeof friendships.$inferInsert;

export type FriendActivity = typeof friendActivities.$inferSelect;
export type InsertFriendActivity = typeof friendActivities.$inferInsert;

export type Mentorship = typeof mentorships.$inferSelect;
export type InsertMentorship = typeof mentorships.$inferInsert;

export type MentorProfile = typeof mentorProfiles.$inferSelect;
export type InsertMentorProfile = typeof mentorProfiles.$inferInsert;

export type CommunityChallenge = typeof communityChallenges.$inferSelect;
export type InsertCommunityChallenge = typeof communityChallenges.$inferInsert;

export type ChallengeParticipant = typeof challengeParticipants.$inferSelect;
export type InsertChallengeParticipant = typeof challengeParticipants.$inferInsert;

export type SocialShare = typeof socialShares.$inferSelect;
export type InsertSocialShare = typeof socialShares.$inferInsert;

export type ShareInteraction = typeof shareInteractions.$inferSelect;
export type InsertShareInteraction = typeof shareInteractions.$inferInsert;

// Zod schemas
export const insertFriendshipSchema = createInsertSchema(friendships);
export const insertFriendActivitySchema = createInsertSchema(friendActivities);
export const insertMentorshipSchema = createInsertSchema(mentorships);
export const insertMentorProfileSchema = createInsertSchema(mentorProfiles);
export const insertCommunityChallengesSchema = createInsertSchema(communityChallenges);
export const insertChallengeParticipantSchema = createInsertSchema(challengeParticipants);
export const insertSocialShareSchema = createInsertSchema(socialShares);
export const insertShareInteractionSchema = createInsertSchema(shareInteractions);