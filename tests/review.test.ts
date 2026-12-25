// Limite di tappe nuove al giorno e ripasso delle tappe superate.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_RULE, parseRule } from "../lib/economy.ts";
import { addChild, createFamily } from "../lib/family.ts";
import { generateAtLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { allSteps } from "../lib/path/index.ts";
import { childPath, updatePath } from "../lib/path/state.ts";
import { setRule, submitAttempt } from "../lib/study.ts";
import { findAnyDef } from "../lib/topics.ts";
import { answerFor, wrongFor } from "./answers.ts";
import { testDb } from "./helpers.ts";

const DAY = 86_400_000;
const at = (days: number) => new Date(Date.UTC(2026, 2, 2, 12) + days * DAY);
let seed = 1;

async function setup() {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const lena = await addChild(db, "p", { nickname: "Lena", avatar: "fox", grade: 1, pin: "1111" });
  const scope = { childId: lena.id, familyId: fam.id };
  const math = allSteps(1).filter((s) => s.subject === "math");
  // tutte aperte, così il limite è l'unico freno
  await updatePath(db, "p", lena.id, { subject: "math", classAt: math[5].id });
  const answer = (stepId: string, day: number, wrong = false) => {
    const type = math.find((s) => s.id === stepId)!.types[0];
    const n = seed++;
    const ex = generateAtLevel(findAnyDef(1, type)!, 1, seededRng(n));
    return submitAttempt(db, scope, { exerciseType: type, level: 1, seed: n, stepId, durationMs: 5000, ...(wrong ? wrongFor(ex) : answerFor(ex)) }, at(day));
  };
  const pass = async (stepId: string, day: number) => {
    let r;
    for (let i = 0; i < 8; i++) r = await answer(stepId, day);
    return r!;
  };
  const view = async (day: number) => {
    const p = await childPath(db, scope, 1, at(day));
    const steps = p.subjects.flatMap((s) => s.chapters.flatMap((c) => c.steps));
    return { newLeft: p.newLeft, due: steps.filter((s) => s.due).map((s) => s.id) };
  };
  return { db, fam, scope, math, answer, pass, view };
}

test("limite: in 1ª due tappe nuove al giorno, poi la terza non conta fino a domani", async () => {
  const { math, pass, view } = await setup();
  assert.equal((await view(0)).newLeft, 2);
  await pass(math[0].id, 0);
  await pass(math[1].id, 0);
  assert.equal((await view(0)).newLeft, 0);
  const third = await pass(math[2].id, 0);
  assert.equal(third.reason, "locked");
  assert.equal(third.step, null);
  assert.equal((await view(1)).newLeft, 2);
  assert.equal((await pass(math[2].id, 1)).step!.justPassed, true);
});

test("limite: il genitore lo cambia, 0 = nessun limite", async () => {
  const { db, fam, scope, view } = await setup();
  await setRule(db, fam.id, "p", { ...DEFAULT_RULE, newStepsPerDay: 5 }, scope.childId);
  assert.equal((await view(0)).newLeft, 5);
  await setRule(db, fam.id, "p", { ...DEFAULT_RULE, newStepsPerDay: 0 }, scope.childId);
  assert.equal((await view(0)).newLeft, null);
  assert.equal(parseRule({ newStepsPerDay: -1 }), null);
  assert.equal(parseRule({ newStepsPerDay: 1.5 }), null);
});

test("ripasso: dopo 3, 10 e 30 giorni, 4 giuste su 5; se va male torna il giorno dopo", async () => {
  const { math, answer, pass, view } = await setup();
  const id = math[0].id;
  await pass(id, 0);
  assert.deepEqual((await view(2)).due, []);
  assert.deepEqual((await view(3)).due, [id]);

  // 3 su 5: non basta
  let r;
  for (const wrong of [false, false, false, true, true]) r = await answer(id, 3, wrong);
  assert.equal(r!.step!.review, "retry");
  assert.deepEqual((await view(3)).due, []);
  assert.deepEqual((await view(4)).due, [id]);

  // 4 su 5: passa, prossimo fra 10 giorni
  for (const wrong of [false, false, true, false]) r = await answer(id, 4, wrong);
  assert.equal(r!.step!.review, "going");
  r = await answer(id, 4);
  assert.equal(r!.step!.review, "ok");
  assert.equal((await view(4)).newLeft, 2, "il ripasso non conta nel limite");
  assert.deepEqual((await view(13)).due, []);
  assert.deepEqual((await view(14)).due, [id]);

  for (let i = 0; i < 5; i++) await answer(id, 14);
  assert.deepEqual((await view(43)).due, []);
  assert.deepEqual((await view(44)).due, [id]);
  for (let i = 0; i < 5; i++) await answer(id, 44);
  assert.deepEqual((await view(400)).due, [], "dopo il terzo ripasso è finita");
});

test("ripasso: le tappe superate prima di questa novità tornano dopo 3 giorni", async () => {
  const { db, scope, math, view } = await setup();
  await db.query("INSERT INTO mt_path_progress (child_id, step_id, passed_at) VALUES ($1, $2, $3)",
    [scope.childId, math[0].id, at(0).toISOString()]);
  assert.deepEqual((await view(2)).due, []);
  assert.deepEqual((await view(3)).due, [math[0].id]);
});
