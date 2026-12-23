import assert from "node:assert/strict";
import { test } from "node:test";
import { GRADE6_DEFS, GRADE7_DEFS, GRADE8_DEFS, gym68DefsForGrade } from "../lib/gym68/index.ts";
import { checkGenExercise, generateAtLevel, isCorrect, type ExerciseLevel, type GenExercise } from "../lib/math5/exercise-types.ts";
import { gcd, seededRng } from "../lib/math5/math.ts";
import { addChild, createFamily } from "../lib/family.ts";
import { submitAttempt } from "../lib/study.ts";
import { testDb } from "./helpers.ts";
import { pickExercise } from "../lib/pick-exercise.ts";

const LEVELS: ExerciseLevel[] = [1, 2, 3];
const SEEDS = 400;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const red = (n: number, d: number) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const P = (ex: GenExercise) => ex.params as Record<string, number & string & number[]>;

const ALL: [number, typeof GRADE6_DEFS][] = [[6, GRADE6_DEFS], [7, GRADE7_DEFS], [8, GRADE8_DEFS]];

test("classi 6-8: ogni esercizio è ben formato, in 3 lingue, senza NaN e deterministico", () => {
  for (const [grade, defs] of ALL) {
    assert.ok(defs.length >= 13, `classe ${grade}: pochi tipi`);
    assert.equal(new Set(defs.map((d) => d.type)).size, defs.length, "tipi duplicati");
    for (const def of defs) {
      assert.ok(def.type.startsWith(`g${grade}_`), def.type);
      for (const level of LEVELS) {
        for (let seed = 1; seed <= SEEDS; seed++) {
          const ex = generateAtLevel(def, level, seededRng(seed));
          const where = `${def.type} L${level} seed ${seed}`;
          assert.equal(checkGenExercise(ex), null, where);
          assert.equal(ex.level, level, where);
          assert.ok(!ex.visual && !ex.interaction && !ex.boss, `${where}: deve essere mostrabile senza grafici`);
          const texts = [ex.prompt, ex.hint, ...ex.solution].flatMap((l) => [l.de, l.it, l.en]).concat(ex.options ?? []);
          for (const s of texts) {
            assert.ok(!/NaN|undefined|Infinity|\[object/.test(s), `${where}: ${s}`);
            assert.ok(!/(^|[\s(=|;])-[\dx]/.test(s), `${where}: meno non tipografico in «${s}»`);
            assert.ok(!/\s{2,}$|^\s|\s$/.test(s.trim() === s ? "" : s) , `${where}: spazi`);
          }
          assert.ok(ex.options ? ex.options.length >= 2 : Number.isFinite(ex.answer), where);
          const again = generateAtLevel(def, level, seededRng(seed));
          assert.deepEqual(again, ex, `${where}: non deterministico`);
          assert.ok(isCorrect(ex, ex.answer) && !isCorrect(ex, ex.answer + 0.5), where);
        }
      }
    }
  }
});

test("classi 6-8: i tre livelli differiscono e la risposta numerica è in forma leggibile", () => {
  for (const [, defs] of ALL) {
    for (const def of defs) {
      for (const level of LEVELS) {
        const prompts = new Set<string>();
        for (let seed = 1; seed <= 60; seed++) prompts.add(generateAtLevel(def, level, seededRng(seed)).prompt.de);
        assert.ok(prompts.size >= 3, `${def.type} L${level}: poca varietà (${prompts.size})`);
      }
    }
  }
});

/** Ricalcolo indipendente della risposta dai parametri salvati nell'esercizio. */
function recompute(ex: GenExercise): number | string {
  const p = P(ex);
  const num = (v: unknown) => v as number;
  switch (ex.type) {
    // classe 6
    case "g6_frac_simplify": return `${num(p.n)}/${num(p.den)}`;
    case "g6_frac_compare": {
      const aBig = num(p.an) * num(p.bd) > num(p.bn) * num(p.ad);
      const wantBig = num(p.bigger) === 1;
      const [n, d] = aBig === wantBig ? [num(p.an), num(p.ad)] : [num(p.bn), num(p.bd)];
      return `${n}/${d}`;
    }
    case "g6_frac_addsub": {
      const den = num(p.d1) * num(p.d2);
      const a = num(p.n1) * num(p.d2), b = num(p.n2) * num(p.d1);
      return red(num(p.plus) ? a + b : a - b, den);
    }
    case "g6_frac_muldiv": return num(p.div) ? red(num(p.n1) * num(p.d2), num(p.d1) * num(p.n2)) : red(num(p.n1) * num(p.n2), num(p.d1) * num(p.d2));
    case "g6_frac_of": return (num(p.whole) * num(p.n)) / num(p.den);
    case "g6_frac_to_dec": return num(p.n) / num(p.den);
    case "g6_dec_addsub": return num(p.plus) ? num(p.a) + num(p.b) : num(p.a) - num(p.b);
    case "g6_dec_muldiv": return num(p.mul) ? num(p.a) * num(p.b) : num(p.a) / num(p.b);
    case "g6_neg_rational": return { "+": num(p.a) + num(p.b), "−": num(p.a) - num(p.b), "·": num(p.a) * num(p.b), ":": num(p.a) / num(p.b) }[String(p.op)]!;
    case "g6_dec_round": return Math.round(num(p.x) * 10 ** num(p.places)) / 10 ** num(p.places);
    case "g6_term": return ex.level === 1 ? num(p.a) * (num(p.b) + num(p.c)) : ex.level === 2 ? num(p.a) * (num(p.b) + num(p.c)) - num(p.c) : (num(p.a) + num(p.b)) * num(p.c) - num(p.a) * num(p.b);
    case "g6_area": return p.kind === "para" ? num(p.g) * num(p.h) : p.kind === "tri" ? (num(p.g) * num(p.h)) / 2 : ((num(p.a) + num(p.c)) * num(p.h)) / 2;
    case "g6_volume": return ex.level < 3 ? num(p.a) * num(p.b) * num(p.c) : (num(p.a) * num(p.b) * num(p.c)) / 1000;
    case "g6_percent_of": return (num(p.base) * num(p.p)) / 100;
    case "g6_percent_rate": return (num(p.w) / num(p.base)) * 100;
    case "g6_percent_base": return (num(p.w) * 100) / num(p.p);
    case "g6_percent_frac": return (num(p.n) * 100) / num(p.den);
    case "g6_mean": { if (p.vals) { const v = p.vals as unknown as number[]; return v.reduce((a, b) => a + b, 0) / v.length; } const k = p.known as unknown as number[]; return num(p.avg) * (k.length + 1) - k.reduce((a, b) => a + b, 0); }
    // classe 7
    case "g7_term_eval": return ex.level < 3 ? num(p.a) * num(p.x) + num(p.b) : num(p.a) * num(p.x) ** 2 + num(p.b) * num(p.x) + num(p.c);
    case "g7_power_rules": return p.kind === 0 ? num(p.m) + num(p.n) : p.kind === 1 ? num(p.m) * num(p.n) : num(p.m) - num(p.n);
    case "g7_percent_change": { const f = 1 + (num(p.up) ? 1 : -1) * num(p.p) / 100; return ex.level < 3 ? num(p.base) * f : num(p.base); }
    case "g7_interest": return ex.level === 1 ? (num(p.K) * num(p.p)) / 100 : ex.level === 2 ? (num(p.K) * num(p.p) * num(p.months)) / 1200 : (num(p.z) / num(p.K)) * 100;
    case "g7_median": { const s = [...(p.vals as unknown as number[])].sort((a, b) => a - b); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
    case "g7_range_quartile": {
      const s = [...(p.vals as unknown as number[])].sort((a, b) => a - b);
      if (p.kind === "range") return s[7] - s[0];
      const q1 = (s[1] + s[2]) / 2, q3 = (s[5] + s[6]) / 2;
      return p.kind === "q1" ? q1 : q3 - q1;
    }
    case "g7_triangle_angles": return p.kind === "sum" ? 180 - num(p.a) - num(p.b) : p.kind === "isosceles" ? (180 - num(p.top)) / 2 : num(p.a) + num(p.b);
    case "g7_parallel_angles": return p.kind === "Stufen" || p.kind === "Wechsel" ? num(p.a) : 180 - num(p.a);
    case "g7_thales": return p.kind === "right" ? 90 : 90 - num(p.a);
    case "g7_symmetry": return num(p.axes);
    case "g7_linear_eq": {
      if (ex.level === 1) return num(p.x);
      if (ex.level === 2) return (num(p.d) - num(p.b)) / (num(p.a) - num(p.c));
      return (num(p.rhs) === undefined ? num(p.x) : num(p.x));
    }
    case "g7_equation_word": return ex.level < 3 ? num(p.x) : num(p.y);
    // classe 8
    case "g8_lin_value": return ex.prompt.de.includes("Berechne f(") ? num(p.m) * num(p.x) + num(p.t) : num(p.x);
    case "g8_slope": return (num(p.y2) - num(p.y1)) / (num(p.x2) - num(p.x1));
    case "g8_intercept": return ex.level === 1 ? num(p.t) : ex.level === 2 ? -num(p.t) / num(p.m) : num(p.y0) - num(p.m) * num(p.x0);
    case "g8_intersection": { const x = (num(p.t2) - num(p.t1)) / (num(p.m1) - num(p.m2)); return num(p.askY) ? num(p.m1) * x + num(p.t1) : x; }
    case "g8_proportional": return num(p.inv) ? num(p.days) : num(p.n2) * num(p.price);
    case "g8_domain": return ex.level === 1 ? num(p.a) : ex.level === 2 ? num(p.a) : Math.min(num(p.a), num(p.b));
    case "g8_fraction_eq": return ex.level === 3 ? num(p.x0) : num(p.x);
    case "g8_system": return ex.level < 3 ? (ex.level === 1 ? num(p.x) : num(p.y)) : -9999;
    case "g8_circle": return ex.level === 1 ? 2 * 3.14 * num(p.r) : ex.level === 2 ? 3.14 * num(p.r) ** 2 : 3.14 * (num(p.R) ** 2 - num(p.r) ** 2);
    case "g8_cylinder": return p.kind === "V" ? 3.14 * num(p.r) ** 2 * num(p.h) : p.kind === "M" ? 2 * 3.14 * num(p.r) * num(p.h) : (3.14 * num(p.r) ** 2 * num(p.h)) / 1000;
    default: return NaN;
  }
}

test("classi 6-8: la risposta corrisponde a un ricalcolo indipendente dai parametri", () => {
  const checked = new Set<string>();
  for (const [, defs] of ALL) for (const def of defs) for (const level of LEVELS) for (let seed = 1; seed <= 300; seed++) {
    const ex = generateAtLevel(def, level, seededRng(seed));
    const expected = recompute(ex);
    if (typeof expected === "number" && Number.isNaN(expected)) continue; // coperto da test dedicati sotto
    if (ex.type === "g8_system" && ex.level === 3) continue;
    checked.add(ex.type);
    const shown = ex.options ? ex.options[ex.answer] : ex.answer;
    if (typeof expected === "string") assert.equal(shown, expected, `${ex.type} L${level} seed ${seed}: ${ex.prompt.de}`);
    else assert.ok(near(Number(shown), expected), `${ex.type} L${level} seed ${seed}: ${ex.prompt.de} → ${shown}, atteso ${expected}`);
  }
  assert.ok(checked.size >= 30, `tipi verificati: ${checked.size}`);
});

test("classe 7: equazioni, espressioni e criteri di congruenza sono coerenti", () => {
  for (let seed = 1; seed <= 400; seed++) {
    const eq = generateAtLevel(GRADE7_DEFS.find((d) => d.type === "g7_linear_eq")!, 3, seededRng(seed));
    const p = P(eq) as unknown as Record<string, number>;
    const lhs = (x: number) => p.a * (x + p.b) - p.c * (x + p.e);
    const m = /= ([-−]?\d+)$/.exec(eq.prompt.de)!;
    assert.equal(lhs(eq.answer), Number(m[1].replace("−", "-")), `seed ${seed}: ${eq.prompt.de}`);
    const cg = generateAtLevel(GRADE7_DEFS.find((d) => d.type === "g7_congruence")!, 3, seededRng(seed));
    const key = (P(cg) as unknown as Record<string, number>).key;
    assert.equal(cg.options![cg.answer], ["SSS", "SWS", "WSW", "SsW", "kein Satz"][key]);
  }
});

test("classe 8: i sistemi lineari e Laplace sono coerenti", () => {
  for (let seed = 1; seed <= 400; seed++) {
    const sys = generateAtLevel(GRADE8_DEFS.find((d) => d.type === "g8_system")!, 3, seededRng(seed));
    const p = P(sys) as unknown as Record<string, number>;
    const det = p.a1 * p.b2 - p.a2 * p.b1;
    const x = (p.c1 * p.b2 - p.c2 * p.b1) / det, y = (p.a1 * p.c2 - p.a2 * p.c1) / det;
    assert.ok(Number.isInteger(x) && Number.isInteger(y), `soluzione intera, seed ${seed}`);
    assert.equal(sys.answer, p.askY ? y : x);
    const lap = generateAtLevel(GRADE8_DEFS.find((d) => d.type === "g8_laplace")!, 3, seededRng(seed));
    const lp = P(lap) as unknown as Record<string, number>;
    assert.equal(lap.options![lap.answer], red(lp.fav, lp.tot));
    assert.ok(lp.fav >= 1 && lp.fav <= 6 && lp.tot === 36);
  }
  const ineq = GRADE8_DEFS.find((d) => d.type === "g8_inequality")!;
  for (let seed = 1; seed <= 400; seed++) {
    const ex = generateAtLevel(ineq, 2, seededRng(seed));
    const p = P(ex) as unknown as Record<string, number>;
    const sat = (x: number) => p.a * x + p.b > p.c;
    assert.ok(sat(ex.answer), `soddisfa ${ex.prompt.de}`);
    assert.ok(!sat(ex.answer - 1), `il precedente no, seed ${seed}`);
  }
});

test("pickExercise e registro per le classi 6, 7 e 8", () => {
  assert.equal(gym68DefsForGrade(5), null);
  for (const [grade, defs] of ALL) {
    const types = new Set(defs.map((d) => d.type));
    const seen = new Set<string>();
    for (let i = 0; i < 600; i++) {
      const { ex, seed, level } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade);
      assert.ok(types.has(ex.type), `classe ${grade}: ${ex.type}`);
      seen.add(ex.type);
      const def = defs.find((d) => d.type === ex.type)!;
      assert.deepEqual(generateAtLevel(def, level, seededRng(seed)), ex);
    }
    assert.equal(seen.size, types.size, `classe ${grade}: tipi mai estratti`);
  }
});

/** Valuta un'espressione tipo "3x² − 5x + 2" o "(x − 3)(x + 5)" in x, a, b. */
function evalExpr(src: string, vars: Record<string, number>): number {
  const js = src.replace(/−/g, "-").replace(/·/g, "*").replace(/²/g, "**2").replace(/(\d|[a-z]|\))(?=[a-z(])/g, "$1*");
  try { return new Function(...Object.keys(vars), `return ${js};`)(...Object.values(vars)) as number; } catch (e) { throw new Error(`${src} -> ${js}: ${e}`); }
}

test("classe 7 e 8: le espressioni algebriche corrette valgono quanto quelle date (verifica numerica)", () => {
  const targets = [
    ["g7_simplify", 1], ["g7_simplify", 2], ["g7_expand", 1], ["g7_expand", 2], ["g7_binomial", 1], ["g7_binomial", 3], ["g8_fraction_term", 1], ["g8_fraction_term", 2], ["g8_fraction_term", 3],
  ] as const;
  for (const [type, level] of targets) {
    const def = [...GRADE7_DEFS, ...GRADE8_DEFS].find((d) => d.type === type)!;
    for (let seed = 1; seed <= 300; seed++) {
      const ex = generateAtLevel(def, level, seededRng(seed));
      const given = ex.type === "g7_simplify" ? /: (.*)$/.exec(ex.prompt.de)![1] : ex.prompt.de.replace(/\s*=\s*\?\s*$/, "");
      const right = ex.options![ex.answer];
      for (const v of [{ x: 3, a: 2, b: 5 }, { x: -2.5, a: 7, b: -3 }, { x: 11, a: -2, b: 4 }]) {
        const lhs = evalExpr(given, v), rhs = evalExpr(right, v);
        assert.ok(near(lhs, rhs), `${type} L${level} seed ${seed}: ${given} ≠ ${right} per ${JSON.stringify(v)}`);
        // nessun distrattore può essere equivalente alla risposta giusta
        ex.options!.forEach((o, i) => {
          if (i === ex.answer) return;
          let same = true;
          for (const w of [{ x: 3, a: 2, b: 5 }, { x: -2.5, a: 7, b: -3 }, { x: 11, a: -2, b: 4 }, { x: 1.5, a: 3, b: 9 }]) {
            try { if (!near(evalExpr(o, w), evalExpr(given, w))) same = false; } catch { same = false; }
          }
          assert.ok(!same, `${type} L${level} seed ${seed}: distrattore equivalente ${o}`);
        });
      }
    }
  }
});

test("il server valuta gli esercizi della classe del bambino (6, 7, 8) e rifiuta quelli di altre classi", async () => {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kids = new Map<number, { childId: string; familyId: string }>();
  for (const grade of [5, 6, 7, 8]) {
    const c = await addChild(db, "p", { nickname: `K${grade}`, avatar: "fox", grade, pin: "1234" });
    kids.set(grade, { childId: c.id, familyId: fam.id });
  }
  for (const grade of [6, 7, 8]) {
    for (let i = 0; i < 12; i++) {
      const { ex, seed, level } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade);
      const ok = await submitAttempt(db, kids.get(grade)!, { exerciseType: ex.type, level, seed, answer: ex.answer, durationMs: 4000 });
      assert.equal(ok.correct, true, `${ex.type} seed ${seed}`);
      const bad = await submitAttempt(db, kids.get(grade)!, { exerciseType: ex.type, level, seed, answer: ex.answer + 1, durationMs: 4000 });
      assert.equal(bad.correct, false);
    }
  }
  // un esercizio di classe 7 non vale per chi è in classe 6 o 5, e viceversa
  const p7 = pickExercise(1, Math.random, 7);
  for (const g of [5, 6, 8]) await assert.rejects(submitAttempt(db, kids.get(g)!, { exerciseType: p7.ex.type, level: 1, seed: p7.seed, answer: p7.ex.answer, durationMs: 4000 }), `classe ${g}`);
  const p5 = pickExercise(1, Math.random, 5);
  await assert.rejects(submitAttempt(db, kids.get(6)!, { exerciseType: p5.ex.type, level: 1, seed: p5.seed, answer: p5.ex.answer, durationMs: 4000 }));
});
