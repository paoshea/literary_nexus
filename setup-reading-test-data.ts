import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import * as schema from './shared/schema';
import { eq, and } from 'drizzle-orm';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, schema });

async function setupReadingTestData() {
  console.log('Setting up Enhanced Book Reading Experience test data...');

  try {
    // Get or create test user
    let [testUser] = await db.select().from(schema.users).where(eq(schema.users.email, 'reader@bookbridge.com'));
    
    if (!testUser) {
      [testUser] = await db.insert(schema.users).values({
        id: 'test_reader_001',
        email: 'reader@bookbridge.com',
        firstName: 'Sarah',
        lastName: 'Reader',
        platformRole: 'reader',
        isAuthor: false,
        lifetimeMember: true,
        joinedAsFoundingMember: true,
      }).returning();
    }

    // Create comprehensive test book
    const [testBook] = await db.insert(schema.books).values({
      isbn: '978-0-123456-78-9',
      title: 'The Digital Renaissance: A Journey Through Innovation',
      author: 'Dr. Elena Martinez',
      description: 'An immersive exploration of how digital technologies are reshaping human creativity, connection, and knowledge.',
      category: 'Technology',
      publishedYear: 2024,
      status: 'published',
      totalPages: 320,
      language: 'English',
      coverImageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400',
    }).returning();

    console.log(`Created test book: "${testBook.title}"`);

    // Create detailed chapters
    const chapters = [
      {
        title: 'The Dawn of Digital Consciousness',
        content: `# Chapter 1: The Dawn of Digital Consciousness

In the quiet moments before dawn, when the world exists in that liminal space between night and day, something remarkable is happening in our digital landscape. We are witnessing the emergence of what I call "digital consciousness" – a collective awakening to the profound ways technology is reshaping not just how we work, but how we think, create, and connect with one another.

## The Awakening

The year 2020 marked a pivotal moment in human history. As the world retreated into isolation, our digital tools became more than mere conveniences – they became lifelines. Video calls replaced handshakes, cloud documents became our shared workspaces, and artificial intelligence began to feel less like science fiction and more like a daily reality.

But this transformation runs deeper than mere adoption of new tools. We are experiencing a fundamental shift in consciousness – a recognition that the boundary between our physical and digital selves is not as clear as we once believed.

## The Convergence

Consider the artist who uses AI to generate initial concepts, then refines them with traditional techniques. Or the writer who collaborates with language models to explore new narrative possibilities. These creators aren't replacing human creativity with artificial intelligence; they're discovering new forms of hybrid creativity that were impossible just a few years ago.

This convergence is happening across every field:

- **Education**: Teachers are creating personalized learning experiences that adapt to each student's unique needs and learning style.
- **Healthcare**: Doctors are using AI to detect patterns in medical images that the human eye might miss, while still relying on their expertise for diagnosis and treatment.
- **Business**: Entrepreneurs are building companies that couldn't exist without sophisticated algorithms, yet still depend on human insight and intuition.

## The Questions We Must Ask

As we stand at this crossroads, we must grapple with fundamental questions about what it means to be human in an increasingly digital world:

- How do we maintain our humanity while embracing technological enhancement?
- What skills and qualities become more valuable as machines become more capable?
- How do we ensure that technology serves to amplify the best of human nature rather than replace it?

These are not merely philosophical questions – they have practical implications for how we design our societies, educate our children, and structure our economies.

## The Path Forward

The path forward requires what I call "conscious integration" – a deliberate, thoughtful approach to incorporating technology into our lives and work. This means:

1. **Mindful Adoption**: Rather than automatically embracing every new tool or platform, we must carefully consider how each technology aligns with our values and goals.

2. **Human-Centered Design**: As we build new systems and processes, we must ensure that human needs, creativity, and well-being remain at the center.

3. **Continuous Learning**: The pace of technological change means we must become lifelong learners, constantly adapting and growing.

4. **Ethical Consideration**: We must grapple with the ethical implications of our technological choices, both individually and collectively.

## The Promise

When we approach technology with consciousness and intentionality, remarkable things become possible. We can create art that was previously unimaginable, solve problems that seemed intractable, and connect with others in ways that transcend physical limitations.

The digital renaissance is not about technology replacing humanity – it's about technology helping us become more fully human. It's about using our tools to amplify our creativity, deepen our connections, and expand our capacity for positive impact.

As we embark on this journey together, we must remember that we are not passive recipients of technological change. We are active participants in shaping the future. The choices we make today about how we integrate technology into our lives will determine whether this digital renaissance fulfills its promise or falls short of its potential.

The dawn is breaking. The question is: What will we create in the light of this new day?`,
        chapterNumber: 1,
        wordCount: 625,
      },
      {
        title: 'The Creative Catalyst: AI as Collaborative Partner',
        content: `# Chapter 2: The Creative Catalyst: AI as Collaborative Partner

The studio is quiet except for the soft hum of computers and the occasional scratch of pencil on paper. Maya, a digital artist, sits before her workstation, engaged in what might be the most fascinating creative process of our time: a collaborative dance between human imagination and artificial intelligence.

## Redefining Collaboration

For centuries, the romantic notion of the solitary genius has dominated our understanding of creativity. The artist alone in their studio, the writer isolated with their thoughts, the composer working in solitude to channel divine inspiration. But this paradigm is shifting in profound ways as artificial intelligence becomes not a replacement for human creativity, but a new kind of creative partner.

Maya's process illustrates this beautifully. She begins with a concept – perhaps a feeling she wants to capture or a story she wants to tell. She describes this vision to an AI image generator, not as a final destination, but as a starting point for exploration.

"The AI helps me see possibilities I wouldn't have considered," Maya explains. "It's like having a creative partner who never gets tired, never runs out of ideas, and can interpret my visions in ways that surprise even me."

## The New Creative Process

This AI-assisted creative process typically unfolds in several phases:

### 1. Ideation and Exploration
The creator begins with a seed idea or inspiration. AI tools help expand this initial concept by generating variations, suggesting alternatives, or providing unexpected interpretations. This phase is about divergent thinking – opening up possibilities rather than narrowing them down.

### 2. Iteration and Refinement
As ideas take shape, the human creator and AI engage in a back-and-forth process of refinement. The human provides feedback, direction, and aesthetic judgment, while the AI rapidly generates new iterations based on this guidance.

### 3. Integration and Enhancement
The creator takes the AI-generated elements and integrates them with their own artistic vision, technical skills, and emotional intelligence. This is where human creativity truly shines – in the curation, combination, and contextualization of raw creative material.

### 4. Final Expression
The finished work bears the fingerprints of both human and artificial intelligence, but it's uniquely the creator's vision. The AI was a tool, a collaborator, a catalyst – but the final artistic decisions, the emotional resonance, and the cultural relevance come from the human creator.

## Beyond Visual Arts

This collaborative model extends far beyond visual arts:

**Writers** are using language models to overcome writer's block, explore different narrative voices, or generate dialogue that they then refine and personalize.

**Musicians** are collaborating with AI to create initial melodic ideas, experiment with harmonies, or generate backing tracks that they can build upon.

**Architects** are using AI to explore structural possibilities, optimize building designs for sustainability, or visualize how their creations will look in different environments.

**Filmmakers** are using AI for script analysis, visual effects generation, and even preliminary editing suggestions.

## The Skills That Matter More

As AI becomes more capable of handling routine creative tasks, certain human skills become even more valuable:

### Aesthetic Judgment
While AI can generate countless variations, humans excel at recognizing what works aesthetically, emotionally, and culturally. This judgment comes from lived experience, cultural understanding, and emotional intelligence.

### Conceptual Thinking
The ability to develop meaningful concepts, themes, and narratives remains distinctly human. AI can help execute these concepts, but the deeper questions of "what should we create?" and "why does this matter?" require human insight.

### Cultural Context
Understanding cultural nuances, historical references, and social implications is crucial for creating work that resonates with audiences. Humans bring this contextual awareness that AI currently lacks.

### Emotional Intelligence
The ability to infuse work with genuine emotion, to understand how others will feel when experiencing the creation, and to navigate the complex emotional landscape of human experience remains a fundamentally human strength.

The creative renaissance is not about humans versus machines. It's about humans with machines, exploring new frontiers of expression and imagination together.`,
        chapterNumber: 2,
        wordCount: 1023,
      },
    ];

    const insertedChapters = [];
    for (const chapter of chapters) {
      const [insertedChapter] = await db.insert(schema.chapters).values({
        bookId: testBook.id,
        ...chapter,
      }).returning();
      insertedChapters.push(insertedChapter);
    }

    console.log(`Created ${insertedChapters.length} detailed chapters`);

    // Create reading progress
    const [readingProgress] = await db.insert(schema.readingProgress).values({
      userId: testUser.id,
      bookId: testBook.id,
      currentChapter: 2,
      totalChapters: 2,
      progressPercentage: '65.5',
      lastReadAt: new Date(),
      conceptsApplied: 3,
    }).returning();

    console.log('Created reading progress');

    // Create comprehensive annotations
    const annotations = [
      {
        type: 'highlight',
        color: 'yellow',
        selectedText: 'digital consciousness – a collective awakening to the profound ways technology is reshaping not just how we work, but how we think, create, and connect with one another',
        note: 'This definition captures what I\'ve been experiencing in my own work with AI tools.',
        chapterNumber: 1,
        position: JSON.stringify({ start: 425, end: 580 }),
        tags: JSON.stringify(['definition', 'consciousness', 'transformation']),
      },
      {
        type: 'bookmark',
        selectedText: 'The Convergence',
        note: 'Important section about hybrid creativity',
        chapterNumber: 1,
        position: JSON.stringify({ start: 1205, end: 1220 }),
        tags: JSON.stringify(['bookmark', 'creativity']),
      },
      {
        type: 'highlight',
        color: 'blue',
        selectedText: 'conscious integration – a deliberate, thoughtful approach to incorporating technology into our lives and work',
        note: 'This approach resonates with how I want to use AI in my creative practice.',
        chapterNumber: 1,
        position: JSON.stringify({ start: 2840, end: 2965 }),
        tags: JSON.stringify(['integration', 'mindfulness', 'approach']),
      },
      {
        type: 'highlight',
        color: 'green',
        selectedText: 'AI helps me see possibilities I wouldn\'t have considered',
        note: 'Perfect example of AI as creative catalyst rather than replacement',
        chapterNumber: 2,
        position: JSON.stringify({ start: 1150, end: 1200 }),
        tags: JSON.stringify(['creativity', 'collaboration', 'possibilities']),
      },
    ];

    const insertedAnnotations = [];
    for (const annotation of annotations) {
      const [insertedAnnotation] = await db.insert(schema.bookAnnotations).values({
        userId: testUser.id,
        bookId: testBook.id,
        ...annotation,
      }).returning();
      insertedAnnotations.push(insertedAnnotation);
    }

    console.log(`Created ${insertedAnnotations.length} annotations`);

    // Create reading preferences
    const [preferences] = await db.insert(schema.readingPreferences).values({
      userId: testUser.id,
      theme: 'sepia',
      fontSize: 16,
      fontFamily: 'Georgia',
      lineHeight: 1.6,
      pageWidth: 'comfortable',
      backgroundColor: '#f4f3ee',
      textColor: '#2c2c2c',
      defaultHighlightColor: 'yellow',
      autoBookmark: true,
      syncAcrossDevices: true,
    }).returning();

    console.log('Created reading preferences');

    // Create reading sessions
    const sessions = [
      {
        bookId: testBook.id,
        chapterId: insertedChapters[0].id,
        sessionStart: new Date(Date.now() - 3600000),
        sessionEnd: new Date(Date.now() - 3000000),
        wordsRead: 625,
        timeSpent: 600,
        deviceType: 'desktop',
        readingSpeed: 62.5,
      },
      {
        bookId: testBook.id,
        chapterId: insertedChapters[1].id,
        sessionStart: new Date(Date.now() - 1800000),
        sessionEnd: new Date(Date.now() - 600000),
        wordsRead: 1023,
        timeSpent: 1200,
        deviceType: 'tablet',
        readingSpeed: 51.15,
      },
    ];

    const insertedSessions = [];
    for (const session of sessions) {
      const [insertedSession] = await db.insert(schema.readingSessions).values({
        userId: testUser.id,
        ...session,
      }).returning();
      insertedSessions.push(insertedSession);
    }

    console.log(`Created ${insertedSessions.length} reading sessions`);

    console.log('\nEnhanced Book Reading Experience test data created successfully!');
    console.log('\nSummary:');
    console.log(`   User: ${testUser.firstName} ${testUser.lastName} (${testUser.email})`);
    console.log(`   Book: "${testBook.title}" by ${testBook.author}`);
    console.log(`   Chapters: ${insertedChapters.length} with detailed content`);
    console.log(`   Annotations: ${insertedAnnotations.length} (highlights, notes, bookmarks)`);
    console.log(`   Progress: ${readingProgress.progressPercentage}% complete`);
    console.log(`   Sessions: ${insertedSessions.length} tracked sessions`);
    console.log(`\n   Access the enhanced reader at: /books/${testBook.id}/read`);

  } catch (error) {
    console.error('Error setting up enhanced reading data:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

setupReadingTestData().catch(console.error);