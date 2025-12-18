import { db } from '../db';
import { 
  educationalTutorSessions,
  familyMembers,
  parentalControls,
  books,
  chapters,
  type EducationalTutorSession,
  type ParentalControls,
} from '@shared/schema';
import { eq, and, desc } from 'drizzle-orm';
import { familyPlanService } from './family-plan-service';

interface TutorMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

interface LearningObjective {
  id: string;
  description: string;
  completed: boolean;
  completedAt?: Date;
}

const SESSION_TYPES = {
  reading_comprehension: {
    name: 'Reading Comprehension',
    description: 'Help understand and analyze what you read',
    systemPrompt: `You are a friendly, encouraging educational tutor helping a young reader understand their book. 
    Use age-appropriate language and encourage critical thinking. Ask follow-up questions to check understanding.
    Be patient and supportive. Celebrate their insights and gently guide them when they struggle.`,
  },
  vocabulary: {
    name: 'Vocabulary Builder',
    description: 'Learn new words and their meanings',
    systemPrompt: `You are a vocabulary tutor helping a young learner expand their word knowledge.
    When teaching new words: 1) Give a simple definition, 2) Use it in a sentence, 3) Ask them to use it.
    Make learning fun with word games and connections to their reading.`,
  },
  writing_help: {
    name: 'Writing Assistant',
    description: 'Get help with your own writing',
    systemPrompt: `You are a creative writing coach for young writers. Be encouraging and constructive.
    Help them brainstorm ideas, structure their thoughts, and improve their writing.
    Never write for them - guide them to discover their own voice.`,
  },
  book_discussion: {
    name: 'Book Discussion',
    description: 'Talk about books and stories',
    systemPrompt: `You are a book club leader for young readers. Make discussions engaging and fun.
    Ask thought-provoking questions about characters, themes, and plot.
    Encourage them to share their opinions and connect stories to their own lives.`,
  },
  literary_analysis: {
    name: 'Literary Analysis',
    description: 'Explore themes and literary techniques',
    systemPrompt: `You are a gentle literature teacher helping young readers discover deeper meanings.
    Introduce literary concepts (theme, symbolism, foreshadowing) in accessible ways.
    Use examples from their book to illustrate concepts.`,
  },
};

export class EducationalTutorService {
  async startSession(
    familyId: number,
    userId: string,
    sessionType: keyof typeof SESSION_TYPES,
    bookId?: number,
    chapterId?: number
  ): Promise<EducationalTutorSession> {
    const membership = await db
      .select()
      .from(familyMembers)
      .where(and(
        eq(familyMembers.familyId, familyId),
        eq(familyMembers.userId, userId),
        eq(familyMembers.isActive, true)
      ))
      .limit(1);

    if (!membership.length) {
      throw new Error('User is not a member of this family');
    }

    const controls = await familyPlanService.getParentalControls(familyId, userId);
    if (controls && !controls.allowAiTutor) {
      throw new Error('AI Tutor is not enabled for this account');
    }

    const creditResult = await familyPlanService.useCredits(
      familyId,
      userId,
      1,
      'ai_tutor',
      `Started ${SESSION_TYPES[sessionType].name} session`
    );

    if (!creditResult.success) {
      throw new Error('Insufficient family AI credits');
    }

    let bookInfo = null;
    if (bookId) {
      const [book] = await db.select().from(books).where(eq(books.id, bookId)).limit(1);
      bookInfo = book;
    }

    const initialMessage: TutorMessage = {
      role: 'assistant',
      content: this.getWelcomeMessage(sessionType, bookInfo?.title),
      timestamp: new Date(),
    };

    const learningObjectives: LearningObjective[] = this.generateObjectives(sessionType);

    const [session] = await db
      .insert(educationalTutorSessions)
      .values({
        familyId,
        userId,
        sessionType,
        bookId,
        chapterId,
        conversationHistory: [initialMessage],
        learningObjectives,
        creditsUsed: 1,
      })
      .returning();

    return session;
  }

  async continueSession(
    sessionId: number,
    userId: string,
    userMessage: string
  ): Promise<{ session: EducationalTutorSession; response: string }> {
    const [session] = await db
      .select()
      .from(educationalTutorSessions)
      .where(eq(educationalTutorSessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.userId !== userId) {
      throw new Error('Unauthorized access to session');
    }

    if (session.completedAt) {
      throw new Error('Session has already been completed');
    }

    const creditResult = await familyPlanService.useCredits(
      session.familyId,
      userId,
      1,
      'ai_tutor',
      'Continued tutor session'
    );

    if (!creditResult.success) {
      throw new Error('Insufficient family AI credits');
    }

    const history = (session.conversationHistory as TutorMessage[]) || [];
    
    const newUserMessage: TutorMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    };
    history.push(newUserMessage);

    const response = await this.generateTutorResponse(
      session.sessionType,
      history,
      session.difficultyLevel || 'age_appropriate'
    );

    const assistantMessage: TutorMessage = {
      role: 'assistant',
      content: response,
      timestamp: new Date(),
    };
    history.push(assistantMessage);

    const [updatedSession] = await db
      .update(educationalTutorSessions)
      .set({
        conversationHistory: history,
        creditsUsed: (session.creditsUsed || 0) + 1,
      })
      .where(eq(educationalTutorSessions.id, sessionId))
      .returning();

    return { session: updatedSession, response };
  }

  async endSession(sessionId: number, userId: string, progressNotes?: string): Promise<EducationalTutorSession> {
    const [session] = await db
      .select()
      .from(educationalTutorSessions)
      .where(eq(educationalTutorSessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.userId !== userId) {
      throw new Error('Unauthorized access to session');
    }

    const history = session.conversationHistory as TutorMessage[];
    const duration = history.length > 0 
      ? Math.round((new Date().getTime() - new Date(history[0].timestamp).getTime()) / 60000)
      : 0;

    const [completed] = await db
      .update(educationalTutorSessions)
      .set({
        completedAt: new Date(),
        duration,
        progressNotes,
      })
      .where(eq(educationalTutorSessions.id, sessionId))
      .returning();

    await familyPlanService.logReadingActivity(
      session.familyId,
      userId,
      'ai_tutor_session',
      session.bookId || undefined,
      {
        sessionType: session.sessionType,
        duration,
        aiTutorInteractions: history.length,
      }
    );

    return completed;
  }

  async getUserSessions(familyId: number, userId: string, limit: number = 20): Promise<EducationalTutorSession[]> {
    const sessions = await db
      .select()
      .from(educationalTutorSessions)
      .where(and(
        eq(educationalTutorSessions.familyId, familyId),
        eq(educationalTutorSessions.userId, userId)
      ))
      .orderBy(desc(educationalTutorSessions.createdAt))
      .limit(limit);

    return sessions;
  }

  async getSessionForParentReview(familyId: number, parentUserId: string): Promise<EducationalTutorSession[]> {
    const childControls = await db
      .select()
      .from(parentalControls)
      .where(and(
        eq(parentalControls.familyId, familyId),
        eq(parentalControls.parentUserId, parentUserId)
      ));

    const childUserIds = childControls.map((c: ParentalControls) => c.childUserId);
    
    if (childUserIds.length === 0) {
      return [];
    }

    const sessions = await db
      .select()
      .from(educationalTutorSessions)
      .where(eq(educationalTutorSessions.familyId, familyId))
      .orderBy(desc(educationalTutorSessions.createdAt))
      .limit(50);

    return sessions.filter((s: EducationalTutorSession) => childUserIds.includes(s.userId));
  }

  async addParentReview(sessionId: number, parentUserId: string, notes: string): Promise<EducationalTutorSession> {
    const [session] = await db
      .select()
      .from(educationalTutorSessions)
      .where(eq(educationalTutorSessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new Error('Session not found');
    }

    const controls = await db
      .select()
      .from(parentalControls)
      .where(and(
        eq(parentalControls.familyId, session.familyId),
        eq(parentalControls.childUserId, session.userId),
        eq(parentalControls.parentUserId, parentUserId)
      ))
      .limit(1);

    if (!controls.length) {
      throw new Error('Not authorized to review this session');
    }

    const [updated] = await db
      .update(educationalTutorSessions)
      .set({
        parentReviewed: true,
        parentNotes: notes,
      })
      .where(eq(educationalTutorSessions.id, sessionId))
      .returning();

    return updated;
  }

  getSessionTypes() {
    return Object.entries(SESSION_TYPES).map(([key, value]) => ({
      id: key,
      ...value,
    }));
  }

  private getWelcomeMessage(sessionType: keyof typeof SESSION_TYPES, bookTitle?: string): string {
    const messages: Record<string, string> = {
      reading_comprehension: bookTitle 
        ? `Hi there! I'm so excited to help you explore "${bookTitle}" together! What part of the story are you reading right now? Tell me what's happening!`
        : `Hello, young reader! I'm here to help you understand your books better. What book are you reading today?`,
      vocabulary: `Hey there, word explorer! Ready to discover some awesome new words? We can learn words from your book or any words you're curious about. What would you like to explore?`,
      writing_help: `Hi, future author! I'm here to help you with your writing. Whether you're starting a new story, working on a school project, or just want to practice, I'm here to help. What are you working on?`,
      book_discussion: bookTitle
        ? `Welcome to our book club chat! I'd love to hear your thoughts about "${bookTitle}". What do you think of the story so far?`
        : `Welcome to our book discussion! I love talking about books. What have you been reading lately?`,
      literary_analysis: bookTitle
        ? `Hello, literary detective! Let's dive deep into "${bookTitle}" together. We'll look for hidden meanings and cool writing tricks. Ready to explore?`
        : `Hello! Ready to become a literature detective? We'll learn to find hidden meanings and understand why authors write the way they do. What book should we analyze?`,
    };

    return messages[sessionType] || messages.reading_comprehension;
  }

  private generateObjectives(sessionType: keyof typeof SESSION_TYPES): LearningObjective[] {
    const objectivesByType: Record<string, string[]> = {
      reading_comprehension: [
        'Identify the main characters',
        'Understand the story setting',
        'Summarize what happened',
        'Make a prediction about what might happen next',
      ],
      vocabulary: [
        'Learn 3 new words',
        'Use new words in sentences',
        'Connect words to the story context',
      ],
      writing_help: [
        'Brainstorm ideas',
        'Create an outline or plan',
        'Write a first draft of one section',
        'Review and improve your writing',
      ],
      book_discussion: [
        'Share your opinion about a character',
        'Discuss a theme from the book',
        'Connect the story to your own life',
      ],
      literary_analysis: [
        'Identify one theme in the story',
        'Find an example of figurative language',
        'Explain why the author made a writing choice',
      ],
    };

    return (objectivesByType[sessionType] || []).map((desc, index) => ({
      id: `obj_${index + 1}`,
      description: desc,
      completed: false,
    }));
  }

  private async generateTutorResponse(
    sessionType: string,
    history: TutorMessage[],
    difficulty: string
  ): Promise<string> {
    const typeInfo = SESSION_TYPES[sessionType as keyof typeof SESSION_TYPES];
    const lastUserMessage = history.filter(m => m.role === 'user').pop();

    if (!lastUserMessage) {
      return "I'm sorry, I didn't catch that. Could you tell me more about what you'd like to explore?";
    }

    const responses = this.getContextualResponses(sessionType, lastUserMessage.content);
    const randomIndex = Math.floor(Math.random() * responses.length);
    return responses[randomIndex];
  }

  private getContextualResponses(sessionType: string, userMessage: string): string[] {
    const message = userMessage.toLowerCase();

    if (message.includes('help') || message.includes('don\'t understand')) {
      return [
        "No worries! Let's break this down together. Can you tell me what part is confusing?",
        "That's okay! Learning takes time. Let's look at it step by step.",
        "Great question! Let me explain it in a different way.",
      ];
    }

    if (message.includes('character') || message.includes('person')) {
      return [
        "That's a great character to focus on! What do you think motivates them?",
        "Good observation! How do you think this character feels in this part of the story?",
        "Interesting! What words does the author use to describe this character?",
      ];
    }

    if (message.includes('why') || message.includes('how')) {
      return [
        "That's a thoughtful question! What clues in the text might help us figure that out?",
        "Great thinking! Let's look for evidence in the story together.",
        "I love that you're asking 'why'! That's what good readers do. What's your guess?",
      ];
    }

    return [
      "That's interesting! Tell me more about what you think.",
      "Great insight! What made you think of that?",
      "I like how you're thinking about this. What do you notice next?",
      "Good observation! How does that connect to what happened earlier in the story?",
    ];
  }
}

export const educationalTutorService = new EducationalTutorService();
