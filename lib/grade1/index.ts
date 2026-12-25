// Matematica per la classe 1 della Grundschule (LehrplanPLUS Bayern): pochissimo testo,
// immagini grandi, risposte a tocco. Livello 1 = numeri fino a 10, livelli 2 e 3 = fino a 20.
// Mai il passaggio della decina (niente riporto né prestito): non è programma di 1ª. Stesso contratto dei generatori del Gymnasium,
// quindi il server rigenera l'esercizio da (tipo, livello, seed) e lo valuta da solo.
import type { ExerciseDef, ExerciseLevel, GenExercise, Pic } from "../math5/exercise-types.ts";
import { shuffleArr, type Rng } from "../math5/math.ts";
import { t } from "../math5/types.ts";
import type { L } from "../math5/i18n.ts";
import { choices, compareSpec, def } from "../primary/util.ts";

const ri = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
const pickOne = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
const FRUITS = ["🍎", "🍓", "🍌", "⭐", "🐞", "🐟", "🎈", "🍪", "🚗", "🐥"];
const same = (s: string): L => t(s, s, s);

/** Opzioni numeriche vicine alla risposta, tutte distinte e non negative. */
function numberOptions(correct: number, rng: Rng, min: number, max: number, count: number): { options: string[]; answer: number } {
  const set = new Set<number>([correct]);
  const near = shuffleArr([-2, -1, 1, 2, -10, 10, 3, -3], rng);
  for (const d of near) {
    if (set.size >= count) break;
    const v = correct + d;
    if (v >= min && v <= max) set.add(v);
  }
  for (let i = 0; set.size < count && i < 100; i++) set.add(ri(rng, min, max));
  const list = shuffleArr([...set], rng);
  return { options: list.map(String), answer: list.indexOf(correct) };
}

interface Build {
  type: string; level: ExerciseLevel; prompt: L; say?: L; pic?: Pic;
  options: string[]; answer: number; hint: L; solution: L;
  params?: Record<string, number | string>;
}
function build(b: Build): GenExercise {
  return {
    type: b.type, block: "g1", level: b.level, params: b.params ?? {},
    prompt: b.prompt, say: b.say, pic: b.pic, options: b.options, answer: b.answer,
    traps: [], defaultTag: "generic", hint: b.hint, solution: [b.solution],
  };
}

/** Numero massimo del livello: 10 o 20. */
const MAX_BY_LEVEL = { 1: 10, 2: 20, 3: 20 } as const;
const maxOf = (l: ExerciseLevel) => MAX_BY_LEVEL[Math.min(l, 3) as 1 | 2 | 3];

const count: ExerciseDef<ExerciseLevel> = {
  type: "g1_count", block: "g1", maxLevel: 2,
  name: t("Zählen", "Contare", "Counting"),
  generate(level, rng) {
    const n = level === 1 ? ri(rng, 1, 10) : ri(rng, 8, 20);
    const o = numberOptions(n, rng, 0, level === 1 ? 10 : 20, level === 1 ? 3 : 4);
    return build({
      type: "g1_count", level, params: { n },
      prompt: t("Wie viele?", "Quanti?", "How many?"),
      pic: { kind: "count", emoji: pickOne(rng, FRUITS), n }, ...o,
      hint: t("Zähle mit dem Finger.", "Conta con il dito.", "Count with your finger."),
      solution: t(`Es sind ${n}.`, `Sono ${n}.`, `There are ${n}.`),
    });
  },
};

function operands(level: ExerciseLevel, rng: Rng, op: "+" | "-"): [number, number] {
  if (level === 1) {
    if (op === "+") { const a = ri(rng, 1, 9); return [a, ri(rng, 1, 10 - a)]; }
    const a = ri(rng, 2, 10); return [a, ri(rng, 1, a - 1)];
  }
  // fra 10 e 20 senza toccare la decina: si lavora solo sulle unità (o si parte da 10/20)
  if (op === "+") { const a = ri(rng, 10, 18); return [a, ri(rng, 1, 19 - a > 0 ? (a === 10 ? 9 : 19 - a) : 1)]; }
  const u = ri(rng, 1, 9);
  return [10 + u, ri(rng, 1, u)];
}

function arith(op: "+" | "-"): ExerciseDef<ExerciseLevel> {
  const type = op === "+" ? "g1_add" : "g1_sub";
  return {
    type, block: "g1", maxLevel: 3,
    name: op === "+" ? t("Plus", "Più", "Plus") : t("Minus", "Meno", "Minus"),
    generate(level, rng) {
      const [a, b] = operands(level, rng, op);
      const r = op === "+" ? a + b : a - b;
      const o = numberOptions(r, rng, 0, maxOf(level), level === 1 ? 3 : 4);
      const showPic = level < 3;
      const eq = `${a} ${op === "+" ? "+" : "−"} ${b} = ?`;
      return build({
        type, level, params: { a, b },
        prompt: same(eq),
        say: op === "+"
          ? t(`${a} plus ${b}`, `${a} più ${b}`, `${a} plus ${b}`)
          : t(`${a} minus ${b}`, `${a} meno ${b}`, `${a} minus ${b}`),
        pic: showPic ? { kind: "sum", emoji: pickOne(rng, FRUITS), a, b, op } : { kind: "big", text: eq },
        ...o,
        hint: op === "+"
          ? t("Zähle weiter.", "Continua a contare.", "Keep counting on.")
          : t("Zähle zurück.", "Conta all'indietro.", "Count back."),
        solution: same(`${a} ${op === "+" ? "+" : "−"} ${b} = ${r}`),
      });
    },
  };
}

const missing: ExerciseDef<ExerciseLevel> = {
  type: "g1_missing", block: "g1", maxLevel: 3,
  name: t("Ergänzen", "Completare", "Fill in"),
  generate(level, rng) {
    let total: number, a: number;
    if (level === 1) { total = rng() < 0.4 ? 10 : ri(rng, 3, 10); a = ri(rng, 1, total - 1); }
    else {
      total = 10 + ri(rng, 2, 9);
      // livello 2: si aggiungono unità a un numero ≥10; livello 3: manca la parte grande
      a = level === 2 ? ri(rng, 10, total - 1) : ri(rng, 1, total - 10);
    }
    const b = total - a;
    const o = numberOptions(b, rng, 0, maxOf(level), level === 1 ? 3 : 4);
    return build({
      type: "g1_missing", level, params: { a, total },
      prompt: same(`${a} + ❓ = ${total}`),
      say: t(`${a} plus wie viel ist ${total}?`, `${a} più quanto fa ${total}?`, `${a} plus what makes ${total}?`),
      pic: { kind: "big", text: `${a} + ❓ = ${total}` }, ...o,
      hint: t("Zähle von der ersten Zahl bis zur Summe.", "Conta dal primo numero fino al totale.", "Count from the first number up to the total."),
      solution: same(`${a} + ${b} = ${total}`),
    });
  },
};

const bigger: ExerciseDef<ExerciseLevel> = {
  type: "g1_bigger", block: "g1", maxLevel: 3,
  name: t("Größer und kleiner", "Più grande e più piccolo", "Bigger and smaller"),
  generate(level, rng) {
    const max = maxOf(level);
    const a = ri(rng, 0, max);
    let b = ri(rng, 0, max);
    while (b === a) b = ri(rng, 0, max);
    const wantBig = rng() < 0.6;
    const correct = wantBig ? Math.max(a, b) : Math.min(a, b);
    const opts = shuffleArr([a, b], rng);
    return build({
      type: "g1_bigger", level, params: { a, b, big: wantBig ? 1 : 0 },
      prompt: wantBig ? t("Welche Zahl ist größer? 🐘", "Quale numero è più grande? 🐘", "Which number is bigger? 🐘")
        : t("Welche Zahl ist kleiner? 🐭", "Quale numero è più piccolo? 🐭", "Which number is smaller? 🐭"),
      options: opts.map(String), answer: opts.indexOf(correct),
      hint: t("Die größere Zahl kommt beim Zählen später.", "Il numero più grande arriva più tardi contando.", "The bigger number comes later when counting."),
      solution: same(`${correct}`),
    });
  },
};

const neighbor: ExerciseDef<ExerciseLevel> = {
  type: "g1_neighbor", block: "g1", maxLevel: 3,
  name: t("Nachbarzahlen", "Numeri vicini", "Neighbours"),
  generate(level, rng) {
    const max = maxOf(level);
    const after = rng() < 0.5;
    const n = after ? ri(rng, 0, max - 1) : ri(rng, 1, max);
    const r = after ? n + 1 : n - 1;
    const o = numberOptions(r, rng, 0, max, level === 1 ? 3 : 4);
    return build({
      type: "g1_neighbor", level, params: { n, after: after ? 1 : 0 },
      prompt: after ? t(`Welche Zahl kommt nach ${n}?`, `Quale numero viene dopo ${n}?`, `Which number comes after ${n}?`)
        : t(`Welche Zahl kommt vor ${n}?`, `Quale numero viene prima di ${n}?`, `Which number comes before ${n}?`),
      pic: { kind: "big", text: after ? `${n} ➜ ❓` : `❓ ➜ ${n}` }, ...o,
      hint: t("Zähle: eins, zwei, drei …", "Conta: uno, due, tre …", "Count: one, two, three …"),
      solution: same(`${r}`),
    });
  },
};

const SHAPES = [
  { glyph: "🔴", de: "Kreis", it: "cerchio", en: "circle", corners: 0 },
  { glyph: "🟦", de: "Quadrat", it: "quadrato", en: "square", corners: 4 },
  { glyph: "🔺", de: "Dreieck", it: "triangolo", en: "triangle", corners: 3 },
] as const;

const THINGS = [
  ...["⚽", "🍪", "🌕", "🪙", "🍊", "🛞"].map((g) => ({ g, shape: "circle" })),
  ...["🎁", "🪟", "🧇", "🟨", "🧊"].map((g) => ({ g, shape: "square" })),
  ...["🍕", "⛺", "📐", "⚠️", "🏔️"].map((g) => ({ g, shape: "triangle" })),
];

const shape: ExerciseDef<ExerciseLevel> = {
  type: "g1_shape", block: "g1", maxLevel: 3,
  name: t("Formen", "Forme", "Shapes"),
  generate(level, rng) {
    if (level === 3) {
      const solids = [{ g: "🧊", de: "Würfel", it: "cubo", en: "cube" }, { g: "⚽", de: "Kugel", it: "sfera", en: "sphere" }, { g: "🥫", de: "Zylinder", it: "cilindro", en: "cylinder" }];
      const so = pickOne(rng, solids), opts = shuffleArr([...solids], rng);
      return build({
        type: "g1_shape", level, params: { shape: so.en },
        prompt: t(`Tippe: ${so.de}`, `Tocca: ${so.it}`, `Tap: ${so.en}`),
        options: opts.map((o) => o.g), answer: opts.findIndex((o) => o.g === so.g),
        hint: t("Schau genau hin.", "Guarda bene.", "Look closely."), solution: t(so.de, so.it, so.en),
      });
    }
    if (level === 2 && rng() < 0.6) {
      const thing = pickOne(rng, THINGS), opts = shuffleArr([...SHAPES], rng);
      return build({
        type: "g1_shape", level, params: { thing: thing.g },
        prompt: t("Welche Form hat das?", "Che forma ha?", "Which shape is it?"),
        pic: { kind: "big", text: thing.g }, options: opts.map((o) => o.glyph), answer: opts.findIndex((o) => o.en === thing.shape),
        hint: t("Fahr mit dem Finger außen herum.", "Segui il contorno con il dito.", "Trace the outline."), solution: same(SHAPES.find((o) => o.en === thing.shape)!.glyph),
      });
    }
    const s = pickOne(rng, SHAPES);
    if (level === 1) {
      const opts = shuffleArr([...SHAPES], rng);
      return build({
        type: "g1_shape", level, params: { shape: s.en },
        prompt: t(`Tippe: ${s.de}`, `Tocca: ${s.it}`, `Tap: ${s.en}`),
        options: opts.map((o) => o.glyph), answer: opts.findIndex((o) => o.glyph === s.glyph),
        hint: t("Schau genau hin.", "Guarda bene.", "Look closely."), solution: t(s.de, s.it, s.en),
      });
    }
    const o = numberOptions(s.corners, rng, 0, 5, 3);
    return build({
      type: "g1_shape", level, params: { shape: s.en },
      prompt: t("Wie viele Ecken?", "Quanti angoli?", "How many corners?"),
      pic: { kind: "big", text: s.glyph }, ...o,
      hint: t("Zähle die Ecken.", "Conta gli angoli.", "Count the corners."),
      solution: same(`${s.corners}`),
    });
  },
};

const double = def("g1_double", "g1", t("Doppelt", "Doppio", "Double"), (level, rng) => {
  // fino a 5 + 5 (e 10 + 10): oltre si passerebbe la decina
  const n = level === 1 ? ri(rng, 1, 5) : rng() < 0.2 ? 10 : ri(rng, 2, 5);
  const max = level === 1 ? 10 : 20;
  if (level > 1 && rng() < 0.45) {
    // la metà: l'operazione inversa, sempre con numeri pari
    return {
      prompt: t(`Die Hälfte von ${n * 2}`, `La metà di ${n * 2}`, `Half of ${n * 2}`),
      ...choices(n, rng, 4, { min: 0, max: 10, deltas: [1, -1, 2, -2] }),
      hint: t("Teile in zwei gleiche Teile.", "Dividi in due parti uguali.", "Split into two equal parts."), solution: same(`${n} + ${n} = ${n * 2}`), params: { n, half: 1 },
    };
  }
  return {
    prompt: t(`Das Doppelte von ${n}`, `Il doppio di ${n}`, `Double ${n}`),
    pic: level < 3 ? { kind: "sum", emoji: pickOne(rng, FRUITS), a: n, b: n, op: "+" } : { kind: "big", text: `${n} + ${n}` },
    ...choices(n * 2, rng, level === 1 ? 3 : 4, { min: 0, max, deltas: [1, -1, 2, -2] }),
    hint: t("Zähle die Zahl zweimal.", "Conta il numero due volte.", "Count the number twice."), solution: same(`${n} + ${n} = ${n * 2}`), params: { n },
  };
});

const compare = def("g1_compare", "g1", t("Vergleichen", "Confrontare", "Compare"), (level, rng) =>
  compareSpec(rng, level, level === 1 ? 10 : 20, 10));

const pattern = def("g1_pattern", "g1", t("Muster", "Serie", "Patterns"), (level, rng) => {
  const step = level === 1 ? pickOne(rng, [1, 2]) : level === 2 ? pickOne(rng, [1, 2, 3]) : pickOne(rng, [2, 5]);
  const max = level === 1 ? 10 : 20;
  const desc = level > 1 && rng() < 0.3;
  const start = desc ? ri(rng, 3 * step, max) : ri(rng, 1, max - 3 * step);
  const seq = [0, 1, 2, 3].map((i) => (desc ? start - i * step : start + i * step));
  const shown = [...seq.slice(0, 3), "❓"].join(", ");
  const answer = seq[3];
  return {
    prompt: t("Welche Zahl kommt dann?", "Quale numero viene dopo?", "Which number comes next?"),
    say: t(`${seq.slice(0, 3).join(", ")}. Welche Zahl kommt dann?`, `${seq.slice(0, 3).join(", ")}. Quale numero viene dopo?`, `${seq.slice(0, 3).join(", ")}. Which number comes next?`),
    pic: { kind: "big", text: shown },
    ...choices(answer, rng, level === 1 ? 3 : 4, { min: 0, max, deltas: [1, -1, 2, -2, step, -step] }),
    hint: t("Wie springen die Zahlen?", "Di quanto saltano i numeri?", "How far do the numbers jump?"), solution: same(`${answer}`), params: { start, step },
  };
});

const CLOCK_FULL = ["🕛", "🕐", "🕑", "🕒", "🕓", "🕔", "🕕", "🕖", "🕗", "🕘", "🕙", "🕚"];
const CLOCK_HALF = ["🕧", "🕜", "🕝", "🕞", "🕟", "🕠", "🕡", "🕢", "🕣", "🕤", "🕥", "🕦"];
const clock = def("g1_clock", "g1", t("Uhr", "Orologio", "Clock"), (level, rng) => {
  const h = ri(rng, 1, 12), half = level >= 2 && rng() < 0.5;
  const text = (hh: number, hf: boolean) => `${hh}:${hf ? "30" : "00"}`;
  if (level === 3) {
    const k = ri(rng, 1, 3), nh = ((h + k - 1) % 12) + 1;
    return {
      prompt: t(`Es ist ${h} Uhr. In ${k} Std.?`, `Sono le ${h}. Fra ${k} ore?`, `It is ${h} o'clock. In ${k} hours?`),
      say: t(`Es ist ${h} Uhr. Wie spät ist es in ${k} Stunden?`, `Sono le ${h}. Che ora è fra ${k} ore?`, `It is ${h} o'clock. What time is it in ${k} hours?`),
      pic: { kind: "big", text: CLOCK_FULL[h % 12] },
      ...choices(nh, rng, 4, { min: 1, max: 12, deltas: [1, -1, 2, -2, 3, -3], show: (n) => text(n, false) }),
      hint: t("Zähle die Stunden weiter.", "Conta le ore.", "Count on the hours."), solution: same(text(nh, false)), params: { h, k },
    };
  }
  const wrongs = [text(h, !half), text(h === 12 ? 1 : h + 1, half), text(h === 1 ? 12 : h - 1, half)];
  const correct = text(h, half);
  const list = shuffleArr([correct, ...wrongs.filter((x) => x !== correct).slice(0, level === 1 ? 2 : 3)], rng);
  return {
    prompt: t("Wie spät ist es?", "Che ore sono?", "What time is it?"), pic: { kind: "big", text: half ? CLOCK_HALF[h % 12] : CLOCK_FULL[h % 12] },
    options: list, answer: list.indexOf(correct),
    hint: t("Der kleine Zeiger zeigt die Stunde.", "La lancetta corta indica l'ora.", "The short hand shows the hour."), solution: same(correct), params: { h, half: half ? 1 : 0 },
  };
});

const EURO = (n: number) => `${n} €`;
const money = def("g1_money", "g1", t("Geld", "Soldi", "Money"), (level, rng) => {
  if (level === 3) {
    const pay = pickOne(rng, [5, 10]), price = ri(rng, 1, pay - 1);
    return {
      prompt: t(`Preis ${price} €. Du zahlst ${pay} €. Rückgeld?`, `Prezzo ${price} €. Paghi ${pay} €. Resto?`, `Price ${price} €. You pay ${pay} €. Change?`),
      ...choices(pay - price, rng, 4, { min: 0, max: 10, deltas: [1, -1, 2, -2], show: EURO }),
      hint: t("Zähle vom Preis bis zum Schein.", "Conta dal prezzo alla banconota.", "Count from the price to the note."), solution: same(`${pay} − ${price} = ${pay - price}`), params: { price, pay },
    };
  }
  const vals = level === 1 ? [1, 2] : [1, 2, 5], coins = Array.from({ length: ri(rng, 2, level === 1 ? 3 : 4) }, () => pickOne(rng, vals));
  // somma fino a 10: niente passaggio della decina
  while (coins.reduce((s, c) => s + c, 0) > 10) coins.pop();
  const sum = coins.reduce((s, c) => s + c, 0);
  return {
    prompt: t("Wie viel Geld?", "Quanti soldi?", "How much money?"), say: t("Wie viel Geld ist das?", "Quanti soldi sono?", "How much money is this?"),
    pic: { kind: "big", text: coins.map((c) => `🪙${c}`).join(" ") },
    ...choices(sum, rng, level === 1 ? 3 : 4, { min: 1, max: 20, deltas: [1, -1, 2, -2, 5, -5], show: EURO }),
    hint: t("Zähle das Geld zusammen.", "Somma i soldi.", "Add up the money."), solution: same(`${sum} €`), params: { sum },
  };
});

const ANIMALS = ["🐶", "🐱", "🐭", "🐰", "🐻", "🦊"];
const position = def("g1_position", "g1", t("Links und rechts", "Destra e sinistra", "Left and right"), (level, rng) => {
  const row = shuffleArr([...ANIMALS], rng).slice(0, 3);
  const q = level === 1 ? pickOne(rng, [0, 2]) : pickOne(rng, [0, 1, 2]);
  const name = [t("links", "a sinistra", "on the left"), t("in der Mitte", "al centro", "in the middle"), t("rechts", "a destra", "on the right")][q];
  const opts = shuffleArr([...row], rng);
  return {
    prompt: t(`Wer ist ${name.de}?`, `Chi sta ${name.it}?`, `Who is ${name.en}?`), pic: { kind: "big", text: row.join("  ") },
    options: opts, answer: opts.indexOf(row[q]),
    hint: t("Links ist die Seite der linken Hand.", "Sinistra è il lato della mano sinistra.", "Left is the side of your left hand."), solution: same(row[q]), params: { q },
  };
});

export const GRADE1_DEFS: ExerciseDef<ExerciseLevel>[] = [count, arith("+"), arith("-"), missing, bigger, neighbor, shape, double, compare, pattern, clock, money, position];
export const findGrade1Def = (type: string) => GRADE1_DEFS.find((d) => d.type === type);

/** Scuola primaria (classi 1–4): contenuti propri per ogni classe (lib/primary); dalla 5ª il Gymnasium. */
export const isPrimaryGrade = (grade: number) => grade >= 1 && grade <= 4;
