import { sql } from "drizzle-orm";
import { db } from "./db";
import { calendarDate } from "../shared/calendar-date";

// The deployed table predates the logical goalType/metadata API. Keep the
// adapter here; no schema migration is needed to support either login type.
export function readGoal(row: any): any {
  return { id: row.id, userId: row.user_id, goalType: row.type,
    targetValue: row.target_value, currentProgress: row.current_progress ?? 0,
    deadline: calendarDate(row.deadline), isActive: row.status === "active",
    metadata: { title: row.title, description: row.description ?? "" },
    createdAt: row.created_at, updatedAt: row.updated_at };
}
export async function listGoals(userId: string) {
  const result = await db.execute(sql`SELECT * FROM writing_goals WHERE user_id=${userId} ORDER BY created_at DESC`);
  return result.rows.map(readGoal);
}
export async function insertGoal(input: any) {
  const result = await db.execute(sql`
    INSERT INTO writing_goals(user_id,title,description,type,target_value,current_progress,deadline,status)
    VALUES(${input.userId},${input.metadata?.title || input.title || "Writing goal"},
      ${input.metadata?.description || input.description || ""},${input.goalType},${input.targetValue},
      ${input.currentProgress ?? 0},COALESCE(${calendarDate(input.deadline)}::date,CURRENT_DATE + 30),'active')
    RETURNING *`);
  return readGoal(result.rows[0]);
}
export async function editGoal(id: number, input: any) {
  const result = await db.execute(sql`
    UPDATE writing_goals SET
      title=COALESCE(${input.metadata?.title ?? null},title),
      description=COALESCE(${input.metadata?.description ?? null},description),
      type=COALESCE(${input.goalType ?? null},type),
      target_value=COALESCE(${input.targetValue ?? null},target_value),
      current_progress=COALESCE(${input.currentProgress ?? null},current_progress),
      deadline=COALESCE(${calendarDate(input.deadline)}::date,deadline),
      status=COALESCE(${input.isActive === undefined ? null : input.isActive ? "active" : "paused"},status),
      updated_at=NOW()
    WHERE id=${id} RETURNING *`);
  if (!result.rows[0]) throw new Error("Writing goal not found");
  return readGoal(result.rows[0]);
}
