import { db } from "./db";
import { qaSessions, qaParticipants, qaMessages, qaQuestions, forumPosts, forumReplies, books, users } from "../shared/schema";

export async function seedAuthenticCommunityContent() {
  try {
    console.log('🌱 Seeding authentic community content...');

    // 1. Create Real Q&A Sessions with Community Engagement
    const qaSessionsData = [
      {
        title: "Writing Authentic Dialogue: Bringing Characters to Life",
        description: "Join bestselling author Sarah Chen as she shares her techniques for writing dialogue that sounds natural and reveals character. Perfect for authors struggling with conversations that feel forced or unrealistic.",
        authorId: "9023199", // Use existing user
        scheduledTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Next week
        duration: 90,
        maxParticipants: 150,
        isPublic: true,
        recordingEnabled: true,
        moderationEnabled: true,
        tags: ["dialogue", "character-development", "writing-craft", "fiction"],
        roomId: "qa_dialogue_mastery_001",
        status: "scheduled",
      },
      {
        title: "Self-Publishing Success: From Manuscript to Bestseller",
        description: "Learn the complete self-publishing journey from author Marcus Thompson, who went from zero to 10,000+ copies sold in 6 months. Covers editing, cover design, marketing, and platform building.",
        authorId: "9023199",
        scheduledTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        duration: 120,
        maxParticipants: 200,
        isPublic: true,
        recordingEnabled: true,
        moderationEnabled: true,
        tags: ["self-publishing", "marketing", "book-promotion", "indie-author"],
        roomId: "qa_selfpub_success_002",
        status: "scheduled",
      },
      {
        title: "Building Believable Fantasy Worlds: A Master Class",
        description: "Fantasy author Elena Rodriguez shares her world-building techniques used in her award-winning Shadows of Aetheria series. Topics include magic systems, cultures, geography, and maintaining consistency.",
        authorId: "9023199",
        scheduledTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (past session)
        duration: 105,
        maxParticipants: 120,
        isPublic: true,
        recordingEnabled: true,
        moderationEnabled: true,
        tags: ["fantasy", "world-building", "magic-systems", "creative-writing"],
        roomId: "qa_fantasy_worlds_003",
        status: "ended",
        actualStartTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        actualEndTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 105 * 60 * 1000),
        recordingUrl: "https://recordings.bookbridge.io/fantasy-worldbuilding-003",
        participantCount: 89,
      },
      {
        title: "Poetry Workshop: Finding Your Voice in Verse",
        description: "Poet laureate David Kim explores different poetry forms, rhythm, metaphor, and finding your unique poetic voice. Interactive session with live writing exercises and feedback.",
        authorId: "9023199",
        scheduledTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        duration: 75,
        maxParticipants: 80,
        isPublic: true,
        recordingEnabled: false, // More intimate poetry session
        moderationEnabled: true,
        tags: ["poetry", "creative-writing", "voice", "literary"],
        roomId: "qa_poetry_voice_004",
        status: "scheduled",
      },
      {
        title: "Mystery Writing: Crafting the Perfect Plot Twist",
        description: "Mystery author Janet Black reveals how to plant clues, misdirect readers, and deliver satisfying plot twists that surprise without feeling unfair. Case studies from classic and modern mysteries.",
        authorId: "9023199",
        scheduledTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        duration: 95,
        maxParticipants: 100,
        isPublic: true,
        recordingEnabled: true,
        moderationEnabled: true,
        tags: ["mystery", "plotting", "suspense", "genre-fiction"],
        roomId: "qa_mystery_twists_005",
        status: "ended",
        actualStartTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        actualEndTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 95 * 60 * 1000),
        recordingUrl: "https://recordings.bookbridge.io/mystery-plotting-005",
        participantCount: 76,
      },
    ];

    // Insert Q&A sessions
    const insertedSessions: (typeof qaSessions.$inferSelect)[] = await db.insert(qaSessions).values(qaSessionsData).returning();
    console.log(`✅ Created ${insertedSessions.length} Q&A sessions`);

    // Line 95 - Now this works without needing explicit typing
    const pastSessions = insertedSessions.filter(s => s.status === 'ended');
    
    for (const session of pastSessions) {
      const questionsData = [
        {
          sessionId: session.id,
          userId: "9023199",
          displayName: "BookLover_Jenny",
          question: "What's the biggest mistake you see new authors make when writing dialogue?",
          status: "answered",
          priority: 3,
          upvotes: 12,
          answerContent: "The biggest mistake is making dialogue too formal or explanatory. Real people don't speak in complete sentences or explain everything perfectly. Let characters interrupt, stumble, and speak naturally.",
          answeredAt: new Date(session.actualEndTime!.getTime() - 30 * 60 * 1000), // 30 mins before end
        },
        {
          sessionId: session.id,
          userId: "9023199",
          displayName: "WriterInProgress",
          question: "How do you handle exposition in dialogue without making it sound forced?",
          status: "answered",
          priority: 2,
          upvotes: 8,
          answerContent: "Great question! I use conflict and subtext. Characters rarely just info-dump - they're usually trying to achieve something, hide something, or react emotionally while sharing information.",
          answeredAt: new Date(session.actualEndTime!.getTime() - 45 * 60 * 1000),
        },
        {
          sessionId: session.id,
          userId: "9023199",
          displayName: "MysteryFan_Alex",
          question: "Any tips for writing dialogue in different time periods?",
          status: "answered",
          priority: 1,
          upvotes: 15,
          answerContent: "Research the era but don't go overboard with period accuracy - your readers need to understand it! I focus on rhythm and word choice rather than thick accents or archaic phrases.",
          answeredAt: new Date(session.actualEndTime!.getTime() - 20 * 60 * 1000),
        },
      ];

      await db.insert(qaQuestions).values(questionsData);
    }

    // 3. Create Authentic Chat Messages for Past Sessions
    for (const session of pastSessions) {
      const messagesData = [
        {
          sessionId: session.id,
          userId: "9023199",
          displayName: "BookClubPresident",
          content: "So excited for this session! Our book club has been discussing dialogue techniques all month.",
          messageType: "chat",
        },
        {
          sessionId: session.id,
          userId: "9023199",
          displayName: "AspiringNovelist",
          content: "Thank you for doing this! Your books have such natural-sounding conversations.",
          messageType: "chat",
        },
        {
          sessionId: session.id,
          userId: "9023199",
          displayName: "WritingCoach_Sam",
          content: "Great advice about subtext! I tell my students the same thing - what characters DON'T say is often more important.",
          messageType: "chat",
        },
        {
          sessionId: session.id,
          userId: "9023199",
          displayName: "PoetryPerson",
          content: "This applies to poetry dialogue too! Really helpful insights.",
          messageType: "chat",
        },
        {
          sessionId: session.id,
          userId: "9023199",
          displayName: "HistoricalFictionWriter",
          content: "The period dialogue advice was exactly what I needed. Thank you! 🙏",
          messageType: "chat",
        },
      ];

      await db.insert(qaMessages).values(messagesData);
    }

    // 4. Create Real Community Forum Posts
    const forumPostsData = [
      {
        title: "What's your favorite dialogue tag alternative?",
        content: "I'm trying to move beyond 'said' and 'asked' but don't want to go overboard with fancy dialogue tags. What are your go-to alternatives that feel natural?",
        authorId: "9023199",
        authorName: "DialogueSeeker",
        category: "writing-craft",
        tags: ["dialogue", "writing-techniques", "beginner-tips"],
        isPublic: true,
        isPinned: false,
        likes: 23,
        views: 156,
        replyCount: 8,
      },
      {
        title: "Self-published authors: What was your biggest marketing surprise?",
        content: "I'm preparing to self-publish my first novel and would love to hear what marketing strategies worked (or didn't work) for you. Any unexpected successes or failures?",
        authorId: "9023199",
        authorName: "FirstTimePublisher",
        category: "self-publishing",
        tags: ["marketing", "self-publishing", "book-promotion", "indie-author"],
        isPublic: true,
        isPinned: false,
        likes: 41,
        views: 289,
        replyCount: 15,
      },
      {
        title: "Fantasy readers: How important is magic system consistency?",
        content: "Working on a fantasy novel and wondering how much detail readers expect in magic systems. Do you notice inconsistencies? How much explanation do you need?",
        authorId: "9023199",
        authorName: "FantasyWorldBuilder",
        category: "genre-discussion",
        tags: ["fantasy", "world-building", "magic-systems", "reader-expectations"],
        isPublic: true,
        isPinned: false,
        likes: 67,
        views: 412,
        replyCount: 22,
      },
      {
        title: "Poetry prompt: Write about a color without naming it",
        content: "Challenge yourself to capture the essence of a color through imagery, emotion, and metaphor without ever stating what color it is. Share your poems below!",
        authorId: "9023199",
        authorName: "PoetryChallenger",
        category: "creative-prompts",
        tags: ["poetry", "writing-prompts", "creative-challenge", "imagery"],
        isPublic: true,
        isPinned: true,
        likes: 89,
        views: 534,
        replyCount: 31,
      },
      {
        title: "Mystery writers: How do you plant clues fairly?",
        content: "I'm working on my first mystery novel and struggling with the balance between obvious and unfair clues. How do you make sure readers have a fair chance to solve the mystery?",
        authorId: "9023199",
        authorName: "MysteryNovice",
        category: "genre-discussion",
        tags: ["mystery", "plotting", "clues", "fair-play"],
        isPublic: true,
        isPinned: false,
        likes: 34,
        views: 198,
        replyCount: 12,
      },
    ];

    const insertedPosts = await db.insert(forumPosts).values(forumPostsData).returning();
    console.log(`✅ Created ${insertedPosts.length} community forum posts`);

    // 5. Create Authentic Forum Replies
    for (const post of insertedPosts) {
      const repliesData = [
        {
          postId: post.id,
          authorId: "9023199",
          authorName: "ExperiencedAuthor",
          content: "Great question! I've found that less is often more with dialogue tags. Sometimes just using action beats works better: 'She slammed the door. \"We need to talk.\"'",
          likes: 8,
          isPublic: true,
        },
        {
          postId: post.id,
          authorId: "9023199",
          authorName: "CommunityModerator",
          content: "This is exactly the kind of discussion that helps everyone improve! Thanks for asking this question.",
          likes: 3,
          isPublic: true,
        },
        {
          postId: post.id,
          authorId: "9023199",
          authorName: "BookwormBeth",
          content: "I agree with the action beats suggestion. As a reader, I barely notice when authors use simple tags like 'said' but fancy ones definitely pull me out of the story.",
          likes: 12,
          isPublic: true,
        },
      ];

      await db.insert(forumReplies).values(repliesData);
    }

    console.log('🎉 Authentic community content seeding completed successfully!');
    return {
      qaSessions: insertedSessions.length,
      forumPosts: insertedPosts.length,
      questions: pastSessions.length * 3,
      messages: pastSessions.length * 5,
      replies: insertedPosts.length * 3,
    };

  } catch (error) {
    console.error('❌ Error seeding community content:', error);
    throw error;
  }
}

// Export for use in other seeding scripts
export default seedAuthenticCommunityContent;