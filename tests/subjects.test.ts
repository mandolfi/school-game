import assert from "node:assert/strict";
import { test } from "node:test";
import { addChild, createFamily } from "../lib/family.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { checkGenExercise, generateAtLevel, isCorrect, type ExerciseLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { submitAttempt } from "../lib/study.ts";
import { findSubjectDef, subjectDefs, subjectOfType, subjectsForGrade, type SubjectId } from "../lib/subjects/index.ts";
import { testDb } from "./helpers.ts";
import { answerFor, wrongFor } from "./answers.ts";

const LEVELS: ExerciseLevel[] = [1, 2, 3];
type Sub = Exclude<SubjectId, "math">;
const MATRIX: [Sub, number, string][] = [
  ["nt", 5, "nt5_"], ["nt", 6, "nt6_"], ["bio", 7, "bio7_"], ["bio", 8, "bio8_"],
  ["geo", 5, "geo5_"], ["geo", 6, "geo6_"], ["geo", 7, "geo7_"], ["geo", 8, "geo8_"],
];

test("Sachfächer: Aufgaben sind vollständig, zweisprachig, deterministisch und ohne doppelte Antworten", () => {
  for (const [subject, grade, prefix] of MATRIX) {
    const defs = subjectDefs(subject, grade);
    assert.ok(defs.length >= 8, `${subject} ${grade}: zu wenige Themen (${defs.length})`);
    assert.equal(new Set(defs.map((d) => d.type)).size, defs.length, "doppelte Typen");
    for (const def of defs) {
      assert.ok(def.type.startsWith(prefix), def.type);
      for (const level of LEVELS) {
        const prompts = new Set<string>();
        for (let seed = 1; seed <= 150; seed++) {
          const ex = generateAtLevel(def, level, seededRng(seed));
          const where = `${def.type} L${level} seed ${seed}`;
          assert.equal(checkGenExercise(ex), null, where);
          assert.ok(!ex.visual && !ex.interaction && !ex.boss, where);
          assert.equal(ex.level, level, where);
          for (const s of [ex.prompt.de, ex.prompt.it, ex.hint.de, ex.hint.it, ...ex.solution.flatMap((x) => [x.de, x.it]), ...(ex.options ?? [])]) {
            assert.ok(s.trim() && !/NaN|undefined|Infinity|\[object/.test(s), `${where}: «${s}»`);
          }
          if (ex.options || ex.optionsL) {
            const opts = ex.optionsL ? ex.optionsL.map((o) => o.de) : ex.options!;
            assert.ok(opts.length >= 2 && opts.length <= 4, `${where}: ${opts.length} Optionen`);
            assert.ok(isCorrect(ex, ex.answer) && !isCorrect(ex, (ex.answer + 1) % opts.length), where);
          }
          assert.deepEqual(generateAtLevel(def, level, seededRng(seed)), ex, `${where}: nicht deterministisch`);
          prompts.add(`${ex.prompt.de}|${(ex.optionsL ? ex.optionsL.map((o) => o.de) : ex.options ?? []).join("/")}`);
        }
        assert.ok(prompts.size >= 3, `${def.type} L${level}: zu wenig Abwechslung (${prompts.size})`);
      }
    }
  }
});


test("Fächerliste je Klasse", () => {
  assert.deepEqual(subjectsForGrade(5), ["math", "deutsch", "english", "nt", "geo"]);
  assert.deepEqual(subjectsForGrade(6), ["math", "deutsch", "english", "nt", "geo"]);
  assert.deepEqual(subjectsForGrade(7), ["math", "deutsch", "english", "bio", "geo"]);
  assert.deepEqual(subjectsForGrade(8), ["math", "deutsch", "english", "bio", "geo"]);
  for (const g of [1, 2, 3, 4]) assert.deepEqual(subjectsForGrade(g), ["math", "deutsch"]); // + HSU (lib/hsu, scelta separata)
  for (const g of [9, 10, 13]) assert.deepEqual(subjectsForGrade(g), ["math"]);
  assert.equal(subjectOfType("nt5_zelle"), "nt");
  assert.equal(subjectOfType("bio8_blut"), "bio");
  assert.equal(subjectOfType("geo5_massstab"), "geo");
  assert.equal(subjectOfType("eng7_present_perfect"), "english");
  assert.equal(subjectOfType("de2_artikel"), "deutsch");
  assert.equal(subjectOfType("g6_x"), "math");
});

test("Server: Sachfach-Aufgaben nur in der eigenen Klasse, falsche Antwort zählt nicht", async () => {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kids = new Map<number, { childId: string; familyId: string }>();
  for (const g of [1, 5, 6, 7, 8, 9]) {
    const c = await addChild(db, "p", { nickname: `K${g}`, avatar: "fox", grade: g, pin: "1234" });
    kids.set(g, { childId: c.id, familyId: fam.id });
  }
  for (const [subject, grade] of MATRIX) {
    for (let i = 0; i < 12; i++) {
      const { ex, seed, level } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade, subject);
      assert.ok(ex.type.startsWith(subject === "nt" ? "nt" : subject === "bio" ? "bio" : "geo"));
      const ok = await submitAttempt(db, kids.get(grade)!, { exerciseType: ex.type, level, seed, ...answerFor(ex), durationMs: 4000 });
      assert.equal(ok.correct, true, `${ex.type} seed ${seed}`);
      const wrong = ex.options || ex.optionsL ? (ex.answer + 1) % (ex.optionsL?.length ?? ex.options!.length) : ex.answer + 1;
      const bad = await submitAttempt(db, kids.get(grade)!, { exerciseType: ex.type, level, seed, ...(ex.interaction ? wrongFor(ex) : { answer: wrong }), durationMs: 4000 });
      assert.equal(bad.correct, false);
    }
  }
  // Ein Typ einer anderen Klasse oder eines Fachs, das es dort nicht gibt, wird abgelehnt.
  const geo5 = pickExercise(1, Math.random, 5, "geo");
  const nt6 = pickExercise(1, Math.random, 6, "nt");
  const bio7 = pickExercise(1, Math.random, 7, "bio");
  for (const g of [1, 6, 7, 8, 9]) await assert.rejects(submitAttempt(db, kids.get(g)!, { exerciseType: geo5.ex.type, level: 1, seed: geo5.seed, answer: geo5.ex.answer, durationMs: 4000 }), `geo5 für Klasse ${g}`);
  for (const g of [1, 5, 7, 9]) await assert.rejects(submitAttempt(db, kids.get(g)!, { exerciseType: nt6.ex.type, level: 1, seed: nt6.seed, answer: nt6.ex.answer, durationMs: 4000 }), `nt6 für Klasse ${g}`);
  for (const g of [1, 5, 6, 8, 9]) await assert.rejects(submitAttempt(db, kids.get(g)!, { exerciseType: bio7.ex.type, level: 1, seed: bio7.seed, answer: bio7.ex.answer, durationMs: 4000 }), `bio7 für Klasse ${g}`);
  assert.equal(findSubjectDef(5, "nt6_frucht"), undefined);
});

test("pickExercise: ohne Fach oder bei fehlendem Fach bleibt es Mathematik", () => {
  for (let i = 0; i < 20; i++) {
    assert.ok(!/^(nt|bio|geo)\d/.test(pickExercise(1, Math.random, 5).ex.type));
    assert.ok(!/^(nt|bio|geo)\d/.test(pickExercise(1, Math.random, 3, "geo").ex.type));
    assert.ok(!/^(nt|bio|geo)\d/.test(pickExercise(1, Math.random, 9, "nt").ex.type));
  }
});
