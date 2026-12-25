import assert from "node:assert/strict";
import { test } from "node:test";
import { childDashboard, levelFor, parentDashboard } from "../lib/dashboard.ts";
import { addChild, createFamily, FamilyError } from "../lib/family.ts";
import { archiveGoal, createGoal, goalsFor, markGoalDelivered, weekStart } from "../lib/goals.ts";
import { ALL_DEFS } from "../lib/math5/gen/index.ts";
import { generateAtLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { submitAttempt } from "../lib/study.ts";
import { testDb } from "./helpers.ts";

const def = ALL_DEFS.filter((d) => !generateAtLevel(d, 1, seededRng(1)).interaction)[0];
const ans = (seed: number) => generateAtLevel(def, 3, seededRng(seed)).answer;
const code = async (p: Promise<unknown>) => {
  try { await p; } catch (e) { return e instanceof FamilyError ? e.code : "other"; }
  return "none";
};

async function setup() {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kid = await addChild(db, "p", { nickname: "L", avatar: "fox", grade: 5, pin: "1234" });
  const kid2 = await addChild(db, "p", { nickname: "S", avatar: "owl", grade: 1, pin: "4321" });
  return { db, fam, kid, kid2, scope: { childId: kid.id, familyId: fam.id } };
}
const play = (db: Awaited<ReturnType<typeof testDb>>, scope: { childId: string; familyId: string }, seed: number, ok = true) =>
  submitAttempt(db, scope, { exerciseType: def.type, level: 3, seed, answer: ok ? ans(seed) : ans(seed) + 9999, durationMs: 4000 });

test("weekStart is Monday", () => {
  assert.equal(weekStart("2026-12-22"), "2026-12-21"); // Tuesday
  assert.equal(weekStart("2026-12-21"), "2026-12-21");
  assert.equal(weekStart("2026-12-27"), "2026-12-21");
});

test("levelFor", () => {
  assert.deepEqual(levelFor(0), { level: 1, nextAt: 20 });
  assert.deepEqual(levelFor(60), { level: 3, nextAt: 100 });
});

test("goals: progress, family-wide vs per-child, deliver, archive", async () => {
  const { db, scope, kid2 } = await setup();
  const g = await createGoal(db, "p", { childId: scope.childId, label: "Giocattolo", targetXp: 1, period: "total", reward: "LEGO" });
  await createGoal(db, "p", { childId: null, label: "Gita", targetXp: 100, period: "week", reward: "Gelato" });
  assert.equal((await goalsFor(db, scope.familyId, scope.childId)).length, 2);
  assert.equal((await goalsFor(db, scope.familyId, kid2.id)).length, 1);
  for (let s = 1; s <= 3; s++) await play(db, scope, s);
  const mine = (await goalsFor(db, scope.familyId, scope.childId)).find((x) => x.id === g.id)!;
  assert.equal(mine.xp, 1.35);
  assert.equal(mine.achieved, true);
  await markGoalDelivered(db, "p", g.id);
  assert.equal(await code(markGoalDelivered(db, "p", g.id)), "not_found");
  await archiveGoal(db, "p", g.id);
  assert.equal((await goalsFor(db, scope.familyId, scope.childId)).length, 1);
});

test("goals validate input and family scope", async () => {
  const { db, scope } = await setup();
  const base = { childId: scope.childId, label: "x", targetXp: 5, period: "total", reward: "y" };
  assert.equal(await code(createGoal(db, "p", { ...base, targetXp: 0 })), "invalid_input");
  assert.equal(await code(createGoal(db, "p", { ...base, period: "year" })), "invalid_input");
  assert.equal(await code(createGoal(db, "nobody", base)), "not_a_member");
  await createFamily(db, { userId: "q", name: "Q" }, "G");
  assert.equal(await code(createGoal(db, "q", base)), "not_found");
  const g = await createGoal(db, "p", base);
  assert.equal(await code(markGoalDelivered(db, "q", g.id)), "not_found");
});

test("parent dashboard: XP, time, accuracy, weak topics, per child", async () => {
  const { db, scope, kid2 } = await setup();
  await play(db, scope, 1);
  await play(db, scope, 2);
  await play(db, scope, 3, false);
  const { children } = await parentDashboard(db, "p");
  assert.equal(children.length, 2);
  const a = children.find((c) => c.child.id === scope.childId)!;
  assert.equal(a.totalXp, 0.9);
  assert.equal(a.weekXp, 0.9);
  assert.equal(a.exercises, 3);
  assert.ok(Math.abs(a.correctRate! - 2 / 3) < 1e-9);
  assert.equal(a.weakTopics[0].exerciseType, def.type);
  assert.equal(a.weakTopics[0].errors, 1);
  assert.ok(a.weekActiveSeconds >= 12);
  const b = children.find((c) => c.child.id === kid2.id)!;
  assert.equal(b.totalXp, 0);
  assert.equal(b.correctRate, null);
  assert.equal(await code(parentDashboard(db, "stranger")), "not_a_member");
});

test("child dashboard exposes only own data", async () => {
  const { db, scope } = await setup();
  await play(db, scope, 1);
  const d = await childDashboard(db, scope);
  assert.equal(d.today.xp, 0.45);
  assert.equal(d.level, 1);
  assert.ok(!("children" in d));
});
