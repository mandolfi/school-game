import assert from "node:assert/strict";
import { test } from "node:test";
import { addChild, createFamily, setChildGrade } from "../lib/family.ts";
import { GRADE1_DEFS, isPrimaryGrade } from "../lib/grade1/index.ts";
import { checkGenExercise, generateAtLevel, type ExerciseLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { submitAttempt } from "../lib/study.ts";
import { testDb } from "./helpers.ts";
import { defsFor } from "../lib/topics.ts";
import { answerFor } from "./answers.ts";

test("classe 1: ogni esercizio generato è ben formato, a risposta tappabile e nel range del livello", () => {
  for (const def of GRADE1_DEFS) {
    for (const level of [1, 2, 3] as ExerciseLevel[]) {
      for (let seed = 1; seed <= 300; seed++) {
        const ex = generateAtLevel(def, level, seededRng(seed));
        assert.equal(checkGenExercise(ex), null, `${def.type} L${level} seed ${seed}`);
        assert.ok(ex.options && ex.options.length >= 2 && ex.options.length <= 4, def.type);
        const numeric = ex.options.every((o) => /^\d+$/.test(o));
        assert.ok(ex.prompt.de.length <= 40 && ex.prompt.it.length <= 40, `prompt corto ${def.type}: ${ex.prompt.de}`);
        for (const o of ex.options!) assert.ok(o.length > 0);
        if (ex.level === 1 && numeric) {
          for (const o of ex.options!) assert.ok(Number(o) <= 10, `${def.type} L1 opzione ${o}`);
        }
        if (ex.level === 2 && numeric) {
          for (const o of ex.options!) assert.ok(Number(o) <= 20, `${def.type} L2 opzione ${o}`);
        }
      }
    }
  }
});

test("classe 1: somme e differenze sono corrette e senza numeri negativi", () => {
  for (const def of GRADE1_DEFS.filter((d) => d.type === "g1_add" || d.type === "g1_sub")) {
    for (const level of [1, 2, 3] as ExerciseLevel[]) {
      for (let seed = 1; seed <= 300; seed++) {
        const ex = generateAtLevel(def, level, seededRng(seed));
        const { a, b } = ex.params as { a: number; b: number };
        const r = def.type === "g1_add" ? a + b : a - b;
        assert.ok(a >= 1 && b >= 1 && r >= 0 && r <= (level === 1 ? 10 : 20), `${def.type} ${a} ${b}`);
        assert.equal(Number(ex.options![ex.answer]), r);
      }
    }
  }
});

test("classe 1: mai oltre 20 e mai il passaggio della decina", () => {
  for (const def of GRADE1_DEFS.filter((d) => ["g1_add", "g1_sub", "g1_missing", "g1_double"].includes(d.type))) {
    for (const level of [1, 2, 3] as ExerciseLevel[]) {
      for (let seed = 1; seed <= 400; seed++) {
        const p = generateAtLevel(def, level, seededRng(seed)).params as { a?: number; b?: number; total?: number; n?: number };
        const [a, b] = def.type === "g1_double" ? [p.n!, p.n!] : def.type === "g1_missing" ? [p.a!, p.total! - p.a!] : [p.a!, p.b!];
        const label = `${def.type} L${level}: ${a}, ${b}`;
        if (def.type === "g1_sub") assert.ok(a <= 20 && (a <= 10 || b <= a % 10), label);
        else assert.ok(a + b <= 20 && (a + b <= 10 || (a % 10) + (b % 10) <= 10), label);
      }
    }
  }
});

test("pickExercise per la classe 1 sceglie solo contenuti da primina, a tutti i livelli", () => {
  const types = new Set(defsFor(1).map((d) => d.type));
  for (let i = 0; i < 200; i++) {
    const { ex } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, 1);
    assert.ok(types.has(ex.type));
  }
});

test("la classe del profilo decide i contenuti: Lena (classe 1) e Leon (Gymnasium) vedono cose diverse", async () => {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const lena = await addChild(db, "p", { nickname: "Lena", avatar: "fox", grade: 1, pin: "1234" });
  const leon = await addChild(db, "p", { nickname: "Leon", avatar: "fox", grade: 5, pin: "4321" });
  const sLena = { childId: lena.id, familyId: fam.id };
  const sLeon = { childId: leon.id, familyId: fam.id };

  // Lena risponde a esercizi di classe 1 e prende XP
  for (let i = 0; i < 25; i++) {
    const { ex, seed, level } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, 1);
    const r = await submitAttempt(db, sLena, { exerciseType: ex.type, level, seed, ...answerFor(ex), durationMs: 4000 });
    assert.equal(r.correct, true, `${ex.type} seed ${seed}`);
  }
  // …ma non può fare esercizi del Gymnasium, e Leon non quelli di classe 1
  const g = pickExercise(1, Math.random, 5);
  await assert.rejects(submitAttempt(db, sLena, { exerciseType: g.ex.type, level: 1, seed: g.seed, ...answerFor(g.ex), durationMs: 4000 }));
  const p = pickExercise(1, Math.random, 1);
  await assert.rejects(submitAttempt(db, sLeon, { exerciseType: p.ex.type, level: 1, seed: p.seed, ...answerFor(p.ex), durationMs: 4000 }));

  // il genitore può cambiare classe, e solo valori sensati
  await setChildGrade(db, "p", leon.id, 1);
  const ok = await submitAttempt(db, sLeon, { exerciseType: p.ex.type, level: 1, seed: p.seed, ...answerFor(p.ex), durationMs: 4000 });
  assert.equal(ok.correct, true);
  await assert.rejects(setChildGrade(db, "p", leon.id, 0));
  await assert.rejects(setChildGrade(db, "p", leon.id, 14));
  await assert.rejects(setChildGrade(db, "other", leon.id, 3));
  assert.ok(isPrimaryGrade(4) && !isPrimaryGrade(5));
});
