import { db } from './server/db';
import { qaSessions, qaQuestions, qaParticipants } from './shared/schema';

async function setupQASessionsTestData() {
  console.log('Setting up Live Q&A Sessions test data...');

  try {
    // Create test Q&A sessions
    const sessions = await db.insert(qaSessions).values([
      {
        title: "Writing Fantasy Characters: A Deep Dive",
        description: "Join bestselling fantasy author as they discuss creating memorable characters, world-building techniques, and plotting epic adventures. Bring your questions about character development, magic systems, and storytelling.",
        authorId: "9023199", // Using the existing platform owner ID
        bookId: 1,
        chapterId: 1,
        scheduledTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        duration: 90,
        status: "scheduled",
        participantCount: 0,
        maxParticipants: 200,
        tags: ["fantasy", "characters", "world-building"],
        isPublic: true,
        recordingEnabled: true,
        moderationEnabled: true,
        roomId: `qa_${Date.now()}_fantasy`
      },
      {
        title: "Mystery Writing Workshop",
        description: "Learn the art of crafting compelling mysteries. We'll cover plotting techniques, red herrings, and creating satisfying resolutions.",
        authorId: "9023199",
        bookId: 2,
        chapterId: 2,
        scheduledTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago (live)
        duration: 75,
        status: "live",
        participantCount: 45,
        maxParticipants: 150,
        tags: ["mystery", "plotting", "writing-craft"],
        isPublic: true,
        recordingEnabled: true,
        moderationEnabled: true,
        roomId: `qa_${Date.now()}_mystery`
      },
      {
        title: "Romance Writing: Creating Authentic Relationships",
        description: "Bestselling romance author shares secrets for writing believable romantic relationships, developing chemistry between characters, and creating satisfying emotional arcs.",
        authorId: "9023199",
        bookId: 3,
        chapterId: 3,
        scheduledTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
        duration: 60,
        status: "ended",
        participantCount: 89,
        maxParticipants: 120,
        tags: ["romance", "relationships", "character-development"],
        isPublic: true,
        recordingEnabled: true,
        moderationEnabled: false,
        roomId: `qa_${Date.now()}_romance`
      }
    ]).returning();

    console.log(`Created ${sessions.length} Q&A sessions`);

    // Create test questions for the sessions
    const questions = await db.insert(qaQuestions).values([
      {
        sessionId: sessions[0].id,
        userId: "9023199",
        questionText: "How do you balance character development with plot advancement? I find my characters sometimes become too static when I focus on moving the story forward.",
        category: "character",
        isAnonymous: false,
        status: "pending",
        upvotes: 23
      },
      {
        sessionId: sessions[0].id,
        userId: "9023199",
        questionText: "What's your approach to creating believable magic systems? Do you establish all the rules upfront or discover them as you write?",
        category: "worldbuilding",
        isAnonymous: false,
        status: "featured",
        upvotes: 18
      },
      {
        sessionId: sessions[1].id,
        userId: "9023199",
        questionText: "How do you handle writer's block, especially when you're on a deadline?",
        category: "writing_process",
        isAnonymous: false,
        status: "answered",
        upvotes: 31,
        answerContent: "Writer's block is tough! I find that changing my environment helps - sometimes I write in a coffee shop, sometimes in a park. Also, don't be afraid to write badly first. You can always edit a bad page, but you can't edit a blank page.",
        answeredAt: new Date()
      },
      {
        sessionId: sessions[2].id,
        userId: "9023199",
        questionText: "I struggle with writing realistic dialogue. My characters all sound the same. Any tips for developing distinct voices?",
        category: "character",
        isAnonymous: true,
        status: "answered",
        upvotes: 15,
        answerContent: "Give each character a unique speaking pattern, vocabulary level, and emotional tone. Consider their background, education, and personality. Read dialogue aloud to check if it sounds natural and distinct.",
        answeredAt: new Date()
      }
    ]).returning();

    console.log(`Created ${questions.length} Q&A questions`);

    // Create test participants
    const participants = await db.insert(qaParticipants).values([
      {
        sessionId: sessions[1].id, // Live session
        userId: "9023199",
        joinedAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
        isOnline: true
      }
    ]).returning();

    console.log(`Created ${participants.length} Q&A participants`);

    console.log('Q&A Sessions test data setup completed successfully!');
    console.log('Sessions created:');
    sessions.forEach((session, index) => {
      console.log(`  ${index + 1}. ${session.title} (${session.status})`);
    });

  } catch (error) {
    console.error('Error setting up Q&A sessions test data:', error);
  }
}

// Run the setup if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  setupQASessionsTestData().then(() => {
    console.log('Setup complete');
    process.exit(0);
  }).catch((error) => {
    console.error('Setup failed:', error);
    process.exit(1);
  });
}

export { setupQASessionsTestData };