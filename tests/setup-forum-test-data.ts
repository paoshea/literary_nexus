/**
 * Setup Community Forum Test Data
 * Creates sample forum categories, posts, and replies for testing the real database implementation
 */

import { db } from "./server/db";
import { forumCategories, forumPosts, forumReplies, users } from "./shared/schema";
import { eq } from "drizzle-orm";

async function setupForumTestData() {
  try {
    console.log("Setting up Community Forum test data...");

    // Get an existing user to use as author
    const [existingUser] = await db.select().from(users).limit(1);
    if (!existingUser) {
      console.log("No users found. Please create a user first.");
      return;
    }

    console.log(`Using user ${existingUser.firstName} ${existingUser.lastName} as forum author`);

    // Create forum categories
    const categories = [
      {
        name: "General Discussion",
        slug: "general-discussion",
        description: "Talk about books, reading, and the BookBridge platform",
        color: "#6366f1",
        icon: "MessageSquare",
        sortOrder: 1,
        isActive: true,
        isModerated: false,
        postCount: 0
      },
      {
        name: "Writing Tips",
        slug: "writing-tips",
        description: "Share and discuss writing techniques, tips, and best practices",
        color: "#8b5cf6",
        icon: "PenTool",
        sortOrder: 2,
        isActive: true,
        isModerated: false,
        postCount: 0
      },
      {
        name: "Book Recommendations",
        slug: "book-recommendations",
        description: "Share and discover your next great read",
        color: "#06b6d4",
        icon: "BookOpen",
        sortOrder: 3,
        isActive: true,
        isModerated: false,
        postCount: 0
      },
      {
        name: "Announcements",
        slug: "announcements",
        description: "Official announcements and platform updates",
        color: "#f59e0b",
        icon: "Megaphone",
        sortOrder: 0,
        isActive: true,
        isModerated: true,
        postCount: 0
      }
    ];

    // Insert categories
    const insertedCategories = await db.insert(forumCategories).values(categories).returning();
    console.log(`Created ${insertedCategories.length} forum categories`);

    // Create forum posts
    const posts = [
      {
        categoryId: insertedCategories.find(c => c.slug === 'announcements')!.id,
        authorId: existingUser.id,
        title: "Welcome to the BookBridge Community Forum!",
        slug: `welcome-to-bookbridge-community-${Date.now()}`,
        content: "We're excited to have you join our community of writers and readers. This forum is a place to share your stories, get feedback, connect with fellow book lovers, and discuss all things related to writing and reading. Please be respectful and follow our community guidelines.",
        type: "announcement",
        status: "published",
        isPinned: true,
        isLocked: false,
        viewCount: 0,
        replyCount: 0,
        likeCount: 0,
        tags: ["welcome", "community", "guidelines"],
        lastActivityAt: new Date()
      },
      {
        categoryId: insertedCategories.find(c => c.slug === 'writing-tips')!.id,
        authorId: existingUser.id,
        title: "How do you overcome writer's block?",
        slug: `overcome-writers-block-${Date.now()}`,
        content: "I've been struggling with writer's block for the past week. I have the story outline ready but can't seem to write anything meaningful. What techniques do you use to get back into the writing flow? I'd love to hear your strategies and experiences.",
        type: "discussion",
        status: "published",
        isPinned: false,
        isLocked: false,
        viewCount: 0,
        replyCount: 0,
        likeCount: 0,
        tags: ["writing", "creativity", "tips", "writers-block"],
        lastActivityAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        categoryId: insertedCategories.find(c => c.slug === 'book-recommendations')!.id,
        authorId: existingUser.id,
        title: "Best books for understanding character development",
        slug: `best-books-character-development-${Date.now()}`,
        content: "I'm looking for books that excel in character development. I want to study how great authors create compelling, multi-dimensional characters that readers care about. Any recommendations for both fiction and non-fiction resources?",
        type: "question",
        status: "published",
        isPinned: false,
        isLocked: false,
        viewCount: 0,
        replyCount: 0,
        likeCount: 0,
        tags: ["character-development", "recommendations", "craft"],
        lastActivityAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        categoryId: insertedCategories.find(c => c.slug === 'general-discussion')!.id,
        authorId: existingUser.id,
        title: "Share your current reading list",
        slug: `share-current-reading-list-${Date.now()}`,
        content: "What are you currently reading? I'm always looking for new book recommendations and would love to see what everyone is enjoying right now. Please share your current reads and what you think of them so far!",
        type: "discussion",
        status: "published",
        isPinned: false,
        isLocked: false,
        viewCount: 0,
        replyCount: 0,
        likeCount: 0,
        tags: ["reading", "books", "discussion"],
        lastActivityAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
      }
    ];

    // Insert posts
    const insertedPosts = await db.insert(forumPosts).values(posts).returning();
    console.log(`Created ${insertedPosts.length} forum posts`);

    // Create some sample replies
    const replies = [
      {
        postId: insertedPosts.find(p => p.title.includes("writer's block"))!.id,
        authorId: existingUser.id,
        content: "I find that changing my environment helps a lot. Sometimes I'll go to a coffee shop or even just move to a different room. Also, try writing something completely different for 10 minutes - even if it's terrible, it gets the creative juices flowing again.",
        status: "published",
        level: 0
      },
      {
        postId: insertedPosts.find(p => p.title.includes("character development"))!.id,
        authorId: existingUser.id,
        content: "I highly recommend 'The Anatomy of Story' by John Truby. It has excellent insights into creating compelling characters with clear motivations and growth arcs. Also, studying character-driven novels like those by Donna Tartt can be very instructive.",
        status: "published",
        level: 0
      },
      {
        postId: insertedPosts.find(p => p.title.includes("reading list"))!.id,
        authorId: existingUser.id,
        content: "Currently reading 'Klara and the Sun' by Kazuo Ishiguro. The perspective from an AI character is fascinating and the writing is beautifully understated. Also working through 'Bird by Bird' by Anne Lamott for writing inspiration.",
        status: "published",
        level: 0
      }
    ];

    // Insert replies
    const insertedReplies = await db.insert(forumReplies).values(replies).returning();
    console.log(`Created ${insertedReplies.length} forum replies`);

    // Update post reply counts
    for (const reply of insertedReplies) {
      await db
        .update(forumPosts)
        .set({ 
          replyCount: 1,
          lastReplyId: reply.id,
          lastReplyAt: new Date(),
          lastActivityAt: new Date()
        })
        .where(eq(forumPosts.id, reply.postId));
    }

    // Update category post counts
    const categoryPostCounts = insertedPosts.reduce((acc, post) => {
      acc[post.categoryId] = (acc[post.categoryId] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    for (const [categoryId, count] of Object.entries(categoryPostCounts)) {
      await db
        .update(forumCategories)
        .set({ 
          postCount: count,
          lastPostAt: new Date()
        })
        .where(eq(forumCategories.id, parseInt(categoryId)));
    }

    console.log("✅ Community Forum test data setup completed!");
    console.log("Created:");
    console.log(`- ${insertedCategories.length} forum categories`);
    console.log(`- ${insertedPosts.length} forum posts`);
    console.log(`- ${insertedReplies.length} forum replies`);
    console.log("- Updated post and category counters");

  } catch (error) {
    console.error("❌ Error setting up forum test data:", error);
    throw error;
  }
}

// Run the setup if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  setupForumTestData()
    .then(() => {
      console.log("Forum test data setup completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Failed to setup forum test data:", error);
      process.exit(1);
    });
}

export { setupForumTestData };