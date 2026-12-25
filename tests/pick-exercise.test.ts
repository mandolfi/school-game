import assert from "node:assert/strict";
import { test } from "node:test";
import { addChild, createFamily } from "../lib/family.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { submitAttempt } from "../lib/study.ts";
import { testDb } from "./helpers.ts";
import { answerFor } from "./answers.ts";

test("picked exercises are displayable and gradable by the server", async () => {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kid = await addChild(db, "p", { nickname: "L", avatar: "fox", grade: 5, pin: "1234" });
  const scope = { childId: kid.id, familyId: fam.id };
  for (let i = 0; i < 60; i++) {
    const { ex, seed, level } = pickExercise(((i % 3) + 1) as 1 | 2 | 3);
    assert.ok(!ex.visual && !ex.boss);
    assert.ok(ex.prompt.it.length > 0);
    const r = await submitAttempt(db, scope, { exerciseType: ex.type, level, seed, ...answerFor(ex), durationMs: 4000 });
    assert.equal(r.correct, true, `${ex.type} seed ${seed}`);
  }
});
