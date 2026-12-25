import assert from "node:assert/strict";
import { test } from "node:test";
import { dayKey, playMinutes, DEFAULT_RULE, parseRule } from "../lib/economy.ts";
import { addChild, createFamily, FamilyError } from "../lib/family.ts";
import { ALL_DEFS } from "../lib/math5/gen/index.ts";
import { generateAtLevel, type ExerciseLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { getRule, setRule, submitAttempt, todayStatus } from "../lib/study.ts";
import { testDb } from "./helpers.ts";

const plain = ALL_DEFS.filter((d) => !generateAtLevel(d, 1, seededRng(1)).interaction);
const def = plain[0];
const solve = (seed: number, level: ExerciseLevel = 1) => generateAtLevel(def, level, seededRng(seed)).answer;

async function setup() {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kid = await addChild(db, "p", { nickname: "L", avatar: "fox", grade: 5, pin: "1234" });
  return { db, scope: { childId: kid.id, familyId: fam.id } };
}
const code = async (p: Promise<unknown>) => {
  try { await p; } catch (e) { return e instanceof FamilyError ? e.code : "other"; }
  return "none";
};

test("playMinutes follows the PRD formula", () => {
  assert.equal(playMinutes(0), 0);
  assert.equal(playMinutes(20), 30);
  assert.equal(playMinutes(30), 45);
  assert.equal(playMinutes(45), 60);
  assert.equal(playMinutes(10, { ...DEFAULT_RULE, proportionalBelow: false }), 0);
  assert.equal(playMinutes(90, { ...DEFAULT_RULE, rewardKind: "sweet", rewardText: "1 Eis" }), 0);
});

test("parseRule rejects out-of-range values", () => {
  assert.ok(parseRule({}));
  assert.equal(parseRule({ thresholdXp: 0 }), null);
  assert.equal(parseRule({ basePlayMin: 100000 }), null);
  assert.equal(parseRule({ proportionalBelow: "yes" }), null);
});

test("dayKey uses family timezone and reset hour", () => {
  const t = new Date("2026-12-22T02:30:00Z"); // 03:30 Berlin
  assert.equal(dayKey(t, "Europe/Berlin", 4), "2026-12-21");
  assert.equal(dayKey(t, "Europe/Berlin", 0), "2026-12-22");
});

test("correct answer is graded server-side and credited once", async () => {
  const { db, scope } = await setup();
  const r = await submitAttempt(db, scope, { exerciseType: def.type, level: 1, seed: 7, answer: solve(7), durationMs: 5000 });
  assert.equal(r.correct, true);
  assert.equal(r.xpAwarded, 0.2);
  assert.equal(r.today.xp, 0.2);
  const again = await submitAttempt(db, scope, { exerciseType: def.type, level: 1, seed: 7, answer: solve(7), durationMs: 5000 });
  assert.equal(again.reason, "repeat");
  assert.equal(again.xpAwarded, 0);
  assert.equal((await todayStatus(db, scope)).xp, 0.2);
});

test("wrong, too fast and unknown types earn nothing", async () => {
  const { db, scope } = await setup();
  const wrong = await submitAttempt(db, scope, { exerciseType: def.type, level: 1, seed: 1, answer: solve(1) + 12345, durationMs: 5000 });
  assert.deepEqual([wrong.correct, wrong.xpAwarded, wrong.reason], [false, 0, "incorrect"]);
  const fast = await submitAttempt(db, scope, { exerciseType: def.type, level: 1, seed: 2, answer: solve(2), durationMs: 100 });
  assert.deepEqual([fast.correct, fast.xpAwarded, fast.reason], [true, 0, "too_fast"]);
  assert.equal(await code(submitAttempt(db, scope, { exerciseType: "nope", level: 1, seed: 1, answer: 1, durationMs: 5000 })), "unsupported_exercise");
  assert.equal(await code(submitAttempt(db, scope, { exerciseType: def.type, level: 1, seed: -1, answer: 1, durationMs: 5000 })), "invalid_input");
});

test("second correct attempt earns half", async () => {
  const { db, scope } = await setup();
  await submitAttempt(db, scope, { exerciseType: def.type, level: 3, seed: 5, answer: solve(5, 3) + 777, durationMs: 5000 });
  const r = await submitAttempt(db, scope, { exerciseType: def.type, level: 3, seed: 5, answer: solve(5, 3), durationMs: 5000 });
  assert.equal(r.xpAwarded, 0.22);
});

test("daily XP cap and play-minute credit", async () => {
  const { db, scope } = await setup();
  await setRule(db, scope.familyId, "p", { ...DEFAULT_RULE, dailyXpCap: 1 });
  let total = 0;
  for (let seed = 1; seed <= 5; seed++) {
    total += (await submitAttempt(db, scope, { exerciseType: def.type, level: 3, seed, answer: solve(seed, 3), durationMs: 5000 })).xpAwarded;
  }
  assert.equal(total, 1);
  const t = await todayStatus(db, scope);
  assert.equal(t.xp, 1);
  assert.equal(t.playMinutes, 1); // 1 XP of 30 → 45*(1/30)
  assert.equal(t.xpToThreshold, 29);
  assert.ok(t.activeSeconds >= 5);
});

test("credit expires at the day boundary", async () => {
  const { db, scope } = await setup();
  const now = new Date();
  await submitAttempt(db, scope, { exerciseType: def.type, level: 3, seed: 9, answer: solve(9, 3), durationMs: 5000 }, now);
  assert.equal((await todayStatus(db, scope, now)).xp, 0.45);
  const tomorrow = new Date(now.getTime() + 24 * 3600_000);
  const next = await todayStatus(db, scope, tomorrow);
  assert.equal(next.xp, 0);
  assert.equal(next.playMinutes, 0);
});

test("rule defaults, update and audit", async () => {
  const { db, scope } = await setup();
  assert.deepEqual(await getRule(db, scope.familyId), DEFAULT_RULE);
  await setRule(db, scope.familyId, "p", { ...DEFAULT_RULE, thresholdXp: 20 });
  assert.equal((await getRule(db, scope.familyId)).thresholdXp, 20);
  assert.equal(await code(setRule(db, scope.familyId, "p", { thresholdXp: -1 })), "invalid_input");
});

test("a child cannot be credited through another family's scope", async () => {
  const { db, scope } = await setup();
  const other = await createFamily(db, { userId: "q", name: "Q" }, "G");
  assert.equal(await code(submitAttempt(db, { childId: scope.childId, familyId: other.id },
    { exerciseType: def.type, level: 1, seed: 3, answer: solve(3), durationMs: 5000 })), "not_found");
});
