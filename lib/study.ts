import type { Db } from "./db.ts";
import {
  cxpFor, dayKey, DEFAULT_RULE, MAX_ATTEMPT_SECONDS, MAX_ATTEMPTS_PER_EXERCISE, MIN_DURATION_MS,
  parseRule, playMinutes, type DailyRule,
} from "./economy.ts";
import { FamilyError } from "./family.ts";
import { diagnoseGen, generateAtLevel, isCorrect, type ExerciseLevel } from "./math5/exercise-types.ts";
import { findDef } from "./math5/gen/index.ts";
import { seededRng } from "./math5/math.ts";
import { isPrimaryGrade } from "./grade1/index.ts";
import { findGym68Def } from "./gym68/index.ts";
import { findPrimaryDef } from "./primary/index.ts";
import { findHsuDef } from "./hsu/index.ts";
import { findUpperDef, isUpperGrade } from "./gym9/index.ts";
import { findEnglishDef, isEnglishGrade, isEnglishType } from "./english/index.ts";

export interface ChildScope { childId: string; familyId: string }

export type AwardReason = "ok" | "too_fast" | "repeat" | "daily_cap" | "incorrect";

export interface AttemptInput {
  exerciseType: string;
  level: number;
  seed: number;
  /** numeric answer, or option index for multiple choice */
  answer: number;
  durationMs: number;
}

export interface TodayStatus {
  day: string;
  xp: number;
  activeSeconds: number;
  playMinutes: number;
  /** XP still needed for the base package (0 once reached) */
  xpToThreshold: number;
  rule: DailyRule;
}

export async function getRule(db: Db, familyId: string): Promise<DailyRule> {
  const rows = await db.query<{ params: unknown }>("SELECT params FROM mt_rules WHERE family_id = $1", [familyId]);
  return (rows[0] && parseRule(rows[0].params)) || DEFAULT_RULE;
}

export async function setRule(db: Db, familyId: string, userId: string, raw: unknown): Promise<DailyRule> {
  const rule = parseRule(raw);
  if (!rule) throw new FamilyError("invalid_input");
  await db.query(
    `INSERT INTO mt_rules (family_id, params, updated_by) VALUES ($1, $2::jsonb, $3)
     ON CONFLICT (family_id) DO UPDATE SET params = EXCLUDED.params, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [familyId, JSON.stringify(rule), userId]);
  await db.query(
    "INSERT INTO mt_audit_log (family_id, actor_user_id, action, details) VALUES ($1, $2, 'rule.update', $3::jsonb)",
    [familyId, userId, JSON.stringify(rule)]);
  return rule;
}

async function familyClock(db: Db, familyId: string, now: Date) {
  const f = (await db.query<{ timezone: string; reset_hour: number }>(
    "SELECT timezone, reset_hour FROM mt_families WHERE id = $1", [familyId]))[0];
  if (!f) throw new FamilyError("not_found");
  return dayKey(now, f.timezone, f.reset_hour);
}

/**
 * Today's balance for one child. Credit is computed only from today's XP, so it
 * expires at the day boundary by construction (PRD: evening expiry, provisional).
 */
export async function todayStatus(db: Db, scope: ChildScope, now = new Date()): Promise<TodayStatus> {
  const day = await familyClock(db, scope.familyId, now);
  const rule = await getRule(db, scope.familyId);
  const xpRow = (await db.query<{ cxp: string | null }>(
    "SELECT COALESCE(SUM(delta_cxp), 0) AS cxp FROM mt_xp_ledger WHERE child_id = $1 AND family_id = $2 AND day = $3",
    [scope.childId, scope.familyId, day]))[0];
  const secRow = (await db.query<{ s: string | null }>(
    `SELECT COALESCE(SUM(LEAST(duration_ms, $4 * 1000)), 0) / 1000.0 AS s FROM mt_attempts
     WHERE child_id = $1 AND family_id = $2 AND day = $3`,
    [scope.childId, scope.familyId, day, MAX_ATTEMPT_SECONDS]))[0];
  const xp = Number(xpRow.cxp) / 100;
  return {
    day, xp, activeSeconds: Math.round(Number(secRow.s)),
    playMinutes: playMinutes(xp, rule),
    xpToThreshold: Math.max(0, Math.round((rule.thresholdXp - xp) * 100) / 100),
    rule,
  };
}

/**
 * Server-side grading. The client never sends XP: the exercise is regenerated
 * from (type, level, seed), the answer is checked, and the ledger is written
 * here. Interactive types (order/match/table/line) are scored client-side
 * today, so they are not rewardable yet.
 */
export async function submitAttempt(db: Db, scope: ChildScope, input: AttemptInput, now = new Date()) {
  const child = await db.query<{ grade: number }>(
    "SELECT grade FROM mt_children WHERE id = $1 AND family_id = $2 AND archived_at IS NULL",
    [scope.childId, scope.familyId]);
  if (!child[0]) throw new FamilyError("not_found");
  // Ogni bambino vede solo i contenuti della propria classe (elementari 1–4, Gymnasium 5–13).
  const grade = child[0].grade;
  const def = isEnglishType(input.exerciseType) ? (isEnglishGrade(grade) ? findEnglishDef(grade, input.exerciseType) : undefined)
    : isPrimaryGrade(grade) ? findPrimaryDef(grade, input.exerciseType) ?? findHsuDef(grade, input.exerciseType)
    : isUpperGrade(grade) ? findUpperDef(grade, input.exerciseType)
    : findGym68Def(grade, input.exerciseType) ?? (grade >= 6 && grade <= 8 ? undefined : findDef(input.exerciseType));
  if (!def || !Number.isInteger(input.level) || input.level < 1 || input.level > 4) {
    throw new FamilyError("unsupported_exercise");
  }
  if (!Number.isInteger(input.seed) || input.seed < 0 || input.seed > 2 ** 31 - 1) throw new FamilyError("invalid_input");
  if (!Number.isFinite(input.answer) || !Number.isFinite(input.durationMs) || input.durationMs < 0) {
    throw new FamilyError("invalid_input");
  }
  const durationMs = Math.min(Math.round(input.durationMs), 60 * 60 * 1000);
  const ex = generateAtLevel(def, input.level as ExerciseLevel, seededRng(input.seed));
  if (ex.interaction) throw new FamilyError("unsupported_exercise");

  const correct = isCorrect(ex, input.answer);
  const day = await familyClock(db, scope.familyId, now);
  const rule = await getRule(db, scope.familyId);

  const prior = await db.query<{ attempt_no: number; correct: boolean }>(
    `SELECT attempt_no, correct FROM mt_attempts
     WHERE child_id = $1 AND exercise_type = $2 AND level = $3 AND seed = $4`,
    [scope.childId, def.type, ex.level, input.seed]);
  const attemptNo = prior.length + 1;
  const alreadySolved = prior.some((p) => p.correct);
  if (attemptNo > MAX_ATTEMPTS_PER_EXERCISE + 1) throw new FamilyError("unsupported_exercise");

  const att = (await db.query<{ id: string }>(
    `INSERT INTO mt_attempts (child_id, family_id, day, exercise_type, level, seed, attempt_no, correct, error_tag, duration_ms)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
    [scope.childId, scope.familyId, day, def.type, ex.level, input.seed, attemptNo, correct,
      correct ? null : diagnoseGen(ex, input.answer), durationMs]))[0];

  let reason: AwardReason = "ok";
  let awarded = 0;
  if (!correct) reason = "incorrect";
  else if (alreadySolved || attemptNo > MAX_ATTEMPTS_PER_EXERCISE) reason = "repeat";
  else if (durationMs < MIN_DURATION_MS) reason = "too_fast";
  else {
    const earned = Number((await db.query<{ cxp: string }>(
      `SELECT COALESCE(SUM(delta_cxp), 0) AS cxp FROM mt_xp_ledger
       WHERE child_id = $1 AND day = $2 AND source = 'exercise'`, [scope.childId, day]))[0].cxp);
    const room = Math.max(0, rule.dailyXpCap * 100 - earned);
    awarded = Math.min(cxpFor(ex.level, attemptNo), room);
    if (awarded <= 0) reason = "daily_cap";
    else {
      await db.query(
        `INSERT INTO mt_xp_ledger (child_id, family_id, day, delta_cxp, source, ref_id, idempotency_key)
         VALUES ($1, $2, $3, $4, 'exercise', $5, $6)`,
        [scope.childId, scope.familyId, day, awarded, att.id, `attempt:${att.id}`]);
    }
  }
  return { correct, reason, xpAwarded: awarded / 100, today: await todayStatus(db, scope, now) };
}
