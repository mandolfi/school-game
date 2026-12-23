import assert from "node:assert/strict";
import { test } from "node:test";
import { childDashboard, parentDashboard } from "../lib/dashboard.ts";
import { addChild, createFamily, FamilyError } from "../lib/family.ts";
import { setFocus, FOCUS_TARGET } from "../lib/focus.ts";
import { generateAtLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { submitAttempt } from "../lib/study.ts";
import { defsFor, findTopic, topicsFor } from "../lib/topics.ts";
import { testDb } from "./helpers.ts";

const code = async (p: Promise<unknown>) => {
  try { await p; } catch (e) { return e instanceof FamilyError ? e.code : "other"; }
  return "none";
};

test("every class has topics and each one yields a showable exercise", () => {
  for (let g = 1; g <= 13; g++) {
    const topics = topicsFor(g, "math");
    assert.ok(topics.length > 0, `grade ${g}`);
    for (const tp of topics) {
      assert.ok(tp.name.de && tp.name.it, tp.type);
      const ex = pickExercise(1, Math.random, g, "math", true, tp.type).ex;
      assert.equal(ex.type, tp.type);
      assert.ok(ex.solution.length > 0);
    }
  }
  assert.ok(topicsFor(2, "hsu").length > 0);
});

test("pickExercise with an unknown topic falls back to all topics", () => {
  const p = pickExercise(1, Math.random, 5, "math", true, "does_not_exist");
  assert.ok(findTopic(5, p.ex.type));
});

test("Rinforza: parent sets focus, child sees progress, other classes rejected", async () => {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kid = await addChild(db, "p", { nickname: "L", avatar: "fox", grade: 5, pin: "1234" });
  const scope = { childId: kid.id, familyId: fam.id };
  const tp = topicsFor(5, "math")[0];
  assert.equal((await childDashboard(db, scope)).focus, null);
  assert.equal(await code(setFocus(db, "p", kid.id, "g7_nonexistent")), "unsupported_exercise");
  assert.equal(await code(setFocus(db, "other", kid.id, tp.type)), "not_a_member");
  await setFocus(db, "p", kid.id, tp.type);
  let f = (await childDashboard(db, scope)).focus!;
  assert.equal(f.type, tp.type);
  assert.equal(f.correct, 0);
  const def = defsFor(5, "math").find((d) => d.type === tp.type)!;
  for (let s = 1; s <= FOCUS_TARGET + 1; s++) {
    const ex = generateAtLevel(def, 1, seededRng(s));
    if (ex.interaction) continue;
    await submitAttempt(db, scope, { exerciseType: tp.type, level: 1, seed: s, answer: ex.answer, durationMs: 5000 });
  }
  f = (await childDashboard(db, scope)).focus!;
  assert.equal(f.done, true);
  assert.equal((await parentDashboard(db, "p")).children[0].focus?.type, tp.type);
  await setFocus(db, "p", kid.id, null);
  assert.equal((await childDashboard(db, scope)).focus, null);
});
