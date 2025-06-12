import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from 'ws';

// Database setup
neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set. Did you forget to provision a database?");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool });

async function setupChapterCollaborationData() {
  console.log('Setting up Chapter Collaboration demo data...');

  try {
    // Create a sample book with chapters for collaboration
    const bookResult = await db.execute(`
      INSERT INTO books (isbn, title, author, description, category, author_user_id, status, visibility)
      VALUES (
        '978-0-123456-78-9',
        'The Art of Multi-Author Collaboration',
        'Various Authors',
        'A comprehensive guide to collaborative writing featuring multiple authors working together on a single masterpiece.',
        'Writing & Publishing',
        '9023199',
        'published',
        'public'
      )
      ON CONFLICT (isbn) DO UPDATE SET
        title = EXCLUDED.title,
        author = EXCLUDED.author,
        description = EXCLUDED.description,
        category = EXCLUDED.category,
        author_user_id = EXCLUDED.author_user_id,
        status = EXCLUDED.status,
        visibility = EXCLUDED.visibility
      RETURNING id;
    `);

    const bookId = bookResult.rows[0]?.id;
    console.log(`Created/Updated book with ID: ${bookId}`);

    if (!bookId) {
      throw new Error('Failed to create or retrieve book');
    }

    // Create sample chapters with different collaboration statuses
    const chapters = [
      {
        title: 'Introduction to Collaborative Writing',
        chapterNumber: 1,
        content: 'Welcome to the world of collaborative writing where multiple authors contribute to a single work...',
        assignedAuthorId: '9023199',
        chapterColor: '#3b82f6',
        editingStatus: 'available',
        wordCount: 1250
      },
      {
        title: 'Setting Up Your Writing Team',
        chapterNumber: 2,
        content: 'Building an effective writing team requires careful consideration of each member\'s strengths...',
        assignedAuthorId: 'author_001',
        chapterColor: '#10b981',
        editingStatus: 'editing',
        wordCount: 1850,
        currentEditorId: 'author_001',
        editingStartedAt: new Date()
      },
      {
        title: 'Communication Strategies',
        chapterNumber: 3,
        content: 'Effective communication is the backbone of successful collaborative writing projects...',
        assignedAuthorId: 'author_002',
        chapterColor: '#f59e0b',
        editingStatus: 'locked',
        wordCount: 2100,
        lockedBy: 'author_002',
        lockedAt: new Date(),
        lockReason: 'Under major revision - incorporating feedback from beta readers'
      },
      {
        title: 'Version Control and Document Management',
        chapterNumber: 4,
        content: 'Managing multiple versions and tracking changes becomes crucial when multiple authors are involved...',
        assignedAuthorId: 'author_003',
        chapterColor: '#f43f5e',
        editingStatus: 'available',
        wordCount: 1975,
        lastEditedBy: 'author_003',
        collaboratorIds: ['author_001', 'author_004']
      },
      {
        title: 'Conflict Resolution in Writing Teams',
        chapterNumber: 5,
        content: 'When creative minds collaborate, disagreements are inevitable. Here\'s how to handle them...',
        assignedAuthorId: 'author_004',
        chapterColor: '#8b5cf6',
        editingStatus: 'available',
        wordCount: 1650,
        collaboratorIds: ['author_002', 'author_003']
      },
      {
        title: 'Quality Assurance and Editing',
        chapterNumber: 6,
        content: 'Maintaining consistent quality across multiple authors requires systematic editing processes...',
        assignedAuthorId: 'author_005',
        chapterColor: '#f97316',
        editingStatus: 'available',
        wordCount: 2250
      },
      {
        title: 'Publishing and Distribution',
        chapterNumber: 7,
        content: 'The final stage of collaborative writing involves coordinated publishing and marketing efforts...',
        assignedAuthorId: 'author_001',
        chapterColor: '#14b8a6',
        editingStatus: 'available',
        wordCount: 1800,
        isPublished: true
      },
      {
        title: 'Future of Collaborative Writing',
        chapterNumber: 8,
        content: 'Looking ahead at emerging technologies and methodologies in collaborative writing...',
        assignedAuthorId: 'author_006',
        chapterColor: '#ec4899',
        editingStatus: 'available',
        wordCount: 1425
      }
    ];

    // Insert chapters
    for (const chapter of chapters) {
      await db.execute(`
        INSERT INTO chapters (
          book_id, title, chapter_number, content, assigned_author_id, chapter_color,
          editing_status, word_count, current_editor_id, editing_started_at,
          locked_by, locked_at, lock_reason, last_edited_by, collaborator_ids, is_published
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16
        )
        ON CONFLICT (book_id, chapter_number) DO UPDATE SET
          title = EXCLUDED.title,
          content = EXCLUDED.content,
          assigned_author_id = EXCLUDED.assigned_author_id,
          chapter_color = EXCLUDED.chapter_color,
          editing_status = EXCLUDED.editing_status,
          word_count = EXCLUDED.word_count,
          current_editor_id = EXCLUDED.current_editor_id,
          editing_started_at = EXCLUDED.editing_started_at,
          locked_by = EXCLUDED.locked_by,
          locked_at = EXCLUDED.locked_at,
          lock_reason = EXCLUDED.lock_reason,
          last_edited_by = EXCLUDED.last_edited_by,
          collaborator_ids = EXCLUDED.collaborator_ids,
          is_published = EXCLUDED.is_published;
      `, [
        bookId,
        chapter.title,
        chapter.chapterNumber,
        chapter.content,
        chapter.assignedAuthorId,
        chapter.chapterColor,
        chapter.editingStatus,
        chapter.wordCount,
        chapter.currentEditorId || null,
        chapter.editingStartedAt || null,
        chapter.lockedBy || null,
        chapter.lockedAt || null,
        chapter.lockReason || null,
        chapter.lastEditedBy || null,
        chapter.collaboratorIds ? JSON.stringify(chapter.collaboratorIds) : null,
        chapter.isPublished || false
      ]);
    }

    console.log(`Created ${chapters.length} chapters with collaboration data`);

    // Create sample collaboration history entries
    const historyEntries = [
      {
        chapterId: 1,
        userId: '9023199',
        actionType: 'assigned',
        newValue: 'Author: 9023199, Color: #3b82f6',
        comment: 'Initial chapter assignment'
      },
      {
        chapterId: 2,
        userId: 'author_001',
        actionType: 'edit_started',
        comment: 'Beginning content review and expansion'
      },
      {
        chapterId: 2,
        userId: 'author_001',
        actionType: 'color_changed',
        previousValue: '#6b7280',
        newValue: '#10b981',
        comment: 'Updated to team green color scheme'
      },
      {
        chapterId: 3,
        userId: 'author_002',
        actionType: 'locked',
        comment: 'Under major revision - incorporating feedback from beta readers'
      },
      {
        chapterId: 4,
        userId: 'author_003',
        actionType: 'collaborator_added',
        newValue: 'author_001',
        comment: 'Added collaborator for technical review'
      },
      {
        chapterId: 4,
        userId: 'author_003',
        actionType: 'collaborator_added',
        newValue: 'author_004',
        comment: 'Added collaborator for style consistency check'
      },
      {
        chapterId: 5,
        userId: 'author_004',
        actionType: 'edit_ended',
        sessionDuration: 3600,
        comment: 'Completed initial draft with conflict resolution framework'
      }
    ];

    // Get chapter IDs for history entries
    const chapterIds = await db.execute(`
      SELECT id, chapter_number FROM chapters WHERE book_id = $1 ORDER BY chapter_number;
    `, [bookId]);

    for (const entry of historyEntries) {
      const chapterRecord = chapterIds.rows.find(c => c.chapter_number === entry.chapterId);
      if (chapterRecord) {
        await db.execute(`
          INSERT INTO chapter_collaboration_history (
            chapter_id, user_id, action_type, previous_value, new_value, comment, session_duration
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7);
        `, [
          chapterRecord.id,
          entry.userId,
          entry.actionType,
          entry.previousValue || null,
          entry.newValue || null,
          entry.comment || null,
          entry.sessionDuration || null
        ]);
      }
    }

    console.log(`Created ${historyEntries.length} collaboration history entries`);

    // Create sample author users for demonstration
    const authors = [
      { id: 'author_001', firstName: 'Sarah', lastName: 'Chen', email: 'sarah.chen@example.com' },
      { id: 'author_002', firstName: 'Marcus', lastName: 'Rodriguez', email: 'marcus.r@example.com' },
      { id: 'author_003', firstName: 'Elena', lastName: 'Kowalski', email: 'elena.k@example.com' },
      { id: 'author_004', firstName: 'David', lastName: 'Thompson', email: 'david.t@example.com' },
      { id: 'author_005', firstName: 'Priya', lastName: 'Patel', email: 'priya.p@example.com' },
      { id: 'author_006', firstName: 'James', lastName: 'Wilson', email: 'james.w@example.com' }
    ];

    for (const author of authors) {
      await db.execute(`
        INSERT INTO users (id, first_name, last_name, email, is_author)
        VALUES ($1, $2, $3, $4, true)
        ON CONFLICT (id) DO UPDATE SET
          first_name = EXCLUDED.first_name,
          last_name = EXCLUDED.last_name,
          email = EXCLUDED.email,
          is_author = true;
      `, [author.id, author.firstName, author.lastName, author.email]);
    }

    console.log(`Created/Updated ${authors.length} sample author accounts`);

    console.log('\n✅ Chapter Collaboration demo data setup complete!');
    console.log('\n📚 Demo Book: "The Art of Multi-Author Collaboration"');
    console.log('📖 8 chapters with different collaboration states:');
    console.log('  • Chapter 1: Available (Blue) - Assigned to main user');
    console.log('  • Chapter 2: Currently being edited (Green) - By Sarah Chen');
    console.log('  • Chapter 3: Locked for revision (Amber) - By Marcus Rodriguez');
    console.log('  • Chapter 4: Available with collaborators (Rose) - Elena Kowalski + 2 collaborators');
    console.log('  • Chapter 5: Available with collaborators (Purple) - David Thompson + 2 collaborators');
    console.log('  • Chapter 6: Available (Orange) - Priya Patel');
    console.log('  • Chapter 7: Published (Teal) - Sarah Chen');
    console.log('  • Chapter 8: Available (Pink) - James Wilson');
    console.log('\n🔗 Access the demo at: /chapter-collaboration');
    console.log('📊 View collaboration history and manage chapter assignments');

  } catch (error) {
    console.error('Error setting up chapter collaboration data:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run the setup
setupChapterCollaborationData().catch(console.error);