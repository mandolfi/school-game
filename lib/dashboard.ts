import type { Db } from "./db.ts";
import { MAX_ATTEMPT_SECONDS } from "./economy.ts";
import { familyIdOf, FamilyError } from "./family.ts";
import { focusFor } from "./focus.ts";
import { goalsFor, weekStart } from "./goals.ts";
import type { L } from "./math5/i18n.ts";
import { findTopic } from "./topics.ts";
import { todayStatus } from "./study.ts";

export interface WeakTopic { exerciseType: string; name: L | null; errors: number; attempts: number }

/** XP level thresholds (provisional), shown to the child. */
const LEVELS = [0, 20, 50, 100, 200, 350, 550, 800, 1100, 1500];
export function levelFor(totalXp: number): { level: number; nextAt: number | null } {
  let level = 1;
  for (let i = 0; i < LEVELS.length; i++) if (totalXp >= LEVELS[i]) level = i + 1;
  return { level, nextAt: LEVELS[level] ?? null };
}

async function totals(db: Db, familyId: string, childId: string, today: string) {
  const start = weekStart(today);
  const xp = (await db.query<{ total: string; week: string }>(
    `SELECT COALESCE(SUM(delta_cxp), 0) AS total,
            COALESCE(SUM(delta_cxp) FILTER (WHERE day >= $3::date), 0) AS week
     FROM mt_xp_ledger WHERE child_id = $1 AND family_id = $2 AND delta_cxp > 0`, [childId, familyId, start]))[0];
  const att = (await db.query<{ n: string; ok: string; s: string }>(
    `SELECT count(*) AS n, count(*) FILTER (WHERE correct) AS ok,
            COALESCE(SUM(LEAST(duration_ms, $4 * 1000)) FILTER (WHERE day >= $3::date), 0) / 1000.0 AS s
     FROM mt_attempts WHERE child_id = $1 AND family_id = $2`,
    [childId, familyId, start, MAX_ATTEMPT_SECONDS]))[0];
  return {
    totalXp: Number(xp.total) / 100, weekXp: Number(xp.week) / 100,
    exercises: Number(att.n), correct: Number(att.ok), weekActiveSeconds: Math.round(Number(att.s)),
  };
}

/** Child's own dashboard: today, goals, level. Nothing about siblings. */
export async function childDashboard(db: Db, scope: { childId: string; familyId: string }, now = new Date()) {
  const today = await todayStatus(db, scope, now);
  const t = await totals(db, scope.familyId, scope.childId, today.day);
  return { today, goals: await goalsFor(db, scope.familyId, scope.childId, now), focus: await focusFor(db, scope.familyId, scope.childId), totalXp: t.totalXp, ...levelFor(t.totalXp) };
}

/** Parent dashboard for the family's children (XP, time, weak topics, goals). */
export async function parentDashboard(db: Db, userId: string, now = new Date()) {
  const familyId = await familyIdOf(db, userId);
  if (!familyId) throw new FamilyError("not_a_member");
  const kids = await db.query<{ id: string; nickname: string; avatar: string; grade: number }>(
    "SELECT id, nickname, avatar, grade FROM mt_children WHERE family_id = $1 AND archived_at IS NULL ORDER BY created_at", [familyId]);
  const out = [];
  for (const k of kids) {
    const scope = { childId: k.id, familyId };
    const today = await todayStatus(db, scope, now);
    const t = await totals(db, familyId, k.id, today.day);
    const weak = await db.query<{ exercise_type: string; errors: string; attempts: string }>(
      `SELECT exercise_type, count(*) FILTER (WHERE NOT correct) AS errors, count(*) AS attempts
       FROM mt_attempts WHERE child_id = $1 AND family_id = $2 AND created_at > now() - interval '30 days'
       GROUP BY exercise_type HAVING count(*) FILTER (WHERE NOT correct) > 0
       ORDER BY count(*) FILTER (WHERE NOT correct) DESC, exercise_type LIMIT 5`, [k.id, familyId]);
    const tags = await db.query<{ error_tag: string; n: string }>(
      `SELECT error_tag, count(*) AS n FROM mt_attempts WHERE child_id = $1 AND family_id = $2
       AND NOT correct AND error_tag IS NOT NULL AND created_at > now() - interval '30 days'
       GROUP BY error_tag ORDER BY n DESC, error_tag LIMIT 5`, [k.id, familyId]);
    out.push({
      child: k, today, totalXp: t.totalXp, weekXp: t.weekXp, weekActiveSeconds: t.weekActiveSeconds,
      exercises: t.exercises, correctRate: t.exercises ? t.correct / t.exercises : null,
      weakTopics: weak.map((w): WeakTopic => ({ exerciseType: w.exercise_type, name: findTopic(k.grade, w.exercise_type)?.name ?? null, errors: Number(w.errors), attempts: Number(w.attempts) })),
      errorTags: tags.map((x) => ({ tag: x.error_tag, count: Number(x.n) })),
      goals: await goalsFor(db, familyId, k.id, now),
      focus: await focusFor(db, familyId, k.id),
    });
  }
  return { children: out };
}
