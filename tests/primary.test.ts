import assert from "node:assert/strict";
import { test } from "node:test";
import { addChild, createFamily, setChildGrade } from "../lib/family.ts";
import { checkGenExercise, generateAtLevel, type ExerciseLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { findPrimaryDef, primaryDefs } from "../lib/primary/index.ts";
import { submitAttempt } from "../lib/study.ts";
import { testDb } from "./helpers.ts";
import { defsFor } from "../lib/topics.ts";
import { answerFor } from "./answers.ts";

const LEVELS = [1, 2, 3] as ExerciseLevel[];
const num = (s: string) => Number(s.replace(/\./g, ""));
const optsOf = (ex: ReturnType<typeof generateAtLevel>) => (ex.optionsL ? ex.optionsL.map((o) => o.de) : ex.options)!;

test("classi 1–4: ogni esercizio è ben formato, a risposte tappabili, con testo da leggere e in 3 livelli", () => {
  for (const grade of [1, 2, 3, 4]) {
    const defs = primaryDefs(grade);
    assert.ok(defs.length >= 12, `classe ${grade}: ${defs.length} tipi`);
    assert.equal(new Set(defs.map((d) => d.type)).size, defs.length, "tipi duplicati");
    for (const def of defs) {
      assert.ok(def.type.startsWith(`g${grade}_`), def.type);
      for (const level of LEVELS) {
        const seen = new Set<string>();
        for (let seed = 1; seed <= 300; seed++) {
          const ex = generateAtLevel(def, level, seededRng(seed));
          const where = `${def.type} L${level} seed ${seed}`;
          assert.equal(checkGenExercise(ex), null, where);
          assert.equal(ex.level, Math.min(level, def.maxLevel ?? 3), where);
          const o = optsOf(ex);
          assert.ok(o && o.length >= 2 && o.length <= 4, `${where}: ${o?.length} opzioni`);
          for (const x of o) assert.ok(x.length > 0 && x.length <= 26, `${where}: opzione «${x}»`);
          assert.ok(ex.prompt.de.length <= (grade <= 2 && !def.type.endsWith("_story") ? 48 : 90), `${where}: domanda troppo lunga «${ex.prompt.de}»`);
          for (const lang of ["de", "it", "en"] as const) assert.ok((ex.say ?? ex.prompt)[lang].length > 0, where);
          // deterministico: stesso seed, stesso esercizio
          assert.deepEqual(generateAtLevel(def, level, seededRng(seed)), ex, where);
          seen.add(ex.prompt.de + "|" + (ex.pic ? JSON.stringify(ex.pic) : "") + "|" + o.join(","));
        }
        assert.ok(seen.size >= 3, `${def.type} L${level}: poca varietà (${seen.size})`);
      }
    }
  }
});

test("classi 2–4: somme, differenze, prodotti e quozienti sono giusti e restano nel range della classe", () => {
  const MAX: Record<number, number> = { 2: 100, 3: 1000, 4: 1_000_000 };
  for (const grade of [2, 3, 4]) {
    for (const level of LEVELS) {
      for (let seed = 1; seed <= 400; seed++) {
        for (const kind of ["add", "sub", "times", "divide"] as const) {
          const def = findPrimaryDef(grade, `g${grade}_${kind}`)!;
          const ex = generateAtLevel(def, level, seededRng(seed));
          const where = `${def.type} L${level} seed ${seed}`;
          const p = ex.params as { a?: number; b?: number; n?: number; d?: number };
          const o = optsOf(ex);
          if (p.a !== undefined && p.b !== undefined) {
            const r = kind === "add" ? p.a + p.b : kind === "sub" ? p.a - p.b : kind === "times" ? p.a * p.b : p.a / p.b;
            assert.ok(Number.isInteger(r) && r >= 0, `${where}: risultato ${r}`);
            assert.equal(num(o[ex.answer]), r, where);
            if (kind === "add" || kind === "sub") assert.ok(p.a <= MAX[grade] && p.b <= MAX[grade] && p.a + (kind === "add" ? p.b : 0) <= MAX[grade], where);
            if (kind !== "times") assert.ok(o.every((x) => num(x) >= 0 && num(x) <= MAX[grade]), `${where}: ${o}`);
          } else {
            // divisione con resto
            const q = Math.floor(p.n! / p.d!), r = p.n! % p.d!;
            assert.ok(r > 0, where);
            assert.equal(o[ex.answer].replace(/\./g, ""), `${q} R ${r}`, where);
          }
        }
      }
    }
  }
});

test("classe 2: Einmaleins cresce di livello, classe 3: livello 3 senza numeri oltre 1000", () => {
  const times2 = findPrimaryDef(2, "g2_times")!;
  for (let seed = 1; seed <= 200; seed++) {
    const a1 = (generateAtLevel(times2, 1, seededRng(seed)).params as { a: number; b: number });
    assert.ok([a1.a, a1.b].some((x) => [2, 5, 10].includes(x)), `L1 ${a1.a}×${a1.b}`);
  }
  for (const d of primaryDefs(3)) {
    for (let seed = 1; seed <= 200; seed++) {
      const ex = generateAtLevel(d, 3, seededRng(seed));
      for (const o of optsOf(ex)) if (/^\d+$/.test(o.replace(/\./g, ""))) assert.ok(num(o) <= 1000 || d.type === "g3_pattern", `${d.type} ${o}`);
    }
  }
});

test("frazioni, Rest e resto in classe 3–4 sono calcolati dal programma", () => {
  for (const type of ["g3_fraction", "g4_fraction", "g2_fraction"]) {
    const def = findPrimaryDef(Number(type[1]), type)!;
    for (const level of LEVELS) for (let seed = 1; seed <= 300; seed++) {
      const ex = generateAtLevel(def, level, seededRng(seed));
      const p = ex.params as { num?: number; den?: number; whole?: number };
      if (p.whole === undefined) continue;
      assert.equal(p.whole % p.den!, 0, `${type} ${p.whole}`);
      assert.equal(num(ex.options![ex.answer]), (p.whole / p.den!) * p.num!, `${type} L${level} seed ${seed}`);
    }
  }
});

test("pickExercise per classe sceglie solo contenuti di quella classe", () => {
  for (const grade of [1, 2, 3, 4]) {
    const types = new Set(defsFor(grade).map((d) => d.type));
    for (let i = 0; i < 150; i++) assert.ok(types.has(pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade).ex.type));
  }
});

test("il server valuta gli esercizi della classe del bambino e rifiuta quelli di altre classi", async () => {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kid = await addChild(db, "p", { nickname: "Lena", avatar: "fox", grade: 2, pin: "1234" });
  const scope = { childId: kid.id, familyId: fam.id };
  for (const grade of [2, 3, 4, 1]) {
    await setChildGrade(db, "p", kid.id, grade);
    for (let i = 0; i < 20; i++) {
      const { ex, seed, level } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade);
      const r = await submitAttempt(db, scope, { exerciseType: ex.type, level, seed, ...answerFor(ex), durationMs: 4000 });
      assert.equal(r.correct, true, `${ex.type} seed ${seed}`);
    }
    const other = pickExercise(1, Math.random, grade === 4 ? 2 : grade + 1);
    await assert.rejects(submitAttempt(db, scope, { exerciseType: other.ex.type, level: 1, seed: other.seed, ...answerFor(other.ex), durationMs: 4000 }));
  }
});
