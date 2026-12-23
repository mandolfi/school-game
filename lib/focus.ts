import type { Db } from "./db.ts";
import { familyIdOf, FamilyError } from "./family.ts";
import type { L } from "./math5/i18n.ts";
import { findTopic } from "./topics.ts";

/** Risposte giuste (dopo l'assegnazione) per considerare l'argomento «rinforzato». */
export const FOCUS_TARGET = 5;

export interface Focus { type: string; name: L; correct: number; target: number; done: boolean }

/** Argomento consigliato dal genitore, con i progressi del bambino da quel momento. */
export async function focusFor(db: Db, familyId: string, childId: string): Promise<Focus | null> {
  const row = (await db.query<{ exercise_type: string; created_at: string }>(
    "SELECT exercise_type, created_at FROM mt_focus WHERE child_id = $1 AND family_id = $2", [childId, familyId]))[0];
  if (!row) return null;
  const grade = (await db.query<{ grade: number }>("SELECT grade FROM mt_children WHERE id = $1", [childId]))[0]?.grade;
  const topic = grade ? findTopic(grade, row.exercise_type) : undefined;
  if (!topic) return null; // classe cambiata: l'argomento non esiste più
  const correct = Number((await db.query<{ n: string }>(
    `SELECT count(*) AS n FROM mt_attempts WHERE child_id = $1 AND family_id = $2
     AND exercise_type = $3 AND correct AND created_at >= $4`,
    [childId, familyId, row.exercise_type, row.created_at]))[0].n);
  return { type: row.exercise_type, name: topic.name, correct: Math.min(correct, FOCUS_TARGET), target: FOCUS_TARGET, done: correct >= FOCUS_TARGET };
}

/** Il genitore consiglia (o toglie, con type = null) un argomento da rinforzare. */
export async function setFocus(db: Db, userId: string, childId: string, type: string | null): Promise<void> {
  const familyId = await familyIdOf(db, userId);
  if (!familyId) throw new FamilyError("not_a_member");
  const child = (await db.query<{ grade: number }>(
    "SELECT grade FROM mt_children WHERE id = $1 AND family_id = $2 AND archived_at IS NULL", [childId, familyId]))[0];
  if (!child) throw new FamilyError("not_found");
  if (type === null) {
    await db.query("DELETE FROM mt_focus WHERE child_id = $1 AND family_id = $2", [childId, familyId]);
    return;
  }
  if (!findTopic(child.grade, type)) throw new FamilyError("unsupported_exercise");
  await db.query(
    `INSERT INTO mt_focus (child_id, family_id, exercise_type, created_by) VALUES ($1, $2, $3, $4)
     ON CONFLICT (child_id) DO UPDATE SET exercise_type = EXCLUDED.exercise_type, created_by = EXCLUDED.created_by, created_at = now()`,
    [childId, familyId, type, userId]);
}
