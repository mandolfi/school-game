// Matematica classe 2 (LehrplanPLUS Bayern, Mathematik 1/2): Zahlenraum 100, kleines Einmaleins,
// Geld, Uhrzeit, Längen, Muster, Formen. Livello 1 = facile, 2 = come sul libro, 3 = sfida.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { t } from "../math5/types.ts";
import {
  calcSpec, choiceStrings, choices, compareSpec, def, euro, fractionSpec, FRACS, pickOne, retry, ri, same, storyAdd, storyDiv,
  storyMul, storySub, nOpts, type Lv,
} from "../primary/util.ts";

const B = "g2";
const near = [-10, 10, -1, 1, -2, 2, -20, 20];

const add = def("g2_add", B, t("Plus", "Più", "Plus"), (level, rng) => {
  let a: number, b: number;
  if (level === 1) {
    if (rng() < 0.5) { a = ri(rng, 1, 8) * 10; b = ri(rng, 1, (100 - a) / 10) * 10; }
    else { a = ri(rng, 1, 9) * 10 + ri(rng, 1, 5); b = ri(rng, 1, 9 - (a % 10)); }
  } else if (level === 2) {
    if (rng() < 0.3) { a = ri(rng, 11, 69); b = ri(rng, 1, Math.floor((100 - a) / 10)) * 10; }
    else [a, b] = retry<[number, number]>(() => [ri(rng, 12, 91), ri(rng, 2, 9)], ([x, y]) => (x % 10) + y >= 10 && x + y <= 100, [47, 8]);
  } else {
    [a, b] = retry<[number, number]>(() => [ri(rng, 21, 79), ri(rng, 11, 79)], ([x, y]) => x + y <= 100 && x + y >= 50, [38, 45]);
  }
  return calcSpec(2, a, "+", b, a + b, choices(a + b, rng, nOpts(level), { max: 100, deltas: near }),
    t("Erst die Zehner, dann die Einer.", "Prima le decine, poi le unità.", "Tens first, then ones."));
});

const sub = def("g2_sub", B, t("Minus", "Meno", "Minus"), (level, rng) => {
  let a: number, b: number;
  if (level === 1) {
    if (rng() < 0.5) { a = ri(rng, 2, 10) * 10; b = ri(rng, 1, a / 10 - 1) * 10; }
    else { a = ri(rng, 1, 9) * 10 + ri(rng, 2, 9); b = ri(rng, 1, (a % 10) - 1); }
  } else if (level === 2) {
    if (rng() < 0.3) { a = ri(rng, 21, 99); b = ri(rng, 1, Math.floor(a / 10) - 1) * 10; }
    else [a, b] = retry<[number, number]>(() => [ri(rng, 21, 99), ri(rng, 2, 9)], ([x, y]) => y > x % 10, [52, 7]);
  } else {
    [a, b] = retry<[number, number]>(() => [ri(rng, 31, 99), ri(rng, 11, 89)], ([x, y]) => x - y >= 5, [72, 38]);
  }
  return calcSpec(2, a, "−", b, a - b, choices(a - b, rng, nOpts(level), { max: 100, deltas: near }),
    t("Zähle zurück oder rechne die Gegenaufgabe.", "Conta indietro o fai l'operazione inversa.", "Count back or use the inverse."));
});

const TABLES: Record<Lv, number[]> = { 1: [2, 5, 10], 2: [3, 4], 3: [6, 7, 8, 9] };

const times = def("g2_times", B, t("Einmaleins", "Tabelline", "Times tables"), (level, rng) => {
  const a = pickOne(rng, TABLES[level]), b = ri(rng, 1, 10);
  const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
  return calcSpec(2, x, "×", y, a * b, choices(a * b, rng, nOpts(level), { max: 100, deltas: [a, -a, b, -b, 1, -1, 10, -10] }),
    t("Zähle in Schritten.", "Conta a salti.", "Count in steps."));
});

const divide = def("g2_divide", B, t("Geteilt", "Diviso", "Divided"), (level, rng) => {
  const a = pickOne(rng, TABLES[level]), q = ri(rng, 1, 10);
  return calcSpec(2, a * q, ":", a, q, choices(q, rng, nOpts(level), { min: 0, max: 12, deltas: [1, -1, 2, -2, 3, -3] }),
    t("Welche Malaufgabe passt dazu?", "Quale moltiplicazione c'entra?", "Which times fact fits?"));
});

const factor = def("g2_factor", B, t("Was fehlt?", "Cosa manca?", "What is missing?"), (level, rng) => {
  const a = pickOne(rng, TABLES[level]), q = ri(rng, 1, 10), r = a * q;
  return {
    prompt: t("Was fehlt?", "Cosa manca?", "What is missing?"),
    say: t(`${a} mal wie viel ist ${r}?`, `${a} per quanto fa ${r}?`, `${a} times what makes ${r}?`),
    pic: { kind: "big", text: `${a} × ❓ = ${r}` },
    ...choices(q, rng, nOpts(level), { min: 0, max: 12, deltas: [1, -1, 2, -2, 3, -3] }),
    hint: t("Teile das Ergebnis.", "Dividi il risultato.", "Divide the result."), solution: same(`${a} × ${q} = ${r}`), params: { a, r },
  };
});

const place = def("g2_place", B, t("Zehner und Einer", "Decine e unità", "Tens and ones"), (level, rng) => {
  if (level === 2) {
    const n = ri(rng, 11, 99), tens = rng() < 0.5, ans = tens ? Math.floor(n / 10) : n % 10;
    return {
      prompt: tens ? t(`Wie viele Zehner hat ${n}?`, `Quante decine ha ${n}?`, `How many tens in ${n}?`) : t(`Wie viele Einer hat ${n}?`, `Quante unità ha ${n}?`, `How many ones in ${n}?`),
      ...choices(ans, rng, 4, { min: 0, max: 9, deltas: [1, -1, 2, -2, 3, -3] }),
      hint: t("Die erste Ziffer sind die Zehner.", "La prima cifra sono le decine.", "The first digit is the tens."), solution: same(`${n}: ${Math.floor(n / 10)} / ${n % 10}`), params: { n },
    };
  }
  const z = ri(rng, 1, level === 1 ? 9 : 8), e = level === 1 ? ri(rng, 0, 9) : ri(rng, 10, 19), n = z * 10 + e;
  return {
    prompt: t(`${z} Zehner, ${e} Einer = ?`, `${z} decine, ${e} unità = ?`, `${z} tens, ${e} ones = ?`),
    say: t(`${z} Zehner und ${e} Einer. Welche Zahl ist das?`, `${z} decine e ${e} unità. Che numero è?`, `${z} tens and ${e} ones. Which number is it?`),
    ...choices(n, rng, nOpts(level), { min: 0, max: 100, deltas: [10, -10, 1, -1, 9, -9, 11, -11] }),
    hint: t("Zehner mal 10, plus die Einer.", "Decine per 10, più le unità.", "Tens times 10, plus the ones."), solution: same(`${z} × 10 + ${e} = ${n}`), params: { z, e },
  };
});

const hundred = def("g2_hundred", B, t("Hunderterfeld", "Tabella dei cento", "Hundred square"), (level, rng) => {
  if (level === 3) {
    const a = ri(rng, 1, 8) * 10, b = a + ri(rng, 1, Math.floor((100 - a) / 20)) * 20, m = (a + b) / 2;
    return {
      prompt: t(`Was liegt genau in der Mitte von ${a} und ${b}?`, `Cosa sta esattamente a metà tra ${a} e ${b}?`, `What is exactly halfway between ${a} and ${b}?`),
      ...choices(m, rng, 4, { min: 0, max: 100, deltas: [10, -10, 20, -20, 5, -5] }),
      hint: t("Rechne den Abstand und teile durch 2.", "Calcola la distanza e dividi per 2.", "Find the gap and halve it."), solution: same(`${m}`), params: { a, b },
    };
  }
  const step = level === 1 ? 10 : pickOne(rng, [20, 30]), more = rng() < 0.5;
  const n = more ? ri(rng, 1, 100 - step) : ri(rng, step + 1, 99), r = more ? n + step : n - step;
  return {
    prompt: more ? t(`${step} mehr als ${n}`, `${step} in più di ${n}`, `${step} more than ${n}`) : t(`${step} weniger als ${n}`, `${step} in meno di ${n}`, `${step} less than ${n}`),
    ...choices(r, rng, nOpts(level), { min: 0, max: 100, deltas: [10, -10, 1, -1, 20, -20] }),
    hint: t("Springe in Zehnerschritten.", "Salta a decine.", "Jump in tens."), solution: same(`${r}`), params: { n, step, more: more ? 1 : 0 },
  };
});

const compare = def("g2_compare", B, t("Vergleichen", "Confrontare", "Compare"), (level, rng) => compareSpec(rng, level, 100, 60));

const double = def("g2_double", B, t("Doppelt und halb", "Doppio e metà", "Double and half"), (level, rng) => {
  let n: number, dbl: boolean;
  if (level === 1) { dbl = true; n = ri(rng, 1, 10); }
  else if (level === 2) { dbl = rng() < 0.5; n = dbl ? ri(rng, 11, 25) : ri(rng, 3, 20) * 2; }
  else { dbl = rng() < 0.4; n = dbl ? ri(rng, 26, 50) : ri(rng, 11, 50) * 2; }
  const r = dbl ? n * 2 : n / 2;
  return {
    prompt: dbl ? t(`Das Doppelte von ${n}`, `Il doppio di ${n}`, `Double ${n}`) : t(`Die Hälfte von ${n}`, `La metà di ${n}`, `Half of ${n}`),
    ...choices(r, rng, nOpts(level), { min: 0, max: 100, deltas: [1, -1, 2, -2, 10, -10] }),
    hint: dbl ? t("Rechne die Zahl plus die Zahl.", "Somma il numero a se stesso.", "Add the number to itself.") : t("Teile in zwei gleiche Teile.", "Dividi in due parti uguali.", "Split into two equal parts."),
    solution: same(`${r}`), params: { n, dbl: dbl ? 1 : 0 },
  };
});

const money = def("g2_money", B, t("Geld", "Soldi", "Money"), (level, rng) => {
  if (level === 1) {
    const coins = retry<number[]>(() => Array.from({ length: ri(rng, 2, 3) }, () => pickOne(rng, [5, 10, 20, 50])), (c) => c.reduce((s, x) => s + x, 0) <= 100, [50, 20]);
    const sum = coins.reduce((s, x) => s + x, 0);
    return {
      prompt: t("Wie viel Geld?", "Quanti soldi?", "How much money?"),
      pic: { kind: "big", text: coins.map((c) => `🪙${c} ct`).join(" + ") },
      ...choices(sum, rng, 3, { min: 5, deltas: [10, -10, 5, -5, 20, -20], show: (n) => `${n} ct` }),
      hint: t("Zähle das Geld zusammen.", "Somma i soldi.", "Add up the money."), solution: same(`${sum} ct`), params: { sum },
    };
  }
  if (level === 2) {
    const coins = retry<number[]>(() => Array.from({ length: 3 }, () => pickOne(rng, [100, 200, 50, 20, 10])), (c) => c.some((x) => x >= 100) && c.some((x) => x < 100), [100, 50, 20]);
    const sum = coins.reduce((s, x) => s + x, 0);
    return {
      prompt: t("Wie viel Geld?", "Quanti soldi?", "How much money?"),
      pic: { kind: "big", text: coins.map((c) => (c >= 100 ? `💶${c / 100} €` : `🪙${c} ct`)).join(" + ") },
      ...choices(sum, rng, 4, { min: 10, deltas: [50, -50, 10, -10, 100, -100, 20, -20], show: euro }),
      hint: t("Erst Euro, dann Cent.", "Prima gli euro, poi i centesimi.", "Euros first, then cents."), solution: same(euro(sum)), params: { sum },
    };
  }
  const price = ri(rng, 1, 18) * 50 + 0, change = 1000 - price;
  const p = euro(price);
  return {
    prompt: t(`Preis ${p}. Du zahlst 10 €. Rückgeld?`, `Prezzo ${p}. Paghi 10 €. Resto?`, `Price ${p}. You pay 10 €. Change?`),
    ...choices(change, rng, 4, { min: 0, deltas: [50, -50, 100, -100, 10, -10], show: euro }),
    hint: t("Rechne von dem Preis bis 10 € weiter.", "Conta dal prezzo fino a 10 €.", "Count up from the price to 10 €."), solution: same(`10 € − ${p} = ${euro(change)}`), params: { price },
  };
});

const clockFull = ["🕛", "🕐", "🕑", "🕒", "🕓", "🕔", "🕕", "🕖", "🕗", "🕘", "🕙", "🕚"];
const time = def("g2_time", B, t("Uhrzeit", "Orologio", "Time"), (level, rng) => {
  if (level === 1) {
    const h = ri(rng, 1, 8), k = ri(rng, 1, 4);
    return {
      prompt: t(`Es ist ${h} Uhr. Wie spät ist es in ${k} Std.?`, `Sono le ${h}. Che ora è fra ${k} ore?`, `It is ${h} o'clock. What time in ${k} hours?`),
      pic: { kind: "big", text: clockFull[h % 12] },
      ...choices(h + k, rng, 3, { min: 1, max: 12, deltas: [1, -1, 2, -2, 3, -3], show: (n) => `${n}:00` }),
      hint: t("Zähle die Stunden weiter.", "Conta le ore.", "Count on the hours."), solution: same(`${h + k}:00`), params: { h, k },
    };
  }
  const list = [
    { m: 30, de: "Eine halbe Stunde", it: "Mezz'ora", en: "Half an hour" },
    { m: 15, de: "Eine Viertelstunde", it: "Un quarto d'ora", en: "A quarter of an hour" },
    { m: 60, de: "Eine Stunde", it: "Un'ora", en: "One hour" },
    { m: 120, de: "Zwei Stunden", it: "Due ore", en: "Two hours" },
    { m: 45, de: "Eine Dreiviertelstunde", it: "Tre quarti d'ora", en: "Three quarters of an hour" },
    { m: 90, de: "Anderthalb Stunden", it: "Un'ora e mezza", en: "An hour and a half" },
  ];
  const q = pickOne(rng, level === 2 ? list.slice(0, 3) : list);
  return {
    prompt: t(`${q.de}: Wie viele Minuten?`, `${q.it}: quanti minuti?`, `${q.en}: how many minutes?`),
    ...choices(q.m, rng, nOpts(level), { min: 5, deltas: [15, -15, 30, -30, 10, -10, 60, -60], show: (n) => `${n} min` }),
    hint: t("Eine Stunde hat 60 Minuten.", "Un'ora ha 60 minuti.", "One hour has 60 minutes."), solution: same(`${q.m} min`), params: { m: q.m },
  };
});

const length = def("g2_length", B, t("Längen", "Lunghezze", "Lengths"), (level, rng) => {
  if (level === 1) {
    const m = ri(rng, 1, 5);
    return {
      prompt: t(`${m} m = ? cm`, `${m} m = ? cm`, `${m} m = ? cm`), say: t(`${m} Meter sind wie viele Zentimeter?`, `${m} metri sono quanti centimetri?`, `${m} metres are how many centimetres?`),
      ...choices(m * 100, rng, 3, { min: 10, deltas: [100, -100, 10, -10, 200, -200], show: (n) => `${n} cm` }),
      hint: t("1 m sind 100 cm.", "1 m sono 100 cm.", "1 m is 100 cm."), solution: same(`${m} m = ${m * 100} cm`), params: { m },
    };
  }
  const m = ri(rng, 1, level === 2 ? 3 : 9), cm = ri(rng, 1, 19) * 5;
  if (level === 2) {
    return {
      prompt: same(`${m} m ${cm} cm = ? cm`), say: t(`${m} Meter ${cm} Zentimeter sind wie viele Zentimeter?`, `${m} metri e ${cm} centimetri sono quanti centimetri?`, `${m} metres ${cm} centimetres are how many centimetres?`),
      ...choices(m * 100 + cm, rng, 4, { min: 5, deltas: [10, -10, 100, -100, 20, -20], show: (n) => `${n} cm` }),
      hint: t("Meter mal 100, plus die Zentimeter.", "Metri per 100, più i centimetri.", "Metres times 100, plus centimetres."), solution: same(`${m * 100 + cm} cm`), params: { m, cm },
    };
  }
  const total = m * 100 + cm;
  const s = (a: number, b: number) => `${a} m ${b} cm`;
  return {
    prompt: same(`${total} cm = ?`), say: t(`${total} Zentimeter sind wie viele Meter und Zentimeter?`, `${total} centimetri sono quanti metri e centimetri?`, `${total} centimetres are how many metres and centimetres?`),
    ...choiceStrings(s(m, cm), [s(m, cm < 90 ? cm + 10 : cm - 10), s(m + 1, cm), s(m > 1 ? m - 1 : m + 2, cm)], rng, 4),
    hint: t("100 cm sind 1 m.", "100 cm sono 1 m.", "100 cm make 1 m."), solution: same(s(m, cm)), params: { total },
  };
});

const pattern = def("g2_pattern", B, t("Muster", "Serie", "Patterns"), (level, rng) => {
  const step = pickOne(rng, level === 1 ? [1, 2, 5, 10] : [3, 4, 5, 6, 10]);
  const desc = level > 1 && rng() < 0.4;
  const start = desc ? ri(rng, 4 * step, 100) : ri(rng, 0, 100 - 4 * step);
  const seq = Array.from({ length: 5 }, (_, i) => (desc ? start - i * step : start + i * step));
  const hole = level === 1 ? 4 : ri(rng, 1, 4);
  const shown = seq.map((v, i) => (i === hole ? "❓" : String(v))).join(", ");
  return {
    prompt: t("Welche Zahl fehlt?", "Quale numero manca?", "Which number is missing?"),
    say: t(`Welche Zahl fehlt in: ${shown.replace("❓", "und")}`, `Quale numero manca: ${shown.replace("❓", "e")}`, `Which number is missing: ${shown.replace("❓", "and")}`),
    pic: { kind: "big", text: shown },
    ...choices(seq[hole], rng, nOpts(level), { min: 0, max: 100, deltas: [step, -step, 1, -1, 2 * step, -2 * step] }),
    hint: t(`Die Zahlen springen immer um ${step}.`, `I numeri saltano sempre di ${step}.`, `The numbers always jump by ${step}.`), solution: same(`${seq[hole]}`), params: { start, step },
  };
});

const story = def("g2_story", B, t("Rechengeschichten", "Problemi", "Word problems"), (level, rng) => {
  if (level === 1) {
    const a = ri(rng, 3, 15), b = ri(rng, 2, 20 - a);
    return rng() < 0.5 ? storyAdd(rng, 1, a, b, 20) : storySub(rng, 1, a + b, b, 20);
  }
  if (level === 2) {
    const a = ri(rng, 20, 60), b = ri(rng, 10, 100 - a);
    return rng() < 0.5 ? storyAdd(rng, 2, a, b, 100) : storySub(rng, 2, a + b, b, 100);
  }
  const k = pickOne(rng, [2, 3, 4, 5, 10]), n = ri(rng, 2, 10);
  return rng() < 0.5 ? storyMul(rng, 3, n, k) : storyDiv(rng, 3, n, k);
});

const SHAPES = [
  { de: "ein Dreieck", it: "un triangolo", en: "a triangle", corners: 3, sides: 3 },
  { de: "ein Quadrat", it: "un quadrato", en: "a square", corners: 4, sides: 4 },
  { de: "ein Rechteck", it: "un rettangolo", en: "a rectangle", corners: 4, sides: 4 },
];
const shape = def("g2_shape", B, t("Formen", "Forme", "Shapes"), (level, rng) => {
  if (level === 3) {
    const q = pickOne(rng, [
      { de: "Ecken", it: "angoli", en: "corners", n: 8 }, { de: "Kanten", it: "spigoli", en: "edges", n: 12 }, { de: "Flächen", it: "facce", en: "faces", n: 6 },
    ]);
    return {
      prompt: t(`Wie viele ${q.de} hat ein Würfel?`, `Quanti ${q.it} ha un cubo?`, `How many ${q.en} does a cube have?`),
      pic: { kind: "big", text: "🧊" }, ...choices(q.n, rng, 4, { min: 0, max: 14, deltas: [1, -1, 2, -2, 4, -4] }),
      hint: t("Schau dir einen Würfel genau an.", "Guarda bene un cubo.", "Look at a cube closely."), solution: same(`${q.n}`), params: { n: q.n },
    };
  }
  const s = pickOne(rng, SHAPES), corners = level === 1;
  const n = corners ? s.corners : s.sides;
  return {
    prompt: corners ? t(`Wie viele Ecken hat ${s.de}?`, `Quanti angoli ha ${s.it}?`, `How many corners does ${s.en} have?`) : t(`Wie viele Seiten hat ${s.de}?`, `Quanti lati ha ${s.it}?`, `How many sides does ${s.en} have?`),
    ...choices(n, rng, 3, { min: 0, max: 8, deltas: [1, -1, 2, -2] }),
    hint: t("Zähle mit dem Finger.", "Conta con il dito.", "Count with your finger."), solution: same(`${n}`), params: { n },
  };
});

const fraction = def("g2_fraction", B, t("Halbe und Viertel", "Metà e quarti", "Halves and quarters"), (level, rng) => {
  const f = FRACS[level === 1 ? 0 : ri(rng, 0, 1)];
  const whole = f.den * ri(rng, 1, level === 3 ? 10 : 5);
  return fractionSpec(rng, level, f, whole);
});

export const GRADE2_DEFS: ExerciseDef<ExerciseLevel>[] = [add, sub, times, divide, factor, place, hundred, compare, double, money, time, length, pattern, story, shape, fraction];
