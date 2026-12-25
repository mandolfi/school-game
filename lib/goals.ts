import type { Db } from "./db.ts";
import { FamilyError, familyIdOf } from "./family.ts";
import { dayKey, REWARD_KINDS, type RewardKind } from "./economy.ts";

export interface Goal {
  id: string; childId: string | null; label: string; targetXp: number;
  period: "total" | "week"; reward: string; kind: RewardKind; deliveredAt: string | null;
}
export interface GoalProgress extends Goal { xp: number; achieved: boolean }

interface GoalRow {
  id: string; child_id: string | null; label: string; target_xp: number;
  period: "total" | "week"; reward: string; kind: RewardKind; delivered_at: string | null;
}
const toGoal = (r: GoalRow): Goal => ({
  id: r.id, childId: r.child_id, label: r.label, targetXp: r.target_xp,
  period: r.period, reward: r.reward, kind: r.kind, deliveredAt: r.delivered_at,
});

export interface NewGoal { childId: string | null; label: string; targetXp: number; period: string; reward: string; kind?: string }

export async function createGoal(db: Db, userId: string, input: NewGoal): Promise<Goal> {
  const familyId = await familyIdOf(db, userId);
  if (!familyId) throw new FamilyError("not_a_member");
  const label = input.label.trim(), reward = input.reward.trim();
  if (!label || label.length > 60 || !reward || reward.length > 60) throw new FamilyError("invalid_input");
  if (!Number.isInteger(input.targetXp) || input.targetXp < 1 || input.targetXp > 100000) throw new FamilyError("invalid_input");
  const kind = input.kind || "custom";
  if (!(REWARD_KINDS as readonly string[]).includes(kind)) throw new FamilyError("invalid_input");
  if (input.period !== "total" && input.period !== "week") throw new FamilyError("invalid_input");
  if (input.childId) {
    const c = await db.query("SELECT 1 FROM mt_children WHERE id = $1 AND family_id = $2", [input.childId, familyId]);
    if (!c[0]) throw new FamilyError("not_found");
  }
  const row = (await db.query<GoalRow>(
    `INSERT INTO mt_goals (family_id, child_id, label, target_xp, period, reward, created_by, kind)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, child_id, label, target_xp, period, reward, kind, delivered_at`,
    [familyId, input.childId, label, input.targetXp, input.period, reward, userId, kind]))[0];
  await db.query("INSERT INTO mt_audit_log (family_id, actor_user_id, action, details) VALUES ($1, $2, 'goal.create', $3::jsonb)",
    [familyId, userId, JSON.stringify({ goalId: row.id })]);
  return toGoal(row);
}

/** Parent marks a reached goal as delivered (the physical reward was handed over). */
export async function markGoalDelivered(db: Db, userId: string, goalId: string): Promise<void> {
  const familyId = await familyIdOf(db, userId);
  if (!familyId) throw new FamilyError("not_a_member");
  const r = await db.query("UPDATE mt_goals SET delivered_at = now() WHERE id = $1 AND family_id = $2 AND delivered_at IS NULL RETURNING id",
    [goalId, familyId]);
  if (!r[0]) throw new FamilyError("not_found");
}

export async function archiveGoal(db: Db, userId: string, goalId: string): Promise<void> {
  const familyId = await familyIdOf(db, userId);
  if (!familyId) throw new FamilyError("not_a_member");
  const r = await db.query("UPDATE mt_goals SET archived_at = now() WHERE id = $1 AND family_id = $2 AND archived_at IS NULL RETURNING id",
    [goalId, familyId]);
  if (!r[0]) throw new FamilyError("not_found");
}

/** Monday of the study week containing `day` (YYYY-MM-DD). */
export function weekStart(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  const back = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - back);
  return d.toISOString().slice(0, 10);
}

/** Goals that apply to a child (its own plus family-wide), with XP progress. */
export async function goalsFor(db: Db, familyId: string, childId: string, now = new Date()): Promise<GoalProgress[]> {
  const fam = (await db.query<{ timezone: string; reset_hour: number }>(
    "SELECT timezone, reset_hour FROM mt_families WHERE id = $1", [familyId]))[0];
  if (!fam) throw new FamilyError("not_found");
  const today = dayKey(now, fam.timezone, fam.reset_hour);
  const start = weekStart(today);
  const goals = await db.query<GoalRow>(
    `SELECT id, child_id, label, target_xp, period, reward, kind, delivered_at FROM mt_goals
     WHERE family_id = $1 AND archived_at IS NULL AND (child_id IS NULL OR child_id = $2) ORDER BY created_at`,
    [familyId, childId]);
  const sums = (await db.query<{ total: string; week: string }>(
    `SELECT COALESCE(SUM(delta_cxp), 0) AS total,
            COALESCE(SUM(delta_cxp) FILTER (WHERE day >= $3::date), 0) AS week
     FROM mt_xp_ledger WHERE child_id = $1 AND family_id = $2 AND delta_cxp > 0`,
    [childId, familyId, start]))[0];
  return goals.map((g) => {
    const xp = Number(g.period === "week" ? sums.week : sums.total) / 100;
    return { ...toGoal(g), xp, achieved: xp >= g.target_xp };
  });
}
