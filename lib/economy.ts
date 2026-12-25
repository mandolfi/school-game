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
  /** what reaching the threshold unlocks (CR-6); screen kinds are counted in minutes */
  rewardKind: RewardKind;
  /** text of the reward for non-screen kinds, e.g. «1 € Taschengeld» */
  rewardText: string;
  /** tappe nuove del percorso al giorno (0 = nessun limite); se manca vale quello della classe */
  newStepsPerDay?: number;
}

export const REWARD_KINDS = ["tv", "tablet", "videogame", "money", "sweet", "custom"] as const;
export type RewardKind = (typeof REWARD_KINDS)[number];
export const REWARD_ICON: Record<RewardKind, string> = { tv: "📺", tablet: "📱", videogame: "🎮", money: "💶", sweet: "🍬", custom: "🎁" };
export const isScreenReward = (k: RewardKind) => k === "tv" || k === "tablet" || k === "videogame";

export const DEFAULT_RULE: DailyRule = {
  thresholdXp: 30,
  basePlayMin: 45,
  perXpPlayMin: 1,
  proportionalBelow: true,
  dailyXpCap: 90,
  rewardKind: "tablet",
  rewardText: "",
};

export const defaultStepsFor = (grade: number) => (grade <= 2 ? 2 : 3);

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
  if (!(REWARD_KINDS as readonly unknown[]).includes(r.rewardKind) || typeof r.rewardText !== "string") return null;
  const rewardKind = r.rewardKind as RewardKind;
  const rewardText = r.rewardText.trim().slice(0, 60);
  if (!isScreenReward(rewardKind) && !rewardText) return null;
  const steps = r.newStepsPerDay;
  if (steps !== undefined && !(Number.isInteger(steps) && num(steps, 0, 20) !== null)) return null;
  return {
    thresholdXp, basePlayMin, perXpPlayMin, proportionalBelow: r.proportionalBelow, dailyXpCap, rewardKind, rewardText,
    ...(steps === undefined ? {} : { newStepsPerDay: steps as number }),
  };
}

/** Play minutes unlocked by `xp` earned today. 20 XP → 30 min, 30 → 45, 45 → 60 (defaults). */
export function playMinutes(xp: number, rule: DailyRule = DEFAULT_RULE): number {
  if (xp <= 0 || !isScreenReward(rule.rewardKind)) return 0;
  if (xp < rule.thresholdXp) {
    return rule.proportionalBelow ? Math.floor((xp * rule.basePlayMin) / rule.thresholdXp) : 0;
  }
  return rule.basePlayMin + Math.floor((xp - rule.thresholdXp) * rule.perXpPlayMin);
}

/** XP (hundredths) for a first correct attempt, by effective level. A second attempt earns half. */
export const BASE_CXP: Record<number, number> = { 1: 20, 2: 30, 3: 45, 4: 90 };
export const MAX_ATTEMPTS_PER_EXERCISE = 2;
/** Answers faster than this are implausible and earn nothing. */
export const MIN_DURATION_MS = 1500;
/** Guessing brake: this many fast wrong answers among the last GUESS_WINDOW pause the XP. */
export const GUESS_WINDOW = 5;
export const GUESS_WRONG = 3;
export const GUESS_FAST_MS = 4000;
/** After this many rewarded answers of one exercise type in a day, it earns half. */
export const TYPE_FULL_PER_DAY = 12;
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
