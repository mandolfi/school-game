/**
 * XP economy (PRD §6.2). All numbers here are PROVISIONAL and meant to be
 * tuned with real timings: 1 XP ≈ 1 minute of active study.
 * XP are stored in hundredths (cXP) so fractional values need no floats.
 */

export interface DailyRule {
  /** XP (≈ minutes of study) that unlock the base package */
  thresholdXp: number;
  /** play minutes unlocked by reaching the threshold */
  basePlayMin: number;
  /** extra play minutes per XP beyond the threshold */
  perXpPlayMin: number;
  /** below the threshold: proportional play (true) or nothing (false) */
  proportionalBelow: boolean;
  /** max XP earnable from exercises per day */
  dailyXpCap: number;
}

export const DEFAULT_RULE: DailyRule = {
  thresholdXp: 15,
  basePlayMin: 45,
  perXpPlayMin: 1,
  proportionalBelow: true,
  dailyXpCap: 60,
};

/** Validated rule from untrusted input; null if out of sane ranges. */
export function parseRule(raw: unknown): DailyRule | null {
  if (!raw || typeof raw !== "object") return null;
  const r = { ...DEFAULT_RULE, ...(raw as Record<string, unknown>) };
  const num = (v: unknown, min: number, max: number) =>
    typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : null;
  const thresholdXp = num(r.thresholdXp, 1, 240);
  const basePlayMin = num(r.basePlayMin, 0, 600);
  const perXpPlayMin = num(r.perXpPlayMin, 0, 10);
  const dailyXpCap = num(r.dailyXpCap, 1, 600);
  if (thresholdXp === null || basePlayMin === null || perXpPlayMin === null || dailyXpCap === null) return null;
  if (typeof r.proportionalBelow !== "boolean") return null;
  return { thresholdXp, basePlayMin, perXpPlayMin, proportionalBelow: r.proportionalBelow, dailyXpCap };
}

/** Play minutes unlocked by `xp` earned today. 10 XP → 30 min, 15 → 45, 30 → 60 (defaults). */
export function playMinutes(xp: number, rule: DailyRule = DEFAULT_RULE): number {
  if (xp <= 0) return 0;
  if (xp < rule.thresholdXp) {
    return rule.proportionalBelow ? Math.floor((xp * rule.basePlayMin) / rule.thresholdXp) : 0;
  }
  return rule.basePlayMin + Math.floor((xp - rule.thresholdXp) * rule.perXpPlayMin);
}

/** XP (hundredths) for a first correct attempt, by effective level. A second attempt earns half. */
export const BASE_CXP: Record<number, number> = { 1: 40, 2: 70, 3: 100, 4: 200 };
export const MAX_ATTEMPTS_PER_EXERCISE = 2;
/** Answers faster than this are implausible and earn nothing. */
export const MIN_DURATION_MS = 1500;
/** Per-attempt cap when summing active study time. */
export const MAX_ATTEMPT_SECONDS = 120;

export function cxpFor(level: number, attemptNo: number): number {
  const base = BASE_CXP[level] ?? 0;
  return attemptNo === 1 ? base : Math.floor(base / 2);
}

/**
 * The family's «study day» as YYYY-MM-DD: local date in `timezone`, with the
 * day starting at `resetHour` (so 02:00 still counts for the previous day).
 */
export function dayKey(now: Date, timezone: string, resetHour: number): string {
  const shifted = new Date(now.getTime() - resetHour * 3600_000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(shifted);
}
