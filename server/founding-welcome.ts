import { sql } from "drizzle-orm";
import { normalizeNotification, writeNotification } from "./notification-writer";
import type { InsertNotification } from "../shared/schema";

/** Serialize on the user's row, not a process lock: safe across app instances.
 * A server-owned receipt in existing preferences survives notification deletion.
 * Existing welcomes anywhere in history are adopted, without deleting duplicates.
 */
export async function ensureFoundingWelcome(database: any, input: InsertNotification) {
  const notification = normalizeNotification({ ...input, type: "founding_member_welcome" });
  return database.transaction(async (tx: any) => {
    const locked = await tx.execute(sql`
      SELECT preferences FROM users WHERE id = ${notification.userId} FOR UPDATE
    `);
    const user = locked.rows[0];
    if (!user) throw new Error("Welcome recipient does not exist");
    if (user.preferences?._foundingWelcomeSent) return;
    const existing = await tx.execute(sql`
      SELECT id FROM notifications
      WHERE user_id = ${notification.userId} AND type = 'founding_member_welcome'
      ORDER BY created_at ASC NULLS LAST, id ASC LIMIT 1
    `);
    const saved = existing.rows[0] || await writeNotification(tx, { ...input, type: "founding_member_welcome" });
    await tx.execute(sql`
      UPDATE users SET preferences = COALESCE(preferences, '{}'::jsonb)
        || jsonb_build_object('_foundingWelcomeSent', true)
      WHERE id = ${notification.userId}
    `);
    return saved;
  });
}
