#!/usr/bin/env node

/**
 * Setup Enhanced Book Reading Experience Test Data
 * Creates comprehensive test data for the digital reader with annotations, highlights, and reading analytics
 */

const { Pool } = require('@neondatabase/serverless');
const { drizzle } = require('drizzle-orm/neon-serverless');
const schema = require('./shared/schema.ts');
const { eq, and } = require('drizzle-orm');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, schema });

async function setupEnhancedReadingData() {
  console.log('🚀 Setting up Enhanced Book Reading Experience test data...');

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

    // Create comprehensive test book with multiple chapters
    const [testBook] = await db.insert(schema.books).values({
      isbn: '978-0-123456-78-9',
      title: 'The Digital Renaissance: A Journey Through Innovation',
      author: 'Dr. Elena Martinez',
      description: 'An immersive exploration of how digital technologies are reshaping human creativity, connection, and knowledge. This comprehensive guide takes readers through the fascinating intersection of technology and human potential.',
      category: 'Technology',
      publishedYear: 2024,
      status: 'published',
      totalPages: 320,
      language: 'English',
      coverImageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400',
    }).returning();

    console.log(`📚 Created test book: "${testBook.title}"`);

    // Create detailed chapters with rich content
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

## Overcoming Resistance

Not everyone embraces this new collaborative model. Some concerns include:

**Fear of Replacement**: Many creators worry that AI will make human creativity obsolete. However, evidence suggests that AI is more likely to augment human creativity than replace it.

**Authenticity Questions**: Some argue that AI-assisted work is less "authentic" than purely human creation. But this perspective may be too narrow – after all, artists have always used tools to realize their visions.

**Skill Atrophy**: There's concern that relying on AI might lead to the deterioration of fundamental creative skills. This is a valid concern that requires thoughtful balance.

## The Ethical Dimension

As we embrace AI as a creative partner, we must also grapple with important ethical questions:

- How do we ensure fair attribution when AI contributes to creative work?
- What are our responsibilities regarding the data used to train AI systems?
- How do we maintain diversity in creative expression when AI models might introduce bias?
- What happens to traditional creative careers as AI capabilities expand?

## Looking Forward

The future of human-AI creative collaboration is bright, but it requires intentional development. We need:

- **Education systems** that teach both traditional creative skills and AI literacy
- **Tools and platforms** designed specifically for human-AI collaboration
- **Ethical frameworks** for responsible AI use in creative fields
- **Business models** that fairly compensate human creators in an AI-augmented world

## The Ultimate Partnership

At its best, the human-AI creative partnership represents something unprecedented in the history of art and culture: a collaboration between human consciousness and artificial intelligence that amplifies the strengths of both.

Humans bring intention, emotion, cultural context, and aesthetic judgment. AI brings computational power, pattern recognition, rapid iteration, and access to vast datasets of existing creative work.

Together, they can create works that neither could achieve alone – art that is both deeply human and impossibly vast, both emotionally resonant and technically sophisticated.

Maya puts it best: "Working with AI hasn't made me less of an artist. It's made me a different kind of artist – one who can dream bigger dreams and realize visions I never thought possible."

The creative renaissance is not about humans versus machines. It's about humans with machines, exploring new frontiers of expression and imagination together.`,
        chapterNumber: 2,
        wordCount: 1023,
      },
      {
        title: 'The Learning Revolution: Education in the Digital Age',
        content: `# Chapter 3: The Learning Revolution: Education in the Digital Age

The classroom of the future doesn't look like the classrooms of the past. Gone are the rows of identical desks facing a blackboard, replaced by flexible learning spaces where students move freely between individual study, collaborative projects, and immersive digital experiences. But the most profound changes aren't in the furniture or the technology – they're in how we understand learning itself.

## The Personalization Paradigm

At Lincoln Elementary, third-grader Alex struggles with traditional math instruction. In the old model, Alex would fall behind, perhaps labeled as "not a math person," and spend years trying to catch up. But Alex's teacher, Mrs. Chen, has access to something revolutionary: an AI-powered learning system that understands exactly how Alex learns best.

The system has observed Alex's learning patterns over months: he's a visual learner who grasps concepts better when they're presented as stories or games. He learns math more effectively in the morning when his attention is fresh, and he benefits from shorter, more frequent practice sessions rather than long study periods.

Based on this understanding, the AI generates personalized lessons for Alex. Math problems are presented as adventure stories where Alex helps characters solve real-world challenges. Visual representations make abstract concepts concrete. The pacing adapts in real-time to Alex's comprehension level.

## The Teacher as Learning Architect

This transformation doesn't diminish the role of teachers – it elevates it. Mrs. Chen is no longer spending her time delivering the same lesson to 30 different children with 30 different learning styles. Instead, she's become a learning architect, designing experiences and providing the human connection that no AI can replicate.

"I finally have time to do what I became a teacher to do," Mrs. Chen explains. "I can focus on understanding each child as an individual, helping them develop critical thinking skills, and providing the emotional support and encouragement that every learner needs."

### The New Teacher Roles

Modern educators are taking on expanded roles:

**Learning Designer**: Creating and curating experiences that leverage both human and AI capabilities for maximum learning impact.

**Data Interpreter**: Understanding learning analytics to identify patterns and opportunities for each student.

**Emotional Supporter**: Providing the human connection, motivation, and emotional intelligence that remains irreplaceable.

**Critical Thinking Guide**: Helping students develop skills that become more important in an AI-rich world: creativity, critical thinking, ethical reasoning, and complex problem-solving.

## Adaptive Learning Systems

The technology enabling this transformation is increasingly sophisticated. Modern adaptive learning systems can:

### Real-Time Assessment
Rather than waiting for tests or quizzes, AI systems continuously assess understanding through micro-interactions: how long a student pauses before answering, which types of problems they consistently struggle with, and how their performance varies throughout the day.

### Dynamic Content Generation
AI can generate unlimited practice problems, examples, and explanations tailored to each student's current level and learning style. If a student needs more practice with fractions, the system can create hundreds of relevant problems set in contexts that interest that particular student.

### Predictive Intervention
By analyzing patterns in learning data, AI systems can predict when a student is likely to struggle with upcoming concepts and proactively provide additional support or alternative explanations.

### Multimodal Learning
Advanced systems can present information through text, audio, video, interactive simulations, and even virtual reality, automatically selecting the modalities that work best for each learner.

## Breaking Down Educational Barriers

This revolution is democratizing access to high-quality education in unprecedented ways:

### Geographic Barriers
Students in remote or underserved areas can access the same quality of personalized instruction as students in well-funded urban schools.

### Economic Barriers
AI-powered educational tools can provide high-quality tutoring and instruction at a fraction of the cost of traditional private tutoring.

### Learning Differences
Students with dyslexia, ADHD, autism, or other learning differences can receive instruction perfectly tailored to their neurological profiles.

### Language Barriers
Real-time translation and multilingual AI tutors can help students learn in their native language while gradually building proficiency in new languages.

## The Curriculum Revolution

The what of education is changing as dramatically as the how. Traditional subject silos are breaking down in favor of interdisciplinary, project-based learning that mirrors real-world challenges.

### 21st Century Literacies
Modern education must include:

- **Digital Literacy**: Understanding how to navigate, evaluate, and create in digital environments
- **Data Literacy**: The ability to read, interpret, and work with data
- **AI Literacy**: Understanding how AI systems work and how to collaborate effectively with them
- **Media Literacy**: Critically evaluating information sources and understanding bias
- **Emotional Intelligence**: Self-awareness, empathy, and relationship skills

### Skills for an AI World
As AI handles more routine tasks, human skills become more valuable:

- **Creative Problem-Solving**: Approaching challenges from multiple angles and generating novel solutions
- **Complex Communication**: Expressing ideas clearly across different audiences and mediums
- **Ethical Reasoning**: Navigating moral complexities and understanding consequences
- **Adaptability**: Learning new skills quickly and adapting to changing circumstances
- **Collaboration**: Working effectively with both humans and AI systems

## Higher Education Transformation

Universities are also undergoing radical transformation:

### Micro-Credentials and Continuous Learning
Rather than front-loading education in traditional 4-year degrees, professionals are engaging in continuous learning throughout their careers, earning specific skills and credentials as needed.

### AI-Assisted Research
Graduate students and researchers are using AI to process vast amounts of literature, generate hypotheses, and even assist in experimental design, accelerating the pace of discovery.

### Global Classrooms
Virtual and augmented reality technologies are enabling students to attend lectures by world-renowned experts, participate in archaeological digs, or conduct virtual chemistry experiments regardless of their physical location.

## Challenges and Considerations

This educational revolution also presents significant challenges:

### The Digital Divide
Not all students have equal access to the technology and internet connectivity required for AI-powered learning.

### Privacy and Data Security
Educational AI systems collect vast amounts of data about student learning patterns, raising important questions about privacy and data ownership.

### Teacher Training
Educators need extensive professional development to effectively integrate AI tools into their teaching practice.

### Equity and Bias
AI systems can perpetuate or amplify existing biases in educational content and assessment.

### Social and Emotional Development
As learning becomes more individualized and digital, we must ensure students still develop crucial social skills through human interaction.

## The Assessment Revolution

Traditional testing is giving way to more authentic, continuous assessment:

### Portfolio-Based Assessment
Students build comprehensive portfolios demonstrating their learning journey and achievements across multiple domains.

### Real-World Application
Assessment focuses on students' ability to apply knowledge to solve real problems rather than memorize information.

### Peer and Self-Assessment
Students learn to evaluate their own work and provide constructive feedback to peers, developing metacognitive skills.

### AI-Assisted Feedback
AI provides immediate, detailed feedback on student work, helping them improve in real-time rather than waiting for graded assignments.

## Looking Forward: The Learning Society

The ultimate vision is a learning society where education doesn't end with graduation but continues throughout life. AI tutors are available 24/7 to help anyone learn anything. Workplace learning is seamlessly integrated with formal education. Every citizen has access to personalized learning opportunities that help them adapt to changing economic and social conditions.

In this future, learning becomes joyful rather than stressful, personalized rather than standardized, and lifelong rather than front-loaded. Students develop not just knowledge but wisdom – the ability to apply their learning ethically and effectively in service of human flourishing.

## The Human Heart of Learning

Despite all the technological advancement, the heart of education remains fundamentally human. AI can personalize content and pace, but it cannot replace the inspiration of a passionate teacher, the motivation that comes from human connection, or the joy of learning alongside peers.

The learning revolution is not about replacing human educators with machines. It's about freeing human educators to do what they do best: inspire, guide, support, and care for learners as they develop not just academically but as whole human beings.

As we continue to navigate this transformation, we must remember that education is ultimately about human development. Technology is a powerful tool in service of this goal, but the goal itself remains beautifully, irreplaceably human.`,
        chapterNumber: 3,
        wordCount: 1342,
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

    console.log(`📝 Created ${insertedChapters.length} detailed chapters`);

    // Create reading progress
    const [readingProgress] = await db.insert(schema.readingProgress).values({
      userId: testUser.id,
      bookId: testBook.id,
      currentChapter: 2,
      totalChapters: 3,
      progressPercentage: '65.5',
      lastReadAt: new Date(),
      conceptsApplied: 3,
    }).returning();

    console.log('📊 Created reading progress');

    // Create comprehensive annotations
    const annotations = [
      {
        type: 'highlight',
        color: 'yellow',
        selectedText: 'digital consciousness – a collective awakening to the profound ways technology is reshaping not just how we work, but how we think, create, and connect with one another',
        note: 'This definition really captures what I\'ve been experiencing in my own work with AI tools.',
        chapterNumber: 1,
        position: { start: 425, end: 580 },
        tags: ['definition', 'consciousness', 'transformation'],
      },
      {
        type: 'bookmark',
        selectedText: 'The Convergence',
        note: 'Important section about hybrid creativity',
        chapterNumber: 1,
        position: { start: 1205, end: 1220 },
        tags: ['bookmark', 'creativity'],
      },
      {
        type: 'highlight',
        color: 'blue',
        selectedText: 'conscious integration – a deliberate, thoughtful approach to incorporating technology into our lives and work',
        note: 'This approach resonates with how I want to use AI in my creative practice.',
        chapterNumber: 1,
        position: { start: 2840, end: 2965 },
        tags: ['integration', 'mindfulness', 'approach'],
      },
      {
        type: 'highlight',
        color: 'green',
        selectedText: 'AI helps me see possibilities I wouldn\'t have considered',
        note: 'Perfect example of AI as creative catalyst rather than replacement',
        chapterNumber: 2,
        position: { start: 1150, end: 1200 },
        tags: ['creativity', 'collaboration', 'possibilities'],
      },
      {
        type: 'note',
        selectedText: 'Aesthetic Judgment',
        note: 'This is such an important point - AI can generate, but humans bring taste, cultural understanding, and emotional resonance. This skill becomes MORE valuable, not less.',
        chapterNumber: 2,
        position: { start: 3420, end: 3438 },
        tags: ['aesthetics', 'human-skills', 'value'],
      },
      {
        type: 'highlight',
        color: 'purple',
        selectedText: 'personalized lessons for Alex. Math problems are presented as adventure stories where Alex helps characters solve real-world challenges',
        note: 'Love this example of how AI can adapt to individual learning styles',
        chapterNumber: 3,
        position: { start: 1820, end: 1950 },
        tags: ['personalization', 'education', 'learning-styles'],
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

    console.log(`🔖 Created ${insertedAnnotations.length} annotations (highlights, notes, bookmarks)`);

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

    console.log('⚙️ Created reading preferences');

    // Create reading sessions
    const sessions = [
      {
        bookId: testBook.id,
        chapterId: insertedChapters[0].id,
        sessionStart: new Date(Date.now() - 3600000), // 1 hour ago
        sessionEnd: new Date(Date.now() - 3000000), // 50 minutes ago
        wordsRead: 625,
        timeSpent: 600, // 10 minutes
        deviceType: 'desktop',
        readingSpeed: 62.5, // words per minute
      },
      {
        bookId: testBook.id,
        chapterId: insertedChapters[1].id,
        sessionStart: new Date(Date.now() - 1800000), // 30 minutes ago
        sessionEnd: new Date(Date.now() - 600000), // 10 minutes ago
        wordsRead: 1023,
        timeSpent: 1200, // 20 minutes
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

    console.log(`📱 Created ${insertedSessions.length} reading sessions`);

    console.log('\n✅ Enhanced Book Reading Experience test data created successfully!');
    console.log('\n📋 Summary:');
    console.log(`   👤 Test User: ${testUser.firstName} ${testUser.lastName} (${testUser.email})`);
    console.log(`   📚 Test Book: "${testBook.title}" by ${testBook.author}`);
    console.log(`   📝 Chapters: ${insertedChapters.length} with rich content`);
    console.log(`   🔖 Annotations: ${insertedAnnotations.length} (highlights, notes, bookmarks)`);
    console.log(`   📊 Reading Progress: ${readingProgress.progressPercentage}% complete`);
    console.log(`   ⚙️ Reading Preferences: Customized sepia theme`);
    console.log(`   📱 Reading Sessions: ${insertedSessions.length} tracked sessions`);
    console.log('\n🌟 Access the enhanced reader at: /books/' + testBook.id + '/read');

  } catch (error) {
    console.error('❌ Error setting up enhanced reading data:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  setupEnhancedReadingData().catch(console.error);
}

export { setupEnhancedReadingData };