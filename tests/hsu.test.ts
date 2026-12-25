import assert from "node:assert/strict";
import { test } from "node:test";
import { addChild, createFamily, setChildGrade } from "../lib/family.ts";
import { hsuDefs } from "../lib/hsu/index.ts";
import { checkGenExercise, generateAtLevel, type ExerciseLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { submitAttempt } from "../lib/study.ts";
import { testDb } from "./helpers.ts";
import { defsFor } from "../lib/topics.ts";
import { answerFor } from "./answers.ts";

const LEVELS = [1, 2, 3] as ExerciseLevel[];
const optsOf = (ex: ReturnType<typeof generateAtLevel>) => (ex.optionsL ? ex.optionsL.map((o) => o.de) : ex.options)!;

test("HSU classi 1–4: ogni esercizio è ben formato, a risposte tappabili, con testo da leggere e in 3 livelli", () => {
  for (const grade of [1, 2, 3, 4]) {
    const defs = hsuDefs(grade);
    assert.ok(defs.length >= 16, `classe ${grade}: ${defs.length} tipi`);
    assert.equal(new Set(defs.map((d) => d.type)).size, defs.length, "tipi duplicati");
    for (const def of defs) {
      assert.ok(def.type.startsWith(`hsu${grade}_`), def.type);
      for (const level of LEVELS) {
        const seen = new Set<string>();
        for (let seed = 1; seed <= 150; seed++) {
          const ex = generateAtLevel(def, level, seededRng(seed));
          const where = `${def.type} L${level} seed ${seed}`;
          assert.equal(checkGenExercise(ex), null, where);
          const o = optsOf(ex);
          assert.ok(o && o.length >= 2 && o.length <= 4, `${where}: ${o?.length} opzioni`);
          for (const x of o) assert.ok(x.length > 0 && x.length <= (grade <= 2 ? 34 : 52), `${where}: opzione «${x}»`);
          assert.ok(ex.prompt.de.length <= (grade <= 2 ? 62 : 110), `${where}: domanda troppo lunga «${ex.prompt.de}»`);
          for (const lang of ["de", "it"] as const) {
            assert.ok((ex.say ?? ex.prompt)[lang].length > 0 && ex.hint[lang].length > 0, where);
            for (const x of ex.optionsL ?? []) assert.ok(x[lang].length > 0, where);
          }
          assert.deepEqual(generateAtLevel(def, level, seededRng(seed)), ex, where); // deterministico
          seen.add(ex.prompt.de + "|" + (ex.pic ? JSON.stringify(ex.pic) : "") + "|" + [...o].sort().join(","));
        }
        assert.ok(seen.size >= (def.type.endsWith("_life_frog") || def.type.endsWith("watercycle") ? 1 : def.type.includes("_life_") || def.type.endsWith("_digestion") || def.type.endsWith("_eras") ? 2 : 4), `${def.type} L${level}: poca varietà (${seen.size})`);
      }
    }
  }
});

test("HSU: Wochentage, Monate e Jahreszeiten seguono l'ordine giusto (verifica indipendente)", () => {
  const WEEK = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
  const SEASONS = ["Frühling", "Sommer", "Herbst", "Winter"];
  const cases: [number, string, string[]][] = [[1, "hsu1_weekday", WEEK], [1, "hsu1_season_order", SEASONS], [3, "hsu3_weekday", WEEK]];
  for (const [grade, type, list] of cases) {
    const def = hsuDefs(grade).find((d) => d.type === type)!;
    const n = list.length;
    for (const level of LEVELS) for (let seed = 1; seed <= 200; seed++) {
      const ex = generateAtLevel(def, level, seededRng(seed));
      const i = Number(ex.params.i), kind = ex.params.kind;
      const want = kind === "after" ? list[(i + 1) % n] : kind === "before" ? list[(i + n - 1) % n] : list[i % n];
      assert.equal(optsOf(ex)[ex.answer], want, `${type} L${level} seed ${seed}`);
    }
  }
});

test("HSU: «Was kommt zuerst?» ha come risposta la voce che viene prima nell'elenco", () => {
  const def = hsuDefs(2).find((d) => d.type === "hsu2_life_butterfly")!;
  const ORDER = ["Ei", "Raupe", "Puppe", "Schmetterling"];
  for (const level of LEVELS) for (let seed = 1; seed <= 100; seed++) {
    const ex = generateAtLevel(def, level, seededRng(seed));
    const idx = optsOf(ex).map((x) => ORDER.indexOf(x));
    assert.ok(idx.every((i) => i >= 0));
    assert.equal(idx[ex.answer], Math.min(...idx));
  }
});

test("HSU: la risposta giusta non compare due volte e le domande a immagini hanno un'immagine", () => {
  for (const grade of [1, 2, 3, 4]) for (const def of hsuDefs(grade)) {
    for (let seed = 1; seed <= 60; seed++) {
      const ex = generateAtLevel(def, 3, seededRng(seed));
      const o = optsOf(ex);
      assert.equal(new Set(o).size, o.length);
      if (def.type.includes("_animal_find") || def.type.endsWith("_job_find")) assert.ok(o.every((x) => /\p{Extended_Pictographic}/u.test(x)), def.type);
      if (grade <= 2 && def.type.match(/_(animal|body|feeling|weather|season|vehicle|jobs|signs|organs|plant_parts)$/)) assert.ok(ex.pic, def.type);
    }
  }
});

test("pickExercise HSU sceglie solo contenuti HSU della classe", () => {
  for (const grade of [1, 2, 3, 4]) {
    const types = new Set(defsFor(grade, "hsu").map((d) => d.type));
    for (let i = 0; i < 150; i++) assert.ok(types.has(pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade, "hsu").ex.type));
  }
});

test("il server valuta gli esercizi HSU della classe del bambino e rifiuta quelli di altre classi o di altre materie", async () => {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kid = await addChild(db, "p", { nickname: "Lena", avatar: "fox", grade: 1, pin: "1234" });
  const scope = { childId: kid.id, familyId: fam.id };
  for (const grade of [1, 2, 3, 4]) {
    await setChildGrade(db, "p", kid.id, grade);
    for (let i = 0; i < 15; i++) {
      const { ex, seed, level } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade, "hsu");
      const r = await submitAttempt(db, scope, { exerciseType: ex.type, level, seed, ...answerFor(ex), durationMs: 4000 });
      assert.equal(r.correct, true, `${ex.type} seed ${seed}`);
    }
    const otherGrade = pickExercise(1, Math.random, grade === 4 ? 1 : grade + 1, "hsu");
    await assert.rejects(submitAttempt(db, scope, { exerciseType: otherGrade.ex.type, level: 1, seed: otherGrade.seed, ...answerFor(otherGrade.ex), durationMs: 4000 }));
  }
  // i bambini del Gymnasium non vedono HSU
  await setChildGrade(db, "p", kid.id, 6);
  const hsu = pickExercise(1, Math.random, 3, "hsu");
  await assert.rejects(submitAttempt(db, scope, { exerciseType: hsu.ex.type, level: 1, seed: hsu.seed, ...answerFor(hsu.ex), durationMs: 4000 }));
});
