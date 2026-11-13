import { notifications, insertNotificationSchema, type InsertNotification } from "../shared/schema";

/** Canonical content wins; message-only legacy callers remain supported.
 * Never accept an ID: the database owns its integer sequence.
 */
export function normalizeNotification(input: InsertNotification & { createdAt?: Date }): typeof notifications.$inferInsert {
  const parsed = insertNotificationSchema.parse(input);
  const content = parsed.content?.trim() ? parsed.content : parsed.message!;
  return {
    ...parsed,
    content,
    message: content,
    ...(input.createdAt instanceof Date ? { createdAt: input.createdAt } : {}),
  };
}

export async function writeNotification(database: any, input: InsertNotification & { createdAt?: Date }) {
  const [saved] = await database.insert(notifications).values(normalizeNotification(input)).returning();
  return saved as typeof notifications.$inferSelect;
}

/** Older real rows can have a populated content column and an empty message. */
export function readNotification(row: typeof notifications.$inferSelect) {
  const content = row.content || row.message;
  return { ...row, content, message: content };
}

export function notificationId(value: string | number): number {
  if (typeof value === "string" && !/^[1-9]\d*$/.test(value)) throw new Error("Invalid notification ID");
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) throw new Error("Invalid notification ID");
  return id;
}
