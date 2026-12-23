import assert from "node:assert/strict";
import { test } from "node:test";
import { addChild, createFamily } from "../lib/family.ts";
import { checkGenExercise, generateAtLevel, isCorrect, type ExerciseLevel, type GenExercise } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { submitAttempt } from "../lib/study.ts";
import { UPPER_DEFS_BY_GRADE, findUpperDef, isUpperGrade, upperDefsForGrade } from "../lib/gym9/index.ts";
import { binomTail } from "../lib/gym9/grade12.ts";
import { cross, dot, lagePos, sub, type V3 } from "../lib/gym9/grade13.ts";
import { testDb } from "./helpers.ts";

const LEVELS: ExerciseLevel[] = [1, 2, 3];
const SEEDS = 250;
const gen = (grade: number, type: string, level: ExerciseLevel, seed: number) => generateAtLevel(findUpperDef(grade, type)!, level, seededRng(seed));
function each(grade: number, type: string, fn: (ex: GenExercise, level: ExerciseLevel, seed: number) => void, seeds = SEEDS) {
  for (const level of LEVELS) for (let seed = 1; seed <= seeds; seed++) {
    try { fn(gen(grade, type, level, seed), level, seed); } catch (e) { throw new Error(`${type} L${level} seed ${seed}: ${(e as Error).message}`); }
  }
}

// ---- mini-valutatore di formule: testo del prompt → funzione JS, per verifiche indipendenti
const SUPS: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
function toFn(src: string, v = "x"): (x: number) => number {
  let s = src.replace(/−/g, "-").replace(/·/g, "*").replace(/(\d),(\d)/g, "$1.$2");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `**(${[...m].map((c) => SUPS[c]).join("")})`);
  s = s.replace(/√(\d+(\.\d+)?|\([^)]*\)|[a-z])/g, "Math.sqrt($1)");
  s = s.replace(new RegExp(`(\\d|\\)|${v})(?=[${v}(])`, "g"), "$1*").replace(/\)(?=\d)/g, ")*");
  s = s.replace(new RegExp(`(\\d+(?:\\.\\d+)?|${v}|\\([^()]*\\))\\*\\*\\((-?\\d+)\\)`, "g"), "Math.pow($1,$2)");
  return new Function(v, `return ${s};`) as (x: number) => number;
}
const D = (f: (x: number) => number, x: number) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
const D2 = (f: (x: number) => number, x: number) => (f(x + 1e-3) - 2 * f(x) + f(x - 1e-3)) / 1e-6;
function integrate(f: (x: number) => number, a: number, b: number, n = 2000) {
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
const near = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const quad = (f: (x: number) => number): [number, number, number] => [(f(1) + f(-1)) / 2 - f(0), (f(1) - f(-1)) / 2, f(0)];

// ---- struttura
test("classi 9–13: ogni esercizio è ben formato, nelle due lingue, con risposta digitabile", () => {
  const seen = new Set<string>();
  for (const grade of [9, 10, 11, 12, 13]) {
    const defs = upperDefsForGrade(grade);
    assert.ok(defs.length >= 8, `classe ${grade}: almeno 8 tipi`);
    for (const def of defs) {
      assert.ok(!seen.has(def.type), `tipo duplicato ${def.type}`); seen.add(def.type);
      assert.ok(def.type.startsWith(`g${grade}_`), def.type);
      const levelsSeen = new Set<string>();
      each(grade, def.type, (ex, level) => {
        assert.equal(checkGenExercise(ex), null);
        assert.equal(ex.level, level);
        for (const lang of ["de", "it"] as const) {
          for (const txt of [ex.prompt[lang], ex.hint[lang], ...ex.solution.map((s) => s[lang])]) {
            assert.ok(!/NaN|undefined|Infinity|\[object/.test(txt), `testo rotto: ${txt}`);
          }
          assert.ok(ex.prompt[lang].length <= 260, `prompt lungo: ${ex.prompt[lang]}`);
        }
        const opts = ex.optionsL ? ex.optionsL.map((o) => o.de) : ex.options;
        if (opts) {
          assert.ok(opts.length >= 2 && opts.length <= 4, "2-4 opzioni");
          if (ex.optionsL) assert.ok(ex.optionsL.every((o) => o.it.length > 0), "opzione IT");
        } else {
          assert.ok(Math.abs(ex.answer) < 1e7);
          if (!ex.tolerance) assert.equal(Math.round(ex.answer * 1e4) / 1e4, ex.answer, "risposta digitabile (≤ 4 decimali)");
        }
        levelsSeen.add(ex.prompt.de);
      });
      assert.ok(levelsSeen.size > 12, `${def.type}: varietà (${levelsSeen.size})`);
    }
  }
  assert.ok(seen.size >= 50, `almeno 50 tipi in tutto (${seen.size})`);
});

test("classi 9–13: stesso seed = stesso esercizio; la risposta giusta è accettata, una sbagliata no", () => {
  for (const grade of [9, 10, 11, 12, 13]) for (const def of upperDefsForGrade(grade)) {
    for (const level of LEVELS) for (let seed = 1; seed <= 40; seed++) {
      const a = generateAtLevel(def, level, seededRng(seed)); const b = generateAtLevel(def, level, seededRng(seed));
      assert.deepEqual(a, b);
      assert.ok(isCorrect(a, a.answer));
      const opts = a.optionsL ?? a.options;
      if (!opts) assert.ok(!isCorrect(a, a.answer + 1 + (a.tolerance ?? 0) * 2), `${def.type}`);
      else assert.ok(!isCorrect(a, (a.answer + 1) % opts.length));
    }
  }
});

// ---- classe 9
test("9ª: radici, equazioni quadratiche, vertice, Pitagora", () => {
  each(9, "g9_wurzel", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer ** 2, p.k ** 2);
    if (l === 2) near(ex.answer, Math.sqrt(p.x * p.y));
    if (l === 3) near(ex.answer * ex.answer * p.b, p.n);
  });
  each(9, "g9_quadgl", (ex, l) => {
    if (l === 1) { const m = /^(\d*)x² = (\d+)\./.exec(ex.prompt.de)!; near((m[1] === "" ? 1 : Number(m[1])) * ex.answer ** 2, Number(m[2])); return; }
    const f = toFn(/^(.*?) = 0/.exec(ex.prompt.de)![1]); const [qa, qb, qc] = quad(f);
    near(f(ex.answer), 0, 1e-9);
    const disc = qb * qb - 4 * qa * qc; const r1 = (-qb - Math.sqrt(disc)) / (2 * qa), r2 = (-qb + Math.sqrt(disc)) / (2 * qa);
    const larger = ex.prompt.de.includes("größere"); near(ex.answer, larger ? Math.max(r1, r2) : Math.min(r1, r2), 1e-9);
  });
  each(9, "g9_diskr", (ex, l) => {
    const f = toFn(/^(?:Wie viele Lösungen hat )?(.*?)(?: = 0|\.)/.exec(ex.prompt.de)![1]); const [a, b, c] = quad(f);
    const d = b * b - 4 * a * c;
    if (l < 3) near(ex.answer, d);
    if (l === 3) assert.equal(ex.options![ex.answer], ["keine Lösung", "genau eine Lösung", "zwei Lösungen"][d < 0 ? 0 : d === 0 ? 1 : 2]);
  });
  each(9, "g9_scheitel", (ex, l) => {
    if (l === 1) return;
    const f = toFn(/f\(x\) = (.*?)\./.exec(ex.prompt.de)![1]);
    let best = l === 3 && ex.prompt.de.includes("größte") ? -Infinity : Infinity;
    for (let x = -20; x <= 20; x += 0.01) best = l === 3 && ex.prompt.de.includes("größte") ? Math.max(best, f(x)) : Math.min(best, f(x));
    near(ex.answer, best, 1e-3);
  }, 80);
  each(9, "g9_pyth", (ex, l) => {
    const m = ex.prompt.de.match(/\d+/g)!.map(Number);
    if (l < 3 && ex.prompt.de.includes("Hypotenuse c?")) near(ex.answer ** 2, m[0] ** 2 + m[1] ** 2);
    else if (l < 3) near(ex.answer ** 2 + m[1] ** 2, m[0] ** 2);
    else near(ex.answer, Math.hypot(m[0], m[1]));
  });
});

test("9ª: Strahlensatz, Ähnlichkeit, Trigonometrie, Vierfeldertafel, Potenzen", () => {
  each(9, "g9_strahl", (ex, l) => {
    const p = ex.params as Record<string, number>;
    const SAp = l < 3 ? p.SAp : p.SA + p.AAp;
    near(ex.answer / p.AB, SAp / p.SA);
  });
  each(9, "g9_aehnl", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer, p.k * p.l); if (l === 2) near(ex.answer, p.A * p.k * p.k);
    if (l === 3) near((ex.answer / p.a1) ** 2, p.A2 / p.A1);
  });
  each(9, "g9_trig", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 3 && ex.prompt.de.includes("Wie groß ist α")) { near(Math.sin((ex.answer * Math.PI) / 180) * p.c, Number(String(p.a).replace(",", ".")), 0.01); return; }
    if (l === 3) {
      const r = (p.al * Math.PI) / 180;
      near(ex.answer, p.fn === "sin" ? p.c * Math.sin(r) : p.fn === "cos" ? p.c * Math.cos(r) : p.c * Math.tan(r));
    }
    if (l === 1) {
      const q = p as unknown as { a: number; b: number; c: number; fn: string };
      const v = { sin: q.a / q.c, cos: q.b / q.c, tan: q.a / q.b }[q.fn]!;
      const [x, y] = ex.options![ex.answer].split("/").map(Number); near(x / y, v);
    }
  });
  each(9, "g9_vierfeld", (ex, l) => {
    const p = ex.params as Record<string, number>;
    const onlyA = ex.prompt.de.includes("nur Fußball");
    if (l === 1) near(ex.answer, onlyA ? p.nA - p.nAB : p.nB - p.nAB);
    if (l === 2) near(ex.answer, p.N - (p.nA + p.nB - p.nAB));
    if (l === 3) near(ex.answer, ((p.nA - p.nAB + p.nB - p.nAB) / p.N) * 100, 1e-9);
    assert.ok(p.nAB <= Math.min(p.nA, p.nB) && p.nA + p.nB - p.nAB <= p.N);
  });
  each(9, "g9_potenz", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 2) near(ex.answer, p.a ** -p.n, 1e-12);
    if (l === 3) near(Math.pow(p.base, p.m / p.n), ex.answer, 1e-9);
  });
});

// ---- classe 10
test("10ª: crescita esponenziale, logaritmi, poligoni, solidi, probabilità", () => {
  each(10, "g10_expwachs", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer, p.K0 * 2 ** p.n);
    if (l === 2) near(ex.answer, p.K0 * (1 + p.p / 100) ** p.n, 1e-9);
    if (l === 3) near(ex.answer, p.m0 !== undefined ? p.m0 / 2 ** p.k : p.K0 * 0.8 ** p.n, 1e-9);
  });
  each(10, "g10_expq", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 2) near(ex.answer, (p.q - 1) * 100, 1e-6); else near(ex.answer, p.q, 1e-6);
  });
  each(10, "g10_log", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(p.b ** ex.answer, p.b ** p.k);
    if (l === 2 && ex.prompt.de.startsWith("log")) near(Number(p.b) ** ex.answer * p.b ** p.k, 1);
    if (l === 3 && ex.prompt.de.includes("Basis")) near(ex.answer ** p.k, p.x ** p.k);
  });
  each(10, "g10_loggesetz", (ex, l) => {
    if (l === 3) { const m = /Berechne lg (\S+)/.exec(ex.prompt.de) ?? /Berechne (lg [\d,]+)/.exec(ex.prompt.de); const v = Number(/lg ([\d,]+)/.exec(m![0])![1].replace(",", ".")); near(ex.answer, Math.log10(v), 0.003); }
    if (l === 1) { const m = /log\S+ (\d+) ([+−]) log\S+ (\d+)/.exec(ex.prompt.de)!; const b = (ex.params as { b: number }).b; const lg = (x: number) => Math.round(Math.log(x) / Math.log(b)); near(ex.answer, m[2] === "+" ? lg(Number(m[1])) + lg(Number(m[3])) : lg(Number(m[1])) - lg(Number(m[3]))); near(b ** lg(Number(m[1])), Number(m[1])); }
    if (l === 2 && ex.prompt.de.includes("·")) { const m = /^(\d+) · log\S+ (\d+)/.exec(ex.prompt.de)!; const b = (ex.params as { b: number }).b; near(ex.answer, Number(m[1]) * Math.round(Math.log(Number(m[2])) / Math.log(b))); }
  });
  each(10, "g10_polyval", (ex) => {
    const m = /^f\(x\) = (.*?)\.  f\((.*?)\) = \?/.exec(ex.prompt.de)!;
    near(ex.answer, toFn(m[1])(Number(m[2].replace("−", "-"))), 1e-9);
  });
  each(10, "g10_polynull", (ex) => {
    const f = toFn(/f\(x\) = (.*?)\.  Größte/.exec(ex.prompt.de)![1]);
    near(f(ex.answer), 0, 1e-9);
    for (let x = ex.answer + 0.05; x < ex.answer + 30; x += 0.05) assert.notEqual(Math.sign(f(x)) * Math.sign(f(x + 0.05)), -1, `Nullstelle > ${ex.answer}`);
  }, 120);
  each(10, "g10_koerper", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer, (p.a * p.a * p.h) / 3);
    if (l === 2) near(ex.answer, (Math.PI * p.r * p.r * p.h) / 3 / Math.PI);
    if (l === 3 && p.mode === 0) near(ex.answer, ((4 / 3) * Math.PI * p.r ** 3) / Math.PI);
    if (l === 3 && p.mode === 1) near(ex.answer, 4 * p.r * p.r);
    if (l === 3 && p.mode === 2) { near(Math.hypot(p.r, p.h), p.s); near(ex.answer, p.r * p.s); }
  });
  each(10, "g10_baum", (ex, l) => {
    const p = ex.params as Record<string, number>;
    const nCr = (n: number, k: number) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
    if (l === 1) near(ex.answer, ((p.r / p.n) ** 2) * 100, 1e-9);
    if (l === 2) near(ex.answer, (nCr(p.r, 2) / nCr(p.n, 2)) * 100, 1e-9);
    if (l === 3) near(ex.answer, ((p.r * (p.n - p.r)) / nCr(p.n, 2)) * 100, 1e-9);
  });
  each(10, "g10_mind1", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 3) { near((1 - (1 - p.p) ** ex.answer) * 100 >= p.target ? 1 : 0, 1); assert.ok((1 - (1 - p.p) ** (ex.answer - 1)) * 100 < p.target || ex.answer === 1); }
    else near(ex.answer, (1 - (1 - p.p) ** p.n) * 100, 1e-9);
  });
  each(10, "g10_polyverh", (ex) => {
    const f = toFn(/f\(x\) = (.*?)\.  /.exec(ex.prompt.de)![1]);
    const lim = (x: number) => (Math.abs(f(x)) < 1e3 ? "0" : f(x) > 0 ? "+∞" : "−∞");
    if (ex.prompt.de.includes("x → +∞")) assert.equal(ex.options![ex.answer], lim(1e3));
    else if (ex.prompt.de.includes("x → −∞")) assert.equal(ex.options![ex.answer], lim(-1e3));
    else assert.equal(ex.options![ex.answer], `x → −∞: ${lim(-1e3)},  x → +∞: ${lim(1e3)}`);
  }, 120);
});

// ---- classe 11
test("11ª: derivate, tangente, estremi, flessi, monotonia", () => {
  each(11, "g11_abl", (ex) => {
    const m = /^f\(x\) = (.*?)\.  f'\((.*?)\) = \?/.exec(ex.prompt.de)!;
    near(ex.answer, D(toFn(m[1]), Number(m[2].replace("−", "-"))), 1e-4);
  });
  each(11, "g11_tangente", (ex, l) => {
    const p = ex.params as Record<string, number>;
    const f = toFn(/f\(x\) = (.*?)\./.exec(ex.prompt.de)![1]);
    const m = D(f, p.x0);
    if (l === 1) near(ex.answer, m, 1e-4);
    if (l === 2) near(ex.answer, f(p.x0) - m * p.x0, 1e-4);
    if (l === 3) { near(ex.answer, p.x0); near(D(f, ex.answer), m, 1e-4); }
  });
  each(11, "g11_extrem", (ex, l) => {
    const f = toFn(/f\(x\) = (.*?)\. (?:An|Welchen)/.exec(ex.prompt.de)![1]);
    const high = ex.prompt.de.includes("Hochpunkt");
    const xe = l === 3 ? (() => { // trova l'estremo con questo tipo vicino alla risposta
      for (let x = -12; x <= 12; x += 0.001) { if (Math.abs(f(x) - ex.answer) < 1e-6 && Math.abs(D(f, x)) < 1e-3 && (D2(f, x) < 0) === high) return x; }
      return NaN;
    })() : ex.answer;
    assert.ok(Number.isFinite(xe), "estremo non trovato");
    assert.ok(Math.abs(D(f, xe)) < 1e-4); assert.equal(D2(f, xe) < 0, high);
    if (l === 3) near(f(xe), ex.answer, 1e-4);
  }, 60);
  each(11, "g11_wende", (ex, l) => {
    const f = toFn(/f\(x\) = (.*?)(?:\.  f''|\. )/.exec(ex.prompt.de)![1]);
    if (l === 1) near(ex.answer, D2(f, Number(/f''\((.*?)\)/.exec(ex.prompt.de)![1].replace("−", "-"))), 1e-3);
    if (l === 2) { near(D2(f, ex.answer), 0, 1e-3); assert.ok(D2(f, ex.answer - 0.5) * D2(f, ex.answer + 0.5) < 0); }
    if (l === 3) { let xw = NaN; for (let x = -12; x <= 12; x += 0.01) if (Math.abs(D2(f, x)) < 0.05) { xw = x; break; } near(f(Math.round(xw)), ex.answer, 1e-6); }
  }, 80);
  each(11, "g11_monoton", (ex, l) => {
    const p = ex.params as { co: number[]; x0: number };
    const f = toFn(/f\(x\) = (.*?)\. /.exec(ex.prompt.de)![1]); const d1 = D(f, p.x0), d2 = D2(f, p.x0);
    assert.ok(Math.abs(d1) > 1e-3 && Math.abs(d2) > 1e-3);
    const o = ex.options![ex.answer];
    if (l === 1) assert.equal(o, d1 > 0 ? "steigend" : "fallend");
    if (l === 2) assert.equal(o, d2 > 0 ? "linksgekrümmt" : "rechtsgekrümmt");
    if (l === 3) assert.equal(o, `${d1 > 0 ? "steigend" : "fallend"} und ${d2 > 0 ? "linksgekrümmt" : "rechtsgekrümmt"}`);
  });
  each(11, "g11_grenz", (ex, l) => {
    const m = /\(x→∞\) \((.*?)\) \/ \((.*?)\) = \?/.exec(ex.prompt.de)!;
    const r = (x: number) => toFn(m[1])(x) / toFn(m[2])(x);
    if (l < 3) near(ex.answer, r(1e7), 1e-5);
    else {
      const big = r(1e7); const o = ex.options![ex.answer];
      if (Math.abs(big) > 1e4) assert.equal(o, big > 0 ? "+∞" : "−∞"); else if (Math.abs(big) < 1e-4) assert.equal(o, "0"); else near(Number(o.replace("−", "-").replace(",", ".")), big, 1e-3);
    }
  }, 120);
  each(11, "g11_asympt", (ex, l) => {
    const m = /^f\(x\) = \((.*?)\) \/ \((.*?)\)\. /.exec(ex.prompt.de)!;
    const num_ = toFn(m[1]), den = toFn(m[2]);
    const vertical = l === 1 || (l === 3 && ex.prompt.de.includes("Senkrechte"));
    if (vertical) near(den(ex.answer), 0, 1e-9); else near(num_(1e8) / den(1e8), ex.answer, 1e-6);
  });
  each(11, "g11_symm", (ex) => {
    const f = toFn(/f\(x\) = (.*?)\. Der/.exec(ex.prompt.de)![1]);
    const even = [1, 2, 3].every((x) => Math.abs(f(x) - f(-x)) < 1e-9), odd = [1, 2, 3].every((x) => Math.abs(f(x) + f(-x)) < 1e-9);
    assert.equal(ex.options![ex.answer], even ? "achsensymmetrisch zur y-Achse" : odd ? "punktsymmetrisch zum Ursprung" : "weder noch");
  });
  each(11, "g11_trafo", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer, ex.prompt.de.includes("x-Koordinate") ? p.p + p.a : p.q + p.b);
    if (l === 2) near(ex.answer, p.c * p.q + p.b);
    if (l === 3) near(ex.answer, p.c * ((p.x0 - p.a) ** 2 - (p.x0 - p.a)) + p.b);
  });
  each(11, "g11_bedingt", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l < 3) near(ex.answer, (p.nAB / (p.ab ? p.nB : p.nA)) * 100, 1e-9);
    else { const both = p.pA * p.pBA / 100, oth = (100 - p.pA) * p.pBn / 100; near(ex.answer, (both / (both + oth)) * 100, 1e-9); }
    if (l < 3) assert.ok(p.nAB <= Math.min(p.nA, p.nB) && p.nAB >= p.nA + p.nB - p.N);
  });
  each(11, "g11_unabh", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l < 3) assert.equal(ex.answer === 0, Math.abs(p.pA * p.pB - p.pAB) < 1e-9);
    else near(ex.answer, (p.pA + p.pB - p.pA * p.pB) * 100, 1e-9);
  });
  each(11, "g11_newton", (ex) => {
    const p = ex.params as Record<string, number>;
    let x = p.x0; for (let i = 0; i < p.steps; i++) x = x - (x * x - p.c) / (2 * x);
    near(ex.answer, x, 1e-9);
  });
});

// ---- classe 12
test("12ª: primitive, integrali, aree, medie, volumi, parametri", () => {
  each(12, "g12_stamm", (ex, l) => {
    const m = /^f\(x\) = (.*?)\. F ist die Stammfunktion mit F\((.*?)\) = (.*?)\. F\((.*?)\) = \?/.exec(ex.prompt.de)!;
    const f = toFn(m[1]); const n = (s: string) => Number(s.replace("−", "-").replace(",", "."));
    near(ex.answer, n(m[3]) + integrate(f, n(m[2]), n(m[4]), 400), 1e-6);
    void l;
  });
  each(12, "g12_integral", (ex) => {
    const m = /^∫ von (.*?) bis (.*?) \((.*)\) dx = \?/.exec(ex.prompt.de)!;
    const n = (s: string) => Number(s.replace("−", "-"));
    near(ex.answer, integrate(toFn(m[3]), n(m[1]), n(m[2]), 400), 1e-6);
  });
  each(12, "g12_flaeche", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer, integrate((x) => p.c * x, 0, p.b, 100));
    if (l === 2) { const f = toFn(/f\(x\) = (.*?)\. Die/.exec(ex.prompt.de)![1]); near(ex.answer, integrate((x) => Math.abs(f(x)), p.p, p.p + p.d, 4000), 1e-4); near(f(p.p), 0, 1e-9); }
    if (l === 3) near(ex.answer, integrate((x) => p.k * x - x * x, 0, p.k, 2000), 1e-4);
  });
  each(12, "g12_mittel", (ex, l) => {
    if (l === 1) { const m = /von f\(x\) = (.*?) auf \[0; (\d+)\]/.exec(ex.prompt.de)!; near(ex.answer, integrate(toFn(m[1].replace(",", ".")), 0, Number(m[2]), 400) / Number(m[2])); }
    if (l === 2) { const m = /von f\(x\) = (.*?) auf \[0; (\d+)\]/.exec(ex.prompt.de)!; near(ex.answer, integrate(toFn(m[1]), 0, Number(m[2]), 400) / Number(m[2])); }
    if (l === 3) { const m = /von f\(x\) = (.*?) auf \[(\d+); (\d+)\]/.exec(ex.prompt.de)!; const a = Number(m[2]), b = Number(m[3]); near(ex.answer, integrate(toFn(m[1]), a, b, 400) / (b - a), 1e-3); }
  });
  each(12, "g12_hauptsatz", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) { const m = /∫ von (\d+) bis x \((.*?)\) dt\.  F'\((\d+)\)/.exec(ex.prompt.de)!; const g = toFn(m[2], "t"); const F = (x: number) => integrate(g, Number(m[1]), x, 400); near(ex.answer, D(F, Number(m[3])), 1e-4); }
    if (l === 2) { const m = /∫ von 0 bis x \((.*?)\) dt\.  F\((\d+)\)/.exec(ex.prompt.de)!; near(ex.answer, integrate(toFn(m[1], "t"), 0, Number(m[2]), 400), 1e-6); }
    if (l === 3) { const m = /∫ von 0 bis x² \((.*?)\) dt\.  G'\((\d+)\)/.exec(ex.prompt.de)!; const g = toFn(m[1], "t"); const G = (x: number) => integrate(g, 0, x * x, 400); near(ex.answer, D(G, Number(m[2])), 1e-4); }
    void p;
  });
  each(12, "g12_rotation", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer, integrate(() => p.c * p.c, 0, p.b, 10));
    if (l === 2) near(ex.answer, integrate((x) => (p.k * x) ** 2, 0, p.b, 400), 1e-6);
    if (l === 3 && ex.prompt.de.includes("√x")) near(ex.answer, integrate((x) => x, 0, p.b, 400), 1e-6);
    if (l === 3 && ex.prompt.de.includes("x²")) near(ex.answer, integrate((x) => x ** 4, 0, p.b, 400), 1e-6);
  });
  each(12, "g12_bestand", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer, p.B0 + p.r * p.t);
    if (l === 2) near(ex.answer, integrate((t) => p.a * t, 0, p.T, 100));
    if (l === 3 && ex.prompt.de.includes("größten")) { near(p.a - p.b * ex.answer, 0); }
    if (l === 3 && !ex.prompt.de.includes("größten")) near(ex.answer, integrate((t) => p.a - p.b * t, 0, p.T, 100), 1e-9);
  });
  each(12, "g12_parameter", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(integrate((x) => ex.answer * x, 0, p.b, 100), (p.k * p.b * p.b) / 2);
    if (l === 2) near(integrate((x) => ex.answer * x * x + p.c, 0, 3, 100), 9 * p.k + 3 * p.c, 1e-9);
    if (l === 3) near(integrate((x) => 2 * x + 1, 0, ex.answer, 100), p.m * (p.m + 1));
  });
  each(12, "g12_normal", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer, (p.mu + p.k * p.s - p.mu) / p.s);
    if (l === 3 && "n" in p) { assert.ok(Number.isInteger(Math.round(Math.sqrt(p.n * p.p * (1 - p.p)) * 1e9) / 1e9)); }
  });
  each(12, "g12_test", (ex, l) => {
    if (l === 1) return;
    const p = ex.params as Record<string, number>;
    // somma indipendente dei termini binomiali con logaritmi
    const lnf = (n: number) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
    const tail = (k: number) => { let s = 0; for (let i = k; i <= p.n; i++) s += Math.exp(lnf(p.n) - lnf(i) - lnf(p.n - i) + i * Math.log(p.p0) + (p.n - i) * Math.log(1 - p.p0)); return s; };
    assert.ok(tail(ex.answer) <= p.alpha + 1e-12, "k nella regione di rifiuto"); assert.ok(tail(ex.answer - 1) > p.alpha, "k − 1 no");
    near(binomTail(p.n, p.p0, ex.answer), tail(ex.answer), 1e-9);
  }, 80);
});

// ---- classe 13
function parsePlane(text: string): { n: V3; d: number } {
  const m = /E: (.*?) = (−?\d+|d)[. ]/.exec(text.replace(/\.$/, ". "))!;
  const n: V3 = [0, 0, 0];
  for (const t of m[1].replace(/−/g, "-").matchAll(/([+-]?)\s*(\d*)x([₁₂₃])/g)) n["₁₂₃".indexOf(t[3])] = (t[1] === "-" ? -1 : 1) * (t[2] === "" ? 1 : Number(t[2]));
  return { n, d: m[2] === "d" ? NaN : Number(m[2].replace("−", "-")) };
}
const vecOf = (s: string): V3 => s.split("|").map((x) => Number(x.trim().replace("−", "-"))) as V3;
const firstVec = (s: string) => vecOf(/\(([^()]*\|[^()]*)\)/.exec(s)![1]);
const allVecs = (s: string) => [...s.matchAll(/\(([^()]*\|[^()]*)\)/g)].map((m) => vecOf(m[1]));
test("13ª: vettori, rette, piani, sfere", () => {
  each(13, "g13_betrag", (ex, l) => {
    const p = ex.params as Record<string, unknown>;
    if (l === 1) { const v = firstVec(ex.prompt.de); near(ex.answer, Math.sqrt(dot(v, v))); assert.ok(Number.isInteger(ex.answer)); }
    if (l === 2) { const [A, B] = allVecs(ex.prompt.de); const d = sub(B, A); near(ex.answer, Math.sqrt(dot(d, d))); assert.ok(Number.isInteger(ex.answer)); }
    if (l === 3) { const { a, b, k } = p as Record<string, number>; assert.equal(k * k + a * a + b * b, (Math.sqrt(k * k + a * a + b * b)) ** 2); assert.ok(Number.isInteger(Math.sqrt(k * k + a * a + b * b))); near(ex.answer, k); }
  });
  each(13, "g13_skalar", (ex, l) => {
    if (l === 1) { const [a, b] = allVecs(ex.prompt.de); near(ex.answer, dot(a, b)); }
    if (l === 2) { const [, b] = allVecs(ex.prompt.de); const m = /\((-?\d+) \| (-?\d+) \| k\)/.exec(ex.prompt.de.replace(/−/g, "-"))!; near(Number(m[1]) * b[0] + Number(m[2]) * b[1] + ex.answer * b[2], 0); }
    if (l === 3) { const [a, b] = allVecs(ex.prompt.de); near((Math.acos(dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b))) * 180) / Math.PI, ex.answer, 1e-6); }
  });
  each(13, "g13_gerade", (ex, l) => {
    if (ex.options) {
      const [A, v, B, w] = [...ex.prompt.de.matchAll(/\(([^()]*\|[^()]*)\)/g)].map((m) => vecOf(m[1]));
      // classificazione indipendente: residuo minimo di A + s·v = B + t·w (normal equations)
      const c = cross(v, w); let kind: string;
      if (Math.abs(dot(c, c)) < 1e-12) { const d = cross(sub(B, A), v); kind = dot(d, d) < 1e-12 ? "identisch" : "parallel"; }
      else kind = Math.abs(dot(sub(B, A), c)) / Math.sqrt(dot(c, c)) < 1e-9 ? "schneidend" : "windschief";
      assert.equal(lagePos(A, v, B, w), kind);
      assert.equal(ex.options[ex.answer], { identisch: "identisch", parallel: "parallel (nicht identisch)", schneidend: "sie schneiden sich", windschief: "windschief" }[kind]);
      return;
    }
    const [A, v] = allVecs(ex.prompt.de);
    if (l === 1) { const [, , P] = allVecs(ex.prompt.de).concat([]); void P; const Pp = allVecs(ex.prompt.de)[2]; for (let i = 0; i < 3; i++) near(A[i] + ex.answer * v[i], Pp[i]); }
    if (l === 2) { const t = -A[2] / v[2]; near(ex.answer, A[0] + t * v[0]); }
  });
  each(13, "g13_ebene", (ex, l) => {
    const vs = allVecs(ex.prompt.de);
    if (l === 1) { const { n } = parsePlane(ex.prompt.de); near(ex.answer, dot(n, vs[0])); }
    if (l === 2) { const [u, w] = vs; const n = cross(u, w); near(dot(n, u), 0); near(dot(n, w), 0); const comp = Number(/die (\d)\. Komponente/.exec(ex.prompt.de)![1]) - 1; near(ex.answer, n[comp]); }
    if (l === 3) { const { n, d } = parsePlane(ex.prompt.de); near(ex.answer, Math.abs(dot(n, vs[0]) - d) / Math.sqrt(dot(n, n))); assert.ok(Number.isInteger(ex.answer)); }
  });
  each(13, "g13_schnitt", (ex, l) => {
    const [A, v] = allVecs(ex.prompt.de);
    const { n, d } = parsePlane(ex.prompt.de);
    if (l === 1) near(dot(n, [A[0] + ex.answer * v[0], A[1] + ex.answer * v[1], A[2] + ex.answer * v[2]]), d);
    if (l === 2) { const t = (d - dot(n, A)) / dot(n, v); near(ex.answer, A[0] + t * v[0]); }
    if (l === 3) { const nv = dot(n, v); const k = nv !== 0 ? 0 : dot(n, A) === d ? 2 : 1; assert.equal(ex.optionsL![ex.answer].de, ["genau ein Schnittpunkt", "parallel, ohne gemeinsamen Punkt", "g liegt in E"][k]); }
  });
  each(13, "g13_kugel", (ex, l) => {
    if (l === 1) { near(ex.answer ** 2, Number(/= (\d+)\./.exec(ex.prompt.de)![1])); }
    if (l === 2) { const [M, P] = allVecs(ex.prompt.de); const d = sub(P, M); near(ex.answer, Math.sqrt(dot(d, d))); assert.ok(Number.isInteger(ex.answer)); }
    if (l === 3) { const [M] = allVecs(ex.prompt.de); const { n, d } = parsePlane(ex.prompt.de); near(ex.answer, Math.abs(dot(n, M) - d) / Math.sqrt(dot(n, n))); }
  });
  each(13, "g13_uneigentl", (ex, l) => {
    if (l < 3) {
      const m = /∫ von (\d+) bis ∞ \((\d+) \/ x(.*?)\) dx/.exec(ex.prompt.de)!; const a = Number(m[1]), c = Number(m[2]); const n = m[3] === "²" ? 2 : m[3] === "³" ? 3 : 4;
      near(ex.answer, integrate((x) => c / x ** n, a, 2000, 400000) + c / ((n - 1) * 2000 ** (n - 1)), 1e-3);
    } else { const p = Number(/x\^([\d,]+)/.exec(ex.prompt.de)?.[1].replace(",", ".") ?? 1); assert.equal(ex.options![ex.answer], p > 1 ? "konvergiert" : "divergiert"); }
  }, 60);
  each(13, "g13_dichte", (ex, l) => {
    const p = ex.params as Record<string, number>;
    if (l === 1) near(ex.answer, ((p.e - p.c) / (p.b - p.a)) * 100, 1e-9);
    if (l === 2 && "a" in p) near(ex.answer, integrate((x) => x / (p.b - p.a), p.a, p.b, 200), 1e-6);
    if (l === 2 && !("a" in p)) near(ex.answer, integrate((x) => x * ((2 * x) / (p.b * p.b)), 0, p.b, 200), 1e-6);
    if (l === 3 && ex.prompt.de.includes("k·x ")) near(integrate((x) => ex.answer * x, 0, p.b, 200), 1, 1e-5);
    if (l === 3 && ex.prompt.de.includes("k·x²")) near(integrate((x) => ex.answer * x * x, 0, p.b, 200), 1, 1e-4);
  });
});

// ---- integrazione con il server
test("registro: la classe del bambino decide i contenuti, anche per 9–13", async () => {
  assert.ok(isUpperGrade(9) && isUpperGrade(13) && !isUpperGrade(8) && !isUpperGrade(14));
  assert.equal(Object.keys(UPPER_DEFS_BY_GRADE).length, 5);
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kids = new Map<number, { childId: string; familyId: string }>();
  for (const g of [9, 10, 11, 12, 13]) {
    const c = await addChild(db, "p", { nickname: `K${g}`, avatar: "fox", grade: g, pin: "1234" });
    kids.set(g, { childId: c.id, familyId: fam.id });
  }
  for (const g of [9, 10, 11, 12, 13]) {
    const types = new Set(upperDefsForGrade(g).map((d) => d.type));
    for (let i = 0; i < 20; i++) {
      const { ex, seed, level } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, g);
      assert.ok(types.has(ex.type), `classe ${g}: ${ex.type}`);
      const r = await submitAttempt(db, kids.get(g)!, { exerciseType: ex.type, level, seed, answer: ex.answer, durationMs: 9000 });
      assert.equal(r.correct, true, `${ex.type} seed ${seed}`);
    }
  }
  // un tipo di un'altra classe viene rifiutato
  const other = pickExercise(1, Math.random, 10);
  await assert.rejects(submitAttempt(db, kids.get(9)!, { exerciseType: other.ex.type, level: 1, seed: other.seed, answer: other.ex.answer, durationMs: 9000 }));
});
