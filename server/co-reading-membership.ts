import { sql } from "drizzle-orm";

// One statement makes membership insertion and its announcement atomic.
// ON CONFLICT ensures even concurrent setup/page joins announce only once.
export async function joinCoReadingMembership(db: { execute: (query: any) => Promise<any> }, sessionId: number, userId: string) {
  await db.execute(sql`
    WITH joined AS (
      INSERT INTO co_reading_participants (session_id, user_id)
      VALUES (${sessionId}, ${userId})
      ON CONFLICT (session_id, user_id) DO NOTHING
      RETURNING session_id, user_id
    ), refreshed AS (
      UPDATE co_reading_participants SET last_seen_at = NOW()
      WHERE session_id = ${sessionId} AND user_id = ${userId}
    )
    INSERT INTO co_reading_messages (session_id, user_id, message, message_type)
    SELECT session_id, user_id, 'joined the session', 'system' FROM joined
  `);
}
