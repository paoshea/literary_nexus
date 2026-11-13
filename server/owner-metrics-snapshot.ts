import { pool } from "./db";
import { runMetricsQuery } from "./metrics-query";

// One statement / MVCC snapshot, with aggregates grouped by table where possible.
// No estimates, randomness, external services, write queries, or signup fallback.
export const OWNER_METRICS_SQL = `
WITH u AS (
 SELECT count(*)::int total, count(*) FILTER (WHERE created_at >= $1)::int today,
 count(*) FILTER (WHERE created_at >= $2)::int week,
 count(*) FILTER (WHERE is_founding_author OR is_founding_reader)::int founding FROM users
), b AS (
 SELECT count(*)::int total, count(*) FILTER (WHERE created_at >= $1)::int today,
 count(*) FILTER (WHERE created_at >= $2)::int week FROM books
), c AS (
 SELECT count(*)::int total, count(*) FILTER (WHERE created_at >= $1)::int today,
 count(*) FILTER (WHERE created_at >= $2)::int week FROM chapters
), active AS (
 SELECT user_id::text FROM reading_sessions WHERE created_at >= $2
 UNION SELECT user_id::text FROM writing_session_timers WHERE created_at >= $2
)
SELECT
 (SELECT row_to_json(u) FROM u) users,
 (SELECT row_to_json(b) FROM b) books,
 (SELECT row_to_json(c) FROM c) chapters,
 (SELECT count(*)::int FROM active) active_users,
 (SELECT count(*)::int FROM writing_sessions WHERE status='active') active_writing,
 (SELECT count(*)::int FROM reading_sessions WHERE created_at >= $1) reading_today,
 (SELECT count(*)::int FROM document_comments WHERE created_at >= $1) document_comments_today,
 (SELECT count(*)::int FROM photo_comments WHERE created_at >= $1) photo_comments_today,
 (SELECT count(*)::int FROM reading_bookmarks WHERE created_at >= $1) bookmarks_today,
 (SELECT coalesce(sum(actual_word_count),0)::float8 FROM writing_sessions WHERE created_at >= $1) session_words,
 (SELECT coalesce(sum(words_added_today),0)::float8 FROM word_count_snapshots WHERE snapshot_date >= $1) snapshot_words,
 (SELECT coalesce(sum(amount::numeric),0)::float8 FROM payment_history WHERE status='succeeded' AND created_at >= $1) payments_today,
 (SELECT coalesce(sum(sale_price::numeric),0)::float8 FROM book_sales WHERE payment_status='completed' AND purchase_date >= $1) sales_today,
 (SELECT count(*)::int FROM user_subscriptions WHERE status='active' AND created_at >= $1) subscriptions_today,
 (SELECT coalesce(json_agg(t),'[]') FROM (SELECT coalesce(subscription_tier,'free') tier,count(*)::int count FROM users GROUP BY subscription_tier) t) tiers,
 (SELECT coalesce(json_agg(t),'[]') FROM (SELECT coalesce(status,'draft') status,count(*)::int count FROM books GROUP BY status) t) statuses,
 (SELECT coalesce(json_agg(t),'[]') FROM (
   SELECT author_user_id AS "userId",author AS name,count(*)::int AS "bookCount" FROM books
   WHERE author_user_id IS NOT NULL GROUP BY author_user_id,author ORDER BY count(*) DESC LIMIT 10
 ) t) authors`;

export async function collectOwnerSnapshot() {
  const now = new Date();
  const start = Date.now();
  const today = new Date(now); today.setUTCHours(0, 0, 0, 0);
  const week = new Date(now.getTime() - 7 * 86400_000);
  const result = await runMetricsQuery(pool, OWNER_METRICS_SQL, [today.toISOString(), week.toISOString()]);
  const r = result.rows[0];
  if (!r) throw new Error("No metrics result returned");
  const duration = Date.now() - start;
  const timestamp = new Date().toISOString();
  const user = {
    totalUsers: r.users.total, activeUsers: r.active_users, signupsToday: r.users.today,
    signupsThisWeek: r.users.week, foundingMembers: r.users.founding,
    usersByTier: r.tiers.map((t: any) => ({ ...t, percentage: r.users.total ? Math.round(t.count / r.users.total * 100) : 0 })),
    trends: { dailyGrowth: r.users.today, weeklyGrowth: r.users.week },
  };
  const content = {
    totalBooks: r.books.total, totalChapters: r.chapters.total,
    booksCreatedToday: r.books.today, chaptersCreatedToday: r.chapters.today,
    booksCreatedThisWeek: r.books.week, chaptersCreatedThisWeek: r.chapters.week,
    sessionWordsToday: r.session_words, snapshotWordsToday: r.snapshot_words,
    booksByStatus: r.statuses.map((s: any) => ({ ...s, percentage: r.books.total ? Math.round(s.count / r.books.total * 100) : 0 })),
    topAuthors: r.authors,
    trends: { dailyBookGrowth: r.books.today, weeklyBookGrowth: r.books.week, dailyChapterGrowth: r.chapters.today, weeklyChapterGrowth: r.chapters.week },
  };
  const system = {
    database: { responseTime: duration, status: "measured", connectionPool: {
      total: pool.totalCount, idle: pool.idleCount, active: pool.totalCount - pool.idleCount,
    }},
    server: { uptime: process.uptime(), memoryUsage: process.memoryUsage(), cpuUsage: process.cpuUsage(), nodeVersion: process.version },
  };
  const live = {
    timestamp, platform: { totalUsers: user.totalUsers, activeUsers: user.activeUsers, signupsToday: user.signupsToday,
      foundingMembers: user.foundingMembers, totalBooks: content.totalBooks, totalChapters: content.totalChapters,
      booksCreatedToday: content.booksCreatedToday, chaptersWrittenToday: content.chaptersCreatedToday,
      sessionWordsToday: r.session_words, snapshotWordsToday: r.snapshot_words,
      activeWritingSessions: r.active_writing, readingSessionsToday: r.reading_today,
      commentsToday: r.document_comments_today + r.photo_comments_today, bookmarksToday: r.bookmarks_today,
      revenueToday: r.payments_today + r.sales_today, subscriptionConversions: r.subscriptions_today,
      systemHealth: { dbResponseTime: duration, uptime: system.server.uptime },
    },
  };
  const cards = [
    ["total-users", "Total Users", user.totalUsers],
    ["founding-members", "Founding Members", user.foundingMembers],
    ["total-books", "Total Books", content.totalBooks],
    ["total-chapters", "Total Chapters", content.totalChapters],
  ].map(([id, title, value]) => ({ id, title, value, type: "live-count", status: "info", isLive: false }));
  return { timestamp, user, content, system, live, summary: { cards, liveMetrics: live, lastUpdated: timestamp } };
}

export type OwnerSnapshot = Awaited<ReturnType<typeof collectOwnerSnapshot>>;
