// Le novità chieste dopo la prova con Lena e Leon.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkResponse } from "../lib/activities/check.ts";
import { DEFAULT_RULE } from "../lib/economy.ts";
import {
  addChild, childLogin, createFamily, createPairing, FamilyError, listDevices, pickerChildren,
  redeemPairing, resolveDevice, setChildPin, updateDevice,
} from "../lib/family.ts";
import { createGoal } from "../lib/goals.ts";
import { checkGenExercise, generateAtLevel, type ExerciseLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { allSteps } from "../lib/path/index.ts";
import { childPath, updatePath } from "../lib/path/state.ts";
import { exerciseKey, pickExercise } from "../lib/pick-exercise.ts";
import { getRule, setRule, submitAttempt } from "../lib/study.ts";
import { allSubjects, defsFor, findAnyDef, topicsFor } from "../lib/topics.ts";
import { answerFor, wrongFor } from "./answers.ts";
import { testDb } from "./helpers.ts";

const code = async (p: Promise<unknown>) => {
  try { await p; } catch (e) { return e instanceof FamilyError ? e.code : "other"; }
  return "none";
};

async function setup() {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const lena = await addChild(db, "p", { nickname: "Lena", avatar: "fox", grade: 1, pin: "1111" });
  const leon = await addChild(db, "p", { nickname: "Leon", avatar: "owl", grade: 5, pin: "2222" });
  return { db, fam, lena, leon, sLena: { childId: lena.id, familyId: fam.id }, sLeon: { childId: leon.id, familyId: fam.id } };
}

/** Risponde a un esercizio della tappa (o dell'argomento). */
async function answer(db: Awaited<ReturnType<typeof testDb>>, scope: { childId: string; familyId: string }, grade: number, type: string, seed: number, o: { stepId?: string; wrong?: boolean; ms?: number } = {}) {
  const ex = generateAtLevel(findAnyDef(grade, type)!, 1, seededRng(seed));
  return submitAttempt(db, scope, { exerciseType: type, level: 1, seed, stepId: o.stepId, durationMs: o.ms ?? 5000, ...(o.wrong ? wrongFor(ex) : answerFor(ex)) });
}

test("attività: generano sempre esercizi validi e la risposta giusta è accettata", () => {
  for (const grade of [1, 5]) {
    for (const subject of allSubjects(grade)) {
      for (const def of defsFor(grade, subject)) {
        for (const level of [1, 2, 3] as ExerciseLevel[]) {
          for (let seed = 1; seed <= 60; seed++) {
            const ex = generateAtLevel(def, level, seededRng(seed * 97));
            if (!ex.interaction) continue;
            const where = `${def.type} L${level} seed ${seed}`;
            assert.equal(checkGenExercise(ex), null, where);
            assert.equal(checkResponse(ex, answerFor(ex).response!), true, where);
            assert.equal(checkResponse(ex, ""), false, where);
            assert.equal(checkResponse(ex, "x"), false, where);
            for (const text of [ex.prompt, ex.hint]) assert.equal((text.de.match(/\(/g) ?? []).length, (text.de.match(/\)/g) ?? []).length, `testo tagliato: ${where} ${text.de}`);
          }
        }
      }
    }
  }
});

test("percorso: ogni argomento di 1ª e 5ª sta in una tappa e ogni tappa punta ad argomenti veri", () => {
  for (const grade of [1, 5]) {
    const inPath = new Set(allSteps(grade).flatMap((s) => s.types));
    for (const s of allSubjects(grade)) for (const t of topicsFor(grade, s)) assert.ok(inPath.has(t.type), `${grade} ${t.type}`);
    for (const type of inPath) assert.ok(findAnyDef(grade, type), `${grade} ${type}`);
    const ids = allSteps(grade).map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("percorso: si apre una tappa alla volta, 8 su 10 la supera, il ripasso vale metà", async () => {
  const { db, sLena } = await setup();
  const [first, second] = allSteps(1).filter((s) => s.subject === "math");
  const statusOf = async (id: string) => (await childPath(db, sLena, 1)).subjects[0].chapters.flatMap((c) => c.steps).find((s) => s.id === id)!.status;
  assert.equal(await statusOf(first.id), "open");
  assert.equal(await statusOf(second.id), "locked");
  const locked = await answer(db, sLena, 1, second.types[0], 1);
  assert.deepEqual([locked.correct, locked.reason, locked.xpAwarded], [true, "locked", 0]);
  let last;
  for (let i = 1; i <= 8; i++) last = await answer(db, sLena, 1, "g1_count", i, { stepId: first.id });
  assert.equal(last!.step!.justPassed, true);
  assert.equal(await statusOf(second.id), "open");
  const review = await answer(db, sLena, 1, "g1_count", 99, { stepId: first.id });
  assert.equal(review.xpAwarded, 0.1);
});

test("percorso: «in classe siamo qui» apre tutto fino lì, una tappa esclusa sparisce", async () => {
  const { db, sLena, lena } = await setup();
  const steps = allSteps(1).filter((s) => s.subject === "math");
  await updatePath(db, "p", lena.id, { subject: "math", classAt: steps[3].id });
  let path = (await childPath(db, sLena, 1)).subjects[0];
  const flat = () => path.chapters.flatMap((c) => c.steps);
  assert.deepEqual(flat().slice(0, 5).map((s) => s.status), ["open", "open", "open", "open", "locked"]);
  assert.equal(path.current, steps[3].id);
  await updatePath(db, "p", lena.id, { stepId: steps[1].id, skipped: true });
  const r = await childPath(db, sLena, 1);
  path = r.subjects[0];
  assert.equal(flat()[1].status, "skipped");
  assert.ok(!r.openTypes.includes("g1_act_match"), "un argomento escluso non si fa");
  assert.equal(await code(updatePath(db, "nobody", lena.id, { stepId: steps[1].id })), "not_a_member");
  assert.equal(await code(updatePath(db, "p", lena.id, { subject: "math", classAt: "boh" })), "invalid_input");
});

test("tirare a caso non rende: dopo tre errori in fretta le risposte giuste non danno XP", async () => {
  const { db, sLeon } = await setup();
  for (let i = 1; i <= 3; i++) await answer(db, sLeon, 5, "placeValue", i, { wrong: true, ms: 1600 });
  const r = await answer(db, sLeon, 5, "placeValue", 10);
  assert.deepEqual([r.correct, r.reason, r.xpAwarded], [true, "guessing", 0]);
});

test("regola, PIN e premi per bambino", async () => {
  const { db, fam, lena, leon } = await setup();
  await setRule(db, fam.id, "p", { ...DEFAULT_RULE, thresholdXp: 12 }, lena.id);
  assert.equal((await getRule(db, fam.id, lena.id)).thresholdXp, 12);
  assert.equal((await getRule(db, fam.id, leon.id)).thresholdXp, DEFAULT_RULE.thresholdXp);
  assert.equal(await code(setRule(db, fam.id, "p", { ...DEFAULT_RULE, rewardKind: "money", rewardText: "" }, lena.id)), "invalid_input");
  assert.equal(await code(setRule(db, fam.id, "p", DEFAULT_RULE, "00000000-0000-0000-0000-000000000000")), "not_found");

  const goal = await createGoal(db, "p", { childId: leon.id, label: "Woche", targetXp: 10, period: "week", reward: "2 €", kind: "money" });
  assert.equal(goal.kind, "money");
  assert.equal(await code(createGoal(db, "p", { childId: leon.id, label: "x", targetXp: 1, period: "week", reward: "y", kind: "pony" })), "invalid_input");

  const { code: c } = await createPairing(db, "p", null);
  const { token } = await redeemPairing(db, c, "h", "Android-Tablet");
  const device = await resolveDevice(db, token);
  assert.equal(await code(setChildPin(db, "p", lena.id, "12")), "invalid_input");
  await setChildPin(db, "p", lena.id, "9999");
  assert.equal(await code(childLogin(db, device, lena.id, "1111")), "pin_wrong");
  assert.equal((await childLogin(db, device, lena.id, "9999")).nickname, "Lena");
});

test("dispositivi: assegnati a un bambino, mostrano e fanno entrare solo lui", async () => {
  const { db, lena, leon } = await setup();
  const { code: c } = await createPairing(db, "p", "Tablet Lena", lena.id);
  const { token, deviceId } = await redeemPairing(db, c, "h", "iPad");
  let device = await resolveDevice(db, token);
  assert.deepEqual((await pickerChildren(db, device)).map((k) => k.nickname), ["Lena"]);
  assert.equal(await code(childLogin(db, device, leon.id, "2222")), "not_found");
  assert.deepEqual((await listDevices(db, "p")).map((d) => [d.label, d.child_id]), [["Tablet Lena", lena.id]]);
  await updateDevice(db, "p", deviceId, { childId: null, label: "Tablet di casa" });
  device = await resolveDevice(db, token);
  assert.equal((await pickerChildren(db, device)).length, 2);
  assert.equal(await code(updateDevice(db, "stranger", deviceId, { label: "x" })), "not_a_member");
});

test("meno ripetizioni: un esercizio già visto e l'ultimo tipo non si ripropongono", () => {
  const seen = new Set<string>();
  let lastType: string | undefined;
  for (let i = 0; i < 40; i++) {
    const { ex } = pickExercise(1, Math.random, 1, "deutsch", true, undefined, { seen, lastType });
    assert.ok(!seen.has(exerciseKey(ex)), exerciseKey(ex));
    assert.notEqual(ex.type, lastType);
    seen.add(exerciseKey(ex));
    lastType = ex.type;
  }
});
