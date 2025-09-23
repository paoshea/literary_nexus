import { db } from "./db";
import { bookClubs, bookClubMemberships } from "../shared/schema";

export async function seedBookClubs() {
  try {
    console.log('🌱 Seeding Book Clubs data...');

    // Sample book clubs to create
    const sampleClubs = [
      {
        name: "Classic Literature Society",
        description: "A community devoted to exploring timeless literary masterpieces. We focus on deep analysis and meaningful discussions of works that have shaped literature throughout history.",
        privacy: "public",
        category: "classics",
        maxMembers: 50,
        creatorId: "9023199",
        status: "active",
        guidelines: "Respectful discussion, thoughtful analysis, weekly reading goals",
        currentBookId: null,
        readingSchedule: {
          type: "weekly",
          pagesPerWeek: 100,
          currentWeek: 1
        }
      },
      {
        name: "Science Fiction Explorers",
        description: "Journey through the cosmos of imagination! From dystopian futures to space operas, we explore how science fiction reflects our hopes and fears about tomorrow.",
        privacy: "public", 
        category: "science_fiction",
        maxMembers: 75,
        creatorId: "9023199",
        status: "active",
        guidelines: "Open minds, thoughtful speculation, spoiler warnings required",
        currentBookId: null,
        readingSchedule: {
          type: "biweekly",
          pagesPerWeek: 150,
          currentWeek: 1
        }
      },
      {
        name: "Mystery & Thriller Book Club",
        description: "For lovers of suspense, mystery, and psychological thrillers. We analyze clues, discuss plot twists, and try to solve the puzzle before the big reveal!",
        privacy: "public",
        category: "mystery",
        maxMembers: 40,
        creatorId: "9023199", 
        status: "active",
        guidelines: "No spoilers in titles, use spoiler tags, detective mindset encouraged",
        currentBookId: null,
        readingSchedule: {
          type: "monthly",
          pagesPerWeek: 75,
          currentWeek: 2
        }
      },
      {
        name: "Contemporary Fiction Circle",
        description: "Exploring modern voices and contemporary themes in today's literary landscape. We focus on recent releases and emerging authors.",
        privacy: "public",
        category: "fiction",
        maxMembers: 60,
        creatorId: "9023199",
        status: "active", 
        guidelines: "Recent releases preferred, diverse voices encouraged, constructive criticism",
        currentBookId: null,
        readingSchedule: {
          type: "weekly",
          pagesPerWeek: 120,
          currentWeek: 3
        }
      },
      {
        name: "Founding Members' Elite Circle",
        description: "Exclusive book club for founding members of the BookBridge platform. Special access to author events, advanced releases, and platform features.",
        privacy: "invite_only",
        category: "special",
        maxMembers: 100,
        creatorId: "9023199",
        status: "active",
        guidelines: "Founding members only, premium content access, early book releases",
        currentBookId: null,
        readingSchedule: {
          type: "flexible",
          pagesPerWeek: 200,
          currentWeek: 1
        }
      }
    ];

    // Insert book clubs
    const insertedClubs: (typeof bookClubs.$inferSelect)[] = await db.insert(bookClubs).values(sampleClubs).returning();
    console.log(`✅ Created ${insertedClubs.length} book clubs`);

    // Add creator as admin member for each club
    const memberships = insertedClubs.map(club => ({
      clubId: club.id,
      userId: club.creatorId,
      role: "admin",
      joinedAt: new Date()
    }));

    await db.insert(bookClubMemberships).values(memberships);
    console.log(`✅ Added admin memberships`);

    // Add some additional members to make clubs look active
    const additionalMemberships = [
      // Classic Literature Society members
      { clubId: insertedClubs[0].id, userId: "user_001", role: "member", joinedAt: new Date() },
      { clubId: insertedClubs[0].id, userId: "user_002", role: "moderator", joinedAt: new Date() },
      { clubId: insertedClubs[0].id, userId: "user_003", role: "member", joinedAt: new Date() },
      
      // Science Fiction Explorers members  
      { clubId: insertedClubs[1].id, userId: "user_004", role: "member", joinedAt: new Date() },
      { clubId: insertedClubs[1].id, userId: "user_005", role: "member", joinedAt: new Date() },
      { clubId: insertedClubs[1].id, userId: "user_006", role: "moderator", joinedAt: new Date() },
      { clubId: insertedClubs[1].id, userId: "user_007", role: "member", joinedAt: new Date() },
      
      // Mystery & Thriller members
      { clubId: insertedClubs[2].id, userId: "user_008", role: "member", joinedAt: new Date() },
      { clubId: insertedClubs[2].id, userId: "user_009", role: "member", joinedAt: new Date() },
      
      // Contemporary Fiction members
      { clubId: insertedClubs[3].id, userId: "user_010", role: "member", joinedAt: new Date() },
      { clubId: insertedClubs[3].id, userId: "user_011", role: "member", joinedAt: new Date() },
      { clubId: insertedClubs[3].id, userId: "user_012", role: "moderator", joinedAt: new Date() },
    ];

    await db.insert(bookClubMemberships).values(additionalMemberships);
    console.log(`✅ Added ${additionalMemberships.length} additional memberships`);

    console.log('🎉 Book Clubs seeding completed successfully!');
    return insertedClubs;
  } catch (error) {
    console.error('❌ Error seeding book clubs:', error);
    throw error;
  }
}