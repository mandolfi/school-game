// Matematica classe 3 (LehrplanPLUS Bayern, Mathematik 3/4): Zahlenraum 1000, scritto, Einmaleins,
// divisione con resto, grandezze, frazioni semplici, dati. Testi brevi, lettura ad alta voce con 🔊.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { t } from "../math5/types.ts";
import {
  calcSpec, choiceStrings, choices, compareSpec, def, euro, fractionSpec, FRACS, pickOne, retry, ri, same,
  storyAdd, storyDiv, storyMul, storySub, storyTwo, nOpts,
} from "../primary/util.ts";

const B = "g3";
const near = [10, -10, 100, -100, 1, -1, 2, -2, 20, -20];

const add = def("g3_add", B, t("Plus", "Più", "Plus"), (level, rng) => {
  let a: number, b: number;
  if (level === 1) {
    [a, b] = retry<[number, number]>(() => [ri(rng, 1, 8) * 100 + ri(rng, 1, 8) * 10, ri(rng, 1, 8) * 100 + ri(rng, 1, 8) * 10],
      ([x, y]) => x + y < 1000 && (x % 100) + (y % 100) < 100, [120, 240]);
  } else if (level === 2) {
    [a, b] = retry<[number, number]>(() => [ri(rng, 101, 899), ri(rng, 11, 99)], ([x, y]) => x + y <= 1000 && ((x % 10) + (y % 10) >= 10 || (x % 100) + y >= 100), [367, 58]);
  } else {
    [a, b] = retry<[number, number]>(() => [ri(rng, 111, 888), ri(rng, 111, 888)], ([x, y]) => x + y <= 1000 && (x % 10) + (y % 10) >= 10, [478, 346]);
  }
  return calcSpec(3, a, "+", b, a + b, choices(a + b, rng, nOpts(level), { max: 1000, deltas: near }),
    t("Rechne Stelle für Stelle.", "Calcola cifra per cifra.", "Calculate digit by digit."));
});

const sub = def("g3_sub", B, t("Minus", "Meno", "Minus"), (level, rng) => {
  let a: number, b: number;
  if (level === 1) {
    const h = ri(rng, 2, 9), tn = ri(rng, 1, 9);
    a = h * 100 + tn * 10; b = ri(rng, 0, h - 1) * 100 + ri(rng, 1, tn) * 10;
  } else if (level === 2) {
    [a, b] = retry<[number, number]>(() => [ri(rng, 101, 999), ri(rng, 11, 99)], ([x, y]) => x - y >= 50 && (x % 100) < y, [432, 58]);
  } else {
    [a, b] = retry<[number, number]>(() => [ri(rng, 301, 999), ri(rng, 101, 899)], ([x, y]) => x - y >= 20 && (x % 10) < (y % 10), [754, 368]);
  }
  return calcSpec(3, a, "−", b, a - b, choices(a - b, rng, nOpts(level), { max: 1000, deltas: near }),
    t("Rechne Stelle für Stelle oder mit der Gegenaufgabe.", "Calcola cifra per cifra o con l'operazione inversa.", "Digit by digit or use the inverse."));
});

const times = def("g3_times", B, t("Malnehmen", "Moltiplicare", "Multiplying"), (level, rng) => {
  let a: number, b: number;
  if (level === 1) { a = ri(rng, 2, 10); b = ri(rng, 2, 10); }
  else if (level === 2) { b = ri(rng, 2, 4); a = ri(rng, 1, Math.floor(9 / b)) * 10 + ri(rng, 0, Math.floor(9 / b)); }
  else [a, b] = retry<[number, number]>(() => [ri(rng, 12, 99), ri(rng, 3, 9)], ([x, y]) => (x % 10) * y >= 10, [47, 6]);
  return calcSpec(3, a, "×", b, a * b, choices(a * b, rng, nOpts(level), { deltas: [b, -b, 10, -10, 100, -100, 1, -1, a, -a].filter((d) => d !== 0) }),
    t("Zerlege die Zahl in Zehner und Einer.", "Scomponi in decine e unità.", "Split into tens and ones."));
});

const divide = def("g3_divide", B, t("Teilen", "Dividere", "Dividing"), (level, rng) => {
  if (level === 3) {
    const d = ri(rng, 3, 9), q = ri(rng, 5, 40), r = ri(rng, 1, d - 1), n = d * q + r;
    const s = (x: number, y: number) => `${x} R ${y}`;
    return {
      prompt: same(`${n} : ${d} = ?`), say: t(`Wie viel ist ${n} geteilt durch ${d}? Mit Rest.`, `Quanto fa ${n} diviso ${d}? Con il resto.`, `What is ${n} divided by ${d}? With remainder.`),
      ...choiceStrings(s(q, r), [s(q, r === d - 1 ? r - 1 : r + 1), s(q + 1, r), s(q - 1, r), s(r, q % d)], rng, 4),
      hint: t("R heißt Rest: das bleibt übrig.", "R significa resto: quello che avanza.", "R means remainder: what is left over."),
      solution: same(`${n} : ${d} = ${q} R ${r}`), params: { n, d },
    };
  }
  let d: number, q: number;
  if (level === 1) { d = ri(rng, 2, 10); q = ri(rng, 2, 10); }
  else { d = ri(rng, 2, 9); q = ri(rng, 11, Math.floor(99 / d)); }
  return calcSpec(3, d * q, ":", d, q, choices(q, rng, nOpts(level), { min: 0, deltas: [1, -1, 2, -2, 10, -10] }),
    t("Welche Malaufgabe passt dazu?", "Quale moltiplicazione c'entra?", "Which times fact fits?"));
});

const place = def("g3_place", B, t("Stellenwerte", "Valore posizionale", "Place value"), (level, rng) => {
  const h = ri(rng, 1, 9), z = ri(rng, 0, 9), e = ri(rng, 0, 9), n = h * 100 + z * 10 + e;
  if (level === 1) {
    const pos = ri(rng, 0, 2), ans = [h, z, e][pos], name = [t("Hunderter", "centinaia", "hundreds"), t("Zehner", "decine", "tens"), t("Einer", "unità", "ones")][pos];
    return {
      prompt: t(`Wie viele ${name.de} hat ${n}?`, `Quante ${name.it} ha ${n}?`, `How many ${name.en} in ${n}?`),
      ...choices(ans, rng, 4, { min: 0, max: 9, deltas: [1, -1, 2, -2, 3, -3] }),
      hint: t("Die erste Ziffer sind die Hunderter.", "La prima cifra sono le centinaia.", "The first digit is the hundreds."), solution: same(`${ans}`), params: { n, pos },
    };
  }
  if (level === 2) {
    return {
      prompt: t(`${h} H, ${z} Z, ${e} E = ?`, `${h} h, ${z} da, ${e} u = ?`, `${h} H, ${z} T, ${e} O = ?`),
      say: t(`${h} Hunderter, ${z} Zehner, ${e} Einer. Welche Zahl ist das?`, `${h} centinaia, ${z} decine, ${e} unità. Che numero è?`, `${h} hundreds, ${z} tens, ${e} ones. Which number is it?`),
      ...choices(n, rng, 4, { min: 100, max: 999, deltas: [10, -10, 100, -100, 1, -1, 90, -90] }),
      hint: t("H = Hunderter, Z = Zehner, E = Einer.", "h = centinaia, da = decine, u = unità.", "H = hundreds, T = tens, O = ones."), solution: same(`${n}`), params: { h, z, e },
    };
  }
  const x = pickOne(rng, [10, 100]), more = rng() < 0.5, base = ri(rng, 2, 8) * 100 + z * 10 + e, r = more ? base + x : base - x;
  return {
    prompt: more ? t(`${x} mehr als ${base}`, `${x} in più di ${base}`, `${x} more than ${base}`) : t(`${x} weniger als ${base}`, `${x} in meno di ${base}`, `${x} less than ${base}`),
    ...choices(r, rng, 4, { min: 0, max: 1000, deltas: [10, -10, 100, -100, 1, -1] }),
    hint: t("Nur eine Stelle ändert sich.", "Cambia una sola cifra.", "Only one digit changes."), solution: same(`${r}`), params: { base, x, more: more ? 1 : 0 },
  };
});

const round = def("g3_round", B, t("Runden", "Arrotondare", "Rounding"), (level, rng) => {
  const p = level === 3 ? 100 : 10, n = level === 1 ? ri(rng, 11, 99) : ri(rng, 101, 999), r = Math.round(n / p) * p;
  const pn = p === 10 ? t("Zehner", "decine", "tens") : t("Hunderter", "centinaia", "hundreds");
  return {
    prompt: t(`Runde ${n} auf ${pn.de}.`, `Arrotonda ${n} alle ${pn.it}.`, `Round ${n} to the nearest ${p === 10 ? "ten" : "hundred"}.`),
    ...choices(r, rng, nOpts(level), { min: 0, max: 1000, deltas: [p, -p, 2 * p, -2 * p] }),
    hint: t("Ab 5 wird aufgerundet.", "Da 5 in su si arrotonda in alto.", "From 5 up, round up."), solution: same(`${r}`), params: { n, p },
  };
});

const compare = def("g3_compare", B, t("Vergleichen", "Confrontare", "Compare"), (level, rng) => compareSpec(rng, level, 1000, 600));

const UNITS = [
  { big: "km", small: "m", f: 1000, bigIt: "km" }, { big: "kg", small: "g", f: 1000, bigIt: "kg" }, { big: "l", small: "ml", f: 1000, bigIt: "l" },
  { big: "min", small: "s", f: 60, bigIt: "min" }, { big: "m", small: "cm", f: 100, bigIt: "m" },
];
const units = def("g3_units", B, t("Maßeinheiten", "Unità di misura", "Units"), (level, rng) => {
  const u = pickOne(rng, UNITS), k = ri(rng, level === 1 ? 2 : 1, 9);
  const e = u.f === 60 ? ri(rng, 1, 5) * 10 : u.f === 100 ? ri(rng, 1, 9) * 10 : ri(rng, 1, 9) * 100;
  if (level === 1) {
    return {
      prompt: same(`${k} ${u.big} = ? ${u.small}`), say: t(`${k} ${u.big} sind wie viele ${u.small}?`, `${k} ${u.big} sono quanti ${u.small}?`, `${k} ${u.big} are how many ${u.small}?`),
      ...choices(k * u.f, rng, 3, { min: 1, deltas: [u.f, -u.f, 10, -10, 100, -100].filter((d) => d !== 0), show: (n) => `${n} ${u.small}` }),
      hint: t(`1 ${u.big} = ${u.f} ${u.small}`, `1 ${u.big} = ${u.f} ${u.small}`, `1 ${u.big} = ${u.f} ${u.small}`), solution: same(`${k * u.f} ${u.small}`), params: { k, f: u.f },
    };
  }
  if (level === 2) {
    return {
      prompt: same(`${k} ${u.big} ${e} ${u.small} = ? ${u.small}`), say: t(`${k} ${u.big} ${e} ${u.small} sind wie viele ${u.small}?`, `${k} ${u.big} e ${e} ${u.small} sono quanti ${u.small}?`, `${k} ${u.big} ${e} ${u.small} are how many ${u.small}?`),
      ...choices(k * u.f + e, rng, 4, { min: 1, deltas: [u.f, -u.f, e, -e, 10, -10, 100, -100].filter((d) => d !== 0), show: (n) => `${n} ${u.small}` }),
      hint: t(`1 ${u.big} = ${u.f} ${u.small}`, `1 ${u.big} = ${u.f} ${u.small}`, `1 ${u.big} = ${u.f} ${u.small}`), solution: same(`${k * u.f + e} ${u.small}`), params: { k, e, f: u.f },
    };
  }
  const total = k * u.f + e, s = (a: number, b: number) => `${a} ${u.big} ${b} ${u.small}`;
  return {
    prompt: same(`${total} ${u.small} = ?`), say: t(`${total} ${u.small} sind wie viele ${u.big} und ${u.small}?`, `${total} ${u.small} sono quanti ${u.big} e ${u.small}?`, `${total} ${u.small} are how many ${u.big} and ${u.small}?`),
    ...choiceStrings(s(k, e), [s(e, k), s(k + 1, e), s(k, e * 10), s(k > 1 ? k - 1 : k + 2, e)], rng, 4),
    hint: t(`${u.f} ${u.small} sind 1 ${u.big}.`, `${u.f} ${u.small} sono 1 ${u.big}.`, `${u.f} ${u.small} make 1 ${u.big}.`), solution: same(s(k, e)), params: { total, f: u.f },
  };
});

const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
const time = def("g3_time", B, t("Zeit", "Tempo", "Time"), (level, rng) => {
  let start: number, dur: number, unit: "h" | "min";
  if (level === 1) { start = ri(rng, 6, 15) * 60; dur = ri(rng, 1, 5) * 60; unit = "h"; }
  else if (level === 2) { const m = ri(rng, 0, 4) * 10; start = ri(rng, 8, 16) * 60 + m; dur = ri(rng, 1, 5) * 5 + 5 * (ri(rng, 0, 1)); dur = Math.min(dur, 59 - m); unit = "min"; if (dur < 5) dur = 5; }
  else { start = ri(rng, 8, 16) * 60 + ri(rng, 3, 5) * 10; dur = ri(rng, 4, 14) * 10 + 5; unit = "min"; }
  const end = start + dur, ans = unit === "h" ? dur / 60 : dur;
  return {
    prompt: t(`Von ${hhmm(start)} bis ${hhmm(end)} Uhr. Wie viele ${unit === "h" ? "Stunden" : "Minuten"}?`, `Dalle ${hhmm(start)} alle ${hhmm(end)}. Quant${unit === "h" ? "e ore" : "i minuti"}?`, `From ${hhmm(start)} to ${hhmm(end)}. How many ${unit === "h" ? "hours" : "minutes"}?`),
    ...choices(ans, rng, nOpts(level), { min: 1, deltas: unit === "h" ? [1, -1, 2, -2] : [5, -5, 10, -10, 60, -60, 15, -15] }),
    hint: t("Zähle von der Startzeit bis zur Endzeit.", "Conta dall'inizio alla fine.", "Count from start to end."), solution: same(`${ans} ${unit}`), params: { start, end },
  };
});

const money = def("g3_money", B, t("Geld", "Soldi", "Money"), (level, rng) => {
  const pay = level === 1 ? pickOne(rng, [5, 10]) * 100 : pickOne(rng, [10, 20]) * 100;
  const price = level === 1 ? ri(rng, 1, (pay / 100) - 1) * 100 : level === 2 ? ri(rng, 2, pay / 50 - 1) * 50 : ri(rng, 20, pay / 5 - 1) * 5;
  const change = pay - price;
  return {
    prompt: t(`Preis ${euro(price)}. Du zahlst ${pay / 100} €. Rückgeld?`, `Prezzo ${euro(price)}. Paghi ${pay / 100} €. Resto?`, `Price ${euro(price)}. You pay ${pay / 100} €. Change?`),
    ...choices(change, rng, nOpts(level), { min: 0, deltas: level === 1 ? [100, -100, 200, -200] : [50, -50, 100, -100, 5, -5, 10, -10], show: euro }),
    hint: t("Rechne vom Preis weiter bis zum Geldschein.", "Conta dal prezzo fino alla banconota.", "Count up from the price to the note."), solution: same(`${euro(pay)} − ${euro(price)} = ${euro(change)}`), params: { price, pay },
  };
});

const fraction = def("g3_fraction", B, t("Brüche", "Frazioni", "Fractions"), (level, rng) => {
  const pool = level === 1 ? [FRACS[0], FRACS[1]] : level === 2 ? [FRACS[2], FRACS[3]] : [FRACS[4], FRACS[5], FRACS[6]];
  const f = pickOne(rng, pool);
  return fractionSpec(rng, level, f, f.den * ri(rng, 1, level === 3 ? Math.floor(100 / f.den / 2) : 6));
});

const perimeter = def("g3_perimeter", B, t("Umfang", "Perimetro", "Perimeter"), (level, rng) => {
  if (level === 1) {
    const a = ri(rng, 2, 12);
    return {
      prompt: t(`Quadrat, Seite ${a} cm. Umfang?`, `Quadrato, lato ${a} cm. Perimetro?`, `Square, side ${a} cm. Perimeter?`), pic: { kind: "big", text: "🟦" },
      ...choices(4 * a, rng, 3, { min: 1, deltas: [a, -a, 2, -2, 2 * a, -2 * a], show: (n) => `${n} cm` }),
      hint: t("Alle 4 Seiten zusammen.", "Tutti e 4 i lati insieme.", "All 4 sides together."), solution: same(`${4 * a} cm`), params: { a },
    };
  }
  const a = ri(rng, 3, 15), b = ri(rng, 2, a - 1);
  if (level === 2) {
    return {
      prompt: t(`Rechteck ${a} cm × ${b} cm. Umfang?`, `Rettangolo ${a} cm × ${b} cm. Perimetro?`, `Rectangle ${a} cm × ${b} cm. Perimeter?`), pic: { kind: "big", text: "▭" },
      ...choices(2 * (a + b), rng, 4, { min: 1, deltas: [a, -a, b, -b, 2, -2, a + b, -(a + b)].filter((d) => d !== 0), show: (n) => `${n} cm` }),
      hint: t("Länge + Breite, mal 2.", "Lunghezza + larghezza, per 2.", "Length + width, times 2."), solution: same(`2 × (${a} + ${b}) = ${2 * (a + b)} cm`), params: { a, b },
    };
  }
  return {
    prompt: t(`Rechteck: Umfang ${2 * (a + b)} cm, Länge ${a} cm. Breite?`, `Rettangolo: perimetro ${2 * (a + b)} cm, lunghezza ${a} cm. Larghezza?`, `Rectangle: perimeter ${2 * (a + b)} cm, length ${a} cm. Width?`),
    ...choices(b, rng, 4, { min: 1, deltas: [1, -1, 2, -2, a, 3], show: (n) => `${n} cm` }),
    hint: t("Halbiere den Umfang, dann minus Länge.", "Dimezza il perimetro, poi togli la lunghezza.", "Halve the perimeter, then subtract the length."), solution: same(`${a + b} − ${a} = ${b} cm`), params: { a, b },
  };
});

const CATS = [
  { e: "🍎", de: "Äpfel", it: "mele", en: "apples" }, { e: "🍌", de: "Bananen", it: "banane", en: "bananas" },
  { e: "🍇", de: "Trauben", it: "uva", en: "grapes" }, { e: "🍓", de: "Erdbeeren", it: "fragole", en: "strawberries" },
];
const chart = def("g3_chart", B, t("Bilddiagramm", "Pittogramma", "Picture chart"), (level, rng) => {
  const cats = CATS.slice(0, 3), max = level === 1 ? 6 : 9;
  const counts = cats.map(() => ri(rng, 1, max));
  const picT = cats.map((c, i) => c.e.repeat(counts[i])).join("  |  ");
  const [i, j] = [ri(rng, 0, 2), ri(rng, 0, 1)];
  const k = j >= i ? j + 1 : j;
  if (level === 1) {
    return {
      prompt: t(`Wie viele ${cats[i].e}?`, `Quanti ${cats[i].e}?`, `How many ${cats[i].e}?`), say: t(`Wie viele ${cats[i].de}?`, `Quante ${cats[i].it}?`, `How many ${cats[i].en}?`), pic: { kind: "big", text: picT },
      ...choices(counts[i], rng, 3, { min: 0, max: 10, deltas: [1, -1, 2, -2] }),
      hint: t("Zähle genau.", "Conta bene.", "Count carefully."), solution: same(`${counts[i]}`), params: { n: counts[i] },
    };
  }
  if (level === 2) {
    const d = Math.abs(counts[i] - counts[k]);
    return {
      prompt: t(`Unterschied ${cats[i].e} und ${cats[k].e}?`, `Differenza tra ${cats[i].e} e ${cats[k].e}?`, `Difference ${cats[i].e} and ${cats[k].e}?`),
      say: t(`Wie viele mehr sind es bei ${cats[i].de} oder ${cats[k].de}? Wie groß ist der Unterschied?`, `Qual è la differenza tra ${cats[i].it} e ${cats[k].it}?`, `What is the difference between ${cats[i].en} and ${cats[k].en}?`),
      pic: { kind: "big", text: picT }, ...choices(d, rng, 4, { min: 0, max: 10, deltas: [1, -1, 2, -2, 3] }),
      hint: t("Minus: das Größere minus das Kleinere.", "Meno: il più grande meno il più piccolo.", "Minus: bigger minus smaller."), solution: same(`${d}`), params: { d },
    };
  }
  const tot = counts.reduce((s, x) => s + x, 0);
  return {
    prompt: t("Wie viele Früchte insgesamt?", "Quanti frutti in tutto?", "How many fruits in total?"), pic: { kind: "big", text: picT },
    ...choices(tot, rng, 4, { min: 0, deltas: [1, -1, 2, -2, 3, -3] }),
    hint: t("Alle zusammenzählen.", "Somma tutti.", "Add them all."), solution: same(`${counts.join(" + ")} = ${tot}`), params: { tot },
  };
});

const story = def("g3_story", B, t("Rechengeschichten", "Problemi", "Word problems"), (level, rng) => {
  if (level === 1) {
    const a = ri(rng, 100, 500), b = ri(rng, 20, 300);
    return rng() < 0.5 ? storyAdd(rng, 1, a, b, 1000) : storySub(rng, 1, a + b, b, 1000);
  }
  if (level === 2) {
    const n = ri(rng, 3, 9), k = ri(rng, 6, 12);
    return rng() < 0.5 ? storyMul(rng, 2, n, k) : storyDiv(rng, 2, n, k);
  }
  const a = ri(rng, 100, 500), b = ri(rng, 20, 300), c = ri(rng, 10, Math.min(150, a));
  return storyTwo(rng, 3, a, b, c, 1000);
});

const pattern = def("g3_pattern", B, t("Zahlenfolgen", "Serie di numeri", "Number patterns"), (level, rng) => {
  const step = pickOne(rng, level === 1 ? [10, 20, 50, 100] : level === 2 ? [25, 50, 100, 7, 8, 9, 12] : [15, 25, 75, 125, 250]);
  const desc = level > 1 && rng() < 0.4;
  const start = desc ? ri(rng, 4 * step, 1000) : ri(rng, 0, 1000 - 4 * step);
  const seq = Array.from({ length: 5 }, (_, i) => (desc ? start - i * step : start + i * step));
  const hole = level === 1 ? 4 : ri(rng, 1, 4), shown = seq.map((v, i) => (i === hole ? "❓" : String(v))).join(", ");
  return {
    prompt: t("Welche Zahl fehlt?", "Quale numero manca?", "Which number is missing?"),
    say: t(`Welche Zahl fehlt in: ${shown.replace("❓", "und")}`, `Quale numero manca: ${shown.replace("❓", "e")}`, `Which number is missing: ${shown.replace("❓", "and")}`),
    pic: { kind: "big", text: shown }, ...choices(seq[hole], rng, nOpts(level), { min: 0, max: 1000, deltas: [step, -step, 10, -10, 2 * step, -2 * step] }),
    hint: t(`Die Zahlen springen um ${step}.`, `I numeri saltano di ${step}.`, `The numbers jump by ${step}.`), solution: same(`${seq[hole]}`), params: { start, step },
  };
});

export const GRADE3_DEFS: ExerciseDef<ExerciseLevel>[] = [add, sub, times, divide, place, round, compare, units, time, money, fraction, perimeter, chart, story, pattern];
