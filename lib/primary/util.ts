// Strumenti comuni per gli esercizi di matematica della Grundschule (classi 1–4).
// Ogni esercizio è generato da (tipo, livello, seed) e la risposta è CALCOLATA dal programma,
// quindi è sempre corretta. Tutte le domande hanno risposte a tocco e un testo `say` da leggere ad alta voce.
import type { ExerciseDef, ExerciseLevel, GenExercise, Pic } from "../math5/exercise-types.ts";
import type { L } from "../math5/i18n.ts";
import { shuffleArr, type Rng } from "../math5/math.ts";
import { t } from "../math5/types.ts";

export type Lv = 1 | 2 | 3;
export const ri = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
export const pickOne = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
export const same = (s: string): L => t(s, s, s);
/** Quante risposte mostrare: 3 al livello 1, 4 dopo. */
export const nOpts = (level: Lv) => (level === 1 ? 3 : 4);

/** Numero intero con punto per le migliaia: 12.345 (vale in tedesco e italiano). */
export const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
/** Centesimi → «3,50 €». */
export const euro = (cents: number) => `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, "0")} €`;
/** Decimale con la virgola: 2,5 */
export const dec = (n: number) => String(n).replace(".", ",");

export function retry<T>(fn: () => T, ok: (v: T) => boolean, fallback: T, tries = 300): T {
  for (let i = 0; i < tries; i++) { const v = fn(); if (ok(v)) return v; }
  return fallback;
}

/** Risposte numeriche vicine alla giusta (errori tipici), tutte distinte. */
export function choices(correct: number, rng: Rng, count: number, o: { min?: number; max?: number; deltas?: number[]; show?: (n: number) => string } = {}) {
  const min = o.min ?? 0, max = o.max ?? Infinity, show = o.show ?? fmt;
  const set = new Set<number>([correct]);
  for (const d of shuffleArr(o.deltas ?? [-1, 1, -2, 2, -10, 10, 3, -3], rng)) {
    if (set.size >= count) break;
    const v = correct + d;
    if (d !== 0 && v >= min && v <= max) set.add(v);
  }
  for (let k = 1; set.size < count && k < 2000; k++) {
    for (const v of [correct + k, correct - k]) if (set.size < count && v >= min && v <= max) set.add(v);
  }
  const list = shuffleArr([...set], rng);
  return { options: list.map(show), answer: list.indexOf(correct) };
}

/** Risposte testuali: la giusta più alcune sbagliate (distinte), in ordine casuale. */
export function choiceStrings(correct: string, wrongs: string[], rng: Rng, count: number) {
  const w = [...new Set(wrongs)].filter((x) => x !== correct);
  const list = shuffleArr([correct, ...shuffleArr(w, rng).slice(0, count - 1)], rng);
  return { options: list, answer: list.indexOf(correct) };
}

/** Come choiceStrings ma le risposte sono già localizzate (sicuro / possibile…). */
export interface Spec {
  prompt: L; say?: L; pic?: Pic;
  options?: string[]; optionsL?: L[]; answer: number;
  hint: L; solution: L; params?: Record<string, number | string | undefined>;
}

export function def(type: string, block: string, name: L, gen: (level: Lv, rng: Rng) => Spec): ExerciseDef<ExerciseLevel> {
  return {
    type, block, maxLevel: 3, name,
    generate(level, rng): GenExercise {
      const l = Math.min(Math.max(level, 1), 3) as Lv;
      const s = gen(l, rng);
      return {
        type, block, level: l, params: Object.fromEntries(Object.entries(s.params ?? {}).filter(([, v]) => v !== undefined)) as Record<string, number | string>, prompt: s.prompt, say: s.say, pic: s.pic,
        options: s.options, optionsL: s.optionsL, answer: s.answer,
        traps: [], defaultTag: "generic", hint: s.hint, solution: [s.solution],
      };
    },
  };
}

// ---- Calcoli con simbolo ----
export type Op = "+" | "−" | "×" | ":";
const OPWORD: Record<Op, L> = {
  "+": t("plus", "più", "plus"), "−": t("minus", "meno", "minus"),
  "×": t("mal", "per", "times"), ":": t("geteilt durch", "diviso", "divided by"),
};
export const sayCalc = (a: number, op: Op, b: number): L => {
  const w = OPWORD[op];
  return t(`Wie viel ist ${a} ${w.de} ${b}?`, `Quanto fa ${a} ${w.it} ${b}?`, `What is ${a} ${w.en} ${b}?`);
};

/**
 * Esercizio «a op b = ?». Classi 1–2: immagine grande con il calcolo e testo breve;
 * classi 3–4: il calcolo è nella domanda. `rest` = resto per le divisioni.
 */
export function calcSpec(grade: number, a: number, op: Op, b: number, result: number, pick: { options: string[]; answer: number }, hint: L, solutionExtra = ""): Spec {
  const eq = `${fmt(a)} ${op} ${fmt(b)} = ?`;
  return {
    prompt: grade <= 2 ? t("Rechne!", "Calcola!", "Calculate!") : same(eq),
    say: sayCalc(a, op, b),
    pic: grade <= 2 ? { kind: "big", text: eq } : undefined,
    options: pick.options, answer: pick.answer, hint,
    solution: same(`${fmt(a)} ${op} ${fmt(b)} = ${fmt(result)}${solutionExtra}`),
    params: { a, b },
  };
}

// ---- Confronti ( < = > ) ----
export function compareSpec(rng: Rng, level: Lv, big: number, exprMax: number): Spec {
  let left = "", say: L, a: number, b: number;
  if (level === 3) {
    const x = ri(rng, 2, Math.floor(exprMax / 2)), y = ri(rng, 2, Math.floor(exprMax / 2));
    a = x + y; b = a + pickOne(rng, [-ri(rng, 1, 5), 0, ri(rng, 1, 5)]);
    if (b < 0) b = a;
    left = `${fmt(x)} + ${fmt(y)}`;
    say = t(`Ist ${x} plus ${y} kleiner, größer oder gleich ${b}?`, `${x} più ${y} è minore, maggiore o uguale a ${b}?`, `Is ${x} plus ${y} less than, greater than or equal to ${b}?`);
  } else {
    a = ri(rng, 1, big);
    if (level === 2 && rng() < 0.2) b = a;
    else { b = level === 2 ? Math.max(0, a + pickOne(rng, [-1, 1]) * ri(rng, 1, Math.max(2, Math.floor(big / 10)))) : ri(rng, 0, big); }
    left = fmt(a);
    say = t(`Ist ${a} kleiner, größer oder gleich ${b}?`, `${a} è minore, maggiore o uguale a ${b}?`, `Is ${a} less than, greater than or equal to ${b}?`);
  }
  const answer = a < b ? 0 : a === b ? 1 : 2;
  const sym = ["<", "=", ">"][answer];
  return {
    prompt: t("Welches Zeichen?", "Quale segno?", "Which sign?"), say,
    pic: { kind: "big", text: `${left} ❓ ${fmt(b)}` },
    options: ["<", "=", ">"], answer,
    hint: t("Die größere Zahl ist hinten, wenn man zählt.", "Il numero più grande viene dopo, contando.", "The bigger number comes later when counting."),
    solution: same(`${left} ${sym} ${fmt(b)}`), params: { a, b },
  };
}

// ---- Parole e problemi ----
const NAMES = ["Mia", "Ben", "Lena", "Leon", "Emma", "Tom", "Nora", "Finn"];
const THINGS: { e: string; de: string; it: string; en: string }[] = [
  { e: "🍎", de: "Äpfel", it: "mele", en: "apples" },
  { e: "🍪", de: "Kekse", it: "biscotti", en: "cookies" },
  { e: "🔮", de: "Murmeln", it: "biglie", en: "marbles" },
  { e: "⭐", de: "Sticker", it: "figurine", en: "stickers" },
  { e: "⚽", de: "Bälle", it: "palloni", en: "balls" },
];
export const nameOf = (rng: Rng) => pickOne(rng, NAMES);
export const thingOf = (rng: Rng) => pickOne(rng, THINGS);

function story(prompt: L, answer: number, rng: Rng, level: Lv, o: { min?: number; max?: number; deltas?: number[] }, hint: L, solution: string, params: Record<string, number | string>): Spec {
  const c = choices(answer, rng, nOpts(level), { min: o.min ?? 0, max: o.max, deltas: o.deltas });
  return { prompt, say: prompt, ...c, hint, solution: same(solution), params };
}
export const storyAdd = (rng: Rng, level: Lv, a: number, b: number, max: number): Spec => {
  const n = nameOf(rng), it = thingOf(rng);
  return story(t(`${it.e} ${n} hat ${a} ${it.de}. ${n} bekommt ${b} dazu. Wie viele sind es jetzt?`, `${it.e} ${n} ha ${a} ${it.it}. Ne riceve altre ${b}. Quante ne ha adesso?`, `${it.e} ${n} has ${a} ${it.en}. ${n} gets ${b} more. How many now?`),
    a + b, rng, level, { max, deltas: [-1, 1, -2, 2, -10, 10] }, t("Etwas kommt dazu: plus.", "Se se ne aggiungono: più.", "Something is added: plus."), `${a} + ${b} = ${a + b}`, { a, b });
};
export const storySub = (rng: Rng, level: Lv, a: number, b: number, max: number): Spec => {
  const n = nameOf(rng), it = thingOf(rng);
  return story(t(`${it.e} ${n} hat ${a} ${it.de}. ${b} sind weg. Wie viele bleiben?`, `${it.e} ${n} ha ${a} ${it.it}. Ne perde ${b}. Quante ne restano?`, `${it.e} ${n} has ${a} ${it.en}. ${b} are gone. How many are left?`),
    a - b, rng, level, { max, deltas: [-1, 1, -2, 2, -10, 10] }, t("Etwas geht weg: minus.", "Se se ne tolgono: meno.", "Something goes away: minus."), `${a} − ${b} = ${a - b}`, { a, b });
};
export const storyMul = (rng: Rng, level: Lv, n: number, k: number): Spec => {
  const it = thingOf(rng);
  return story(t(`${it.e} ${n} Teller mit je ${k} ${it.de}. Wie viele sind es zusammen?`, `${it.e} ${n} piatti con ${k} ${it.it} ciascuno. Quanti in tutto?`, `${it.e} ${n} plates with ${k} ${it.en} each. How many in total?`),
    n * k, rng, level, { deltas: [k, -k, n, -n, 10, -10, 1, -1] }, t("Gleich viele auf jedem Teller: mal.", "Stesso numero su ogni piatto: per.", "The same on each plate: times."), `${n} × ${k} = ${n * k}`, { n, k });
};
export const storyDiv = (rng: Rng, level: Lv, n: number, k: number): Spec => {
  const it = thingOf(rng);
  return story(t(`${it.e} ${n * k} ${it.de} für ${n} Kinder. Alle bekommen gleich viele. Wie viele?`, `${it.e} ${n * k} ${it.it} per ${n} bambini. Ognuno ne riceve lo stesso numero. Quanti?`, `${it.e} ${n * k} ${it.en} for ${n} kids. Everyone gets the same. How many?`),
    k, rng, level, { deltas: [1, -1, 2, -2, 10, -10] }, t("Gerecht verteilen: geteilt.", "Dividere in parti uguali: diviso.", "Share equally: divided."), `${n * k} : ${n} = ${k}`, { n, k });
};
/** Due passi: a + b − c. */
export const storyTwo = (rng: Rng, level: Lv, a: number, b: number, c: number, max: number): Spec => {
  const n = nameOf(rng), it = thingOf(rng);
  return story(t(`${it.e} ${n} hat ${a} ${it.de}, bekommt ${b} dazu und gibt ${c} ab. Wie viele hat ${n} dann?`, `${it.e} ${n} ha ${a} ${it.it}, ne riceve ${b} e ne dà ${c}. Quante ne ha alla fine?`, `${it.e} ${n} has ${a} ${it.en}, gets ${b} more and gives away ${c}. How many are left?`),
    a + b - c, rng, level, { max, deltas: [-10, 10, -1, 1, b, -b, c, -c] }, t("Rechne in zwei Schritten.", "Calcola in due passi.", "Calculate in two steps."), `${a} + ${b} − ${c} = ${a + b - c}`, { a, b, c });
};
/** Due passi: n × k + r. */
export const storyMulAdd = (rng: Rng, level: Lv, n: number, k: number, r: number): Spec => {
  const it = thingOf(rng);
  return story(t(`${it.e} ${n} Kisten mit je ${k} ${it.de}. Dazu ${r} einzelne. Wie viele insgesamt?`, `${it.e} ${n} scatole con ${k} ${it.it} ciascuna, più ${r} sfuse. Quanti in tutto?`, `${it.e} ${n} boxes with ${k} ${it.en} each, plus ${r} single ones. How many in total?`),
    n * k + r, rng, level, { deltas: [r, -r, k, -k, 10, -10, 100, -100] }, t("Erst mal, dann plus.", "Prima per, poi più.", "First times, then plus."), `${n} × ${k} + ${r} = ${n * k + r}`, { n, k, r });
};
export const storyPrice = (rng: Rng, level: Lv, cents: number, n: number): Spec => {
  const p = rng() < 0.5 ? { de: "Heft", it: "quaderno", en: "notebook", pl: { de: "Hefte", it: "quaderni", en: "notebooks" } } : { de: "Stift", it: "pennarello", en: "pen", pl: { de: "Stifte", it: "pennarelli", en: "pens" } };
  const c = choices(cents * n, rng, nOpts(level), { min: 5, deltas: [cents, -cents, 10, -10, 100, -100, 50, -50], show: euro });
  const prompt = t(`Ein ${p.de} kostet ${euro(cents)}. Du kaufst ${n} ${p.pl.de}. Was zahlst du?`, `Un ${p.it} costa ${euro(cents)}. Ne compri ${n}. Quanto paghi?`, `One ${p.en} costs ${euro(cents)}. You buy ${n}. What do you pay?`);
  return { prompt, say: prompt, ...c, hint: t("Preis mal Anzahl.", "Prezzo per quantità.", "Price times amount."), solution: same(`${n} × ${euro(cents)} = ${euro(cents * n)}`), params: { cents, n } };
};

// ---- Frazioni di una quantità ----
export interface Frac { sym: string; num: number; den: number; de: string; it: string; en: string }
export const FRACS: Frac[] = [
  { sym: "½", num: 1, den: 2, de: "die Hälfte", it: "la metà", en: "half" },
  { sym: "¼", num: 1, den: 4, de: "ein Viertel", it: "un quarto", en: "a quarter" },
  { sym: "¾", num: 3, den: 4, de: "drei Viertel", it: "tre quarti", en: "three quarters" },
  { sym: "⅓", num: 1, den: 3, de: "ein Drittel", it: "un terzo", en: "a third" },
  { sym: "⅔", num: 2, den: 3, de: "zwei Drittel", it: "due terzi", en: "two thirds" },
  { sym: "⅕", num: 1, den: 5, de: "ein Fünftel", it: "un quinto", en: "a fifth" },
  { sym: "⅒", num: 1, den: 10, de: "ein Zehntel", it: "un decimo", en: "a tenth" },
];
export function fractionSpec(rng: Rng, level: Lv, f: Frac, whole: number): Spec {
  const part = (whole / f.den) * f.num;
  const c = choices(part, rng, nOpts(level), { min: 0, deltas: [whole / f.den, -whole / f.den, 1, -1, 2, -2, whole - part].filter((d) => Number.isInteger(d) && d !== 0) });
  return {
    prompt: t(`${f.sym} von ${fmt(whole)} = ?`, `${f.sym} di ${fmt(whole)} = ?`, `${f.sym} of ${fmt(whole)} = ?`),
    say: t(`Wie viel ist ${f.de} von ${whole}?`, `Quanto è ${f.it} di ${whole}?`, `What is ${f.en} of ${whole}?`), ...c,
    hint: t(`Teile durch ${f.den}${f.num > 1 ? ` und nimm mal ${f.num}` : ""}.`, `Dividi per ${f.den}${f.num > 1 ? ` e moltiplica per ${f.num}` : ""}.`, `Divide by ${f.den}${f.num > 1 ? ` and times ${f.num}` : ""}.`),
    solution: same(`${f.sym} × ${fmt(whole)} = ${fmt(part)}`), params: { num: f.num, den: f.den, whole },
  };
}
