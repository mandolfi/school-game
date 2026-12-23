// Matematica classe 4 (LehrplanPLUS Bayern, Mathematik 3/4): numeri fino a un milione, calcolo scritto,
// Überschlag, multipli e divisori, frazioni, grandezze, area, durate, caso. Testi brevi, lettura con 🔊.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import type { L } from "../math5/i18n.ts";
import { t } from "../math5/types.ts";
import {
  calcSpec, choiceStrings, choices, compareSpec, dec, def, fmt, fractionSpec, FRACS, pickOne, retry, ri, same,
  storyDiv, storyMul, storyMulAdd, storyPrice, nOpts,
} from "../primary/util.ts";

const B = "g4";
const MAXN = 1_000_000;

const add = def("g4_add", B, t("Plus", "Più", "Plus"), (level, rng) => {
  const [lo, hi] = level === 1 ? [1000, 9000] : level === 2 ? [10000, 90000] : [100000, 600000];
  const a = ri(rng, lo, hi), b = ri(rng, lo / 10, Math.min(level === 3 ? 390000 : hi, (level === 1 ? 9999 : level === 2 ? 99999 : MAXN - 1) - a));
  const unit = level === 1 ? 10 : level === 2 ? 100 : 1000;
  return calcSpec(4, a, "+", b, a + b, choices(a + b, rng, nOpts(level), { max: MAXN, deltas: [unit, -unit, 10 * unit, -10 * unit, 1, -1, 100, -100] }),
    t("Schriftlich: Stelle für Stelle, Übertrag nicht vergessen.", "In colonna, con il riporto.", "In columns, don't forget to carry."));
});

const sub = def("g4_sub", B, t("Minus", "Meno", "Minus"), (level, rng) => {
  const hi = level === 1 ? 9999 : level === 2 ? 99999 : 999999;
  const a = ri(rng, Math.floor(hi / 5), hi), b = ri(rng, 100, a - 50);
  const unit = level === 1 ? 10 : level === 2 ? 100 : 1000;
  return calcSpec(4, a, "−", b, a - b, choices(a - b, rng, nOpts(level), { max: MAXN, deltas: [unit, -unit, 10 * unit, -10 * unit, 1, -1, 100, -100] }),
    t("Schriftlich: Stelle für Stelle, entbündeln.", "In colonna, con il prestito.", "In columns, borrow when needed."));
});

const times = def("g4_times", B, t("Malnehmen", "Moltiplicare", "Multiplying"), (level, rng) => {
  let a: number, b: number;
  if (level === 1) { a = ri(rng, 101, 999); b = ri(rng, 2, 9); }
  else if (level === 2) { a = ri(rng, 12, 49); b = ri(rng, 11, 29); }
  else { a = ri(rng, 101, 499); b = ri(rng, 12, 49); }
  return calcSpec(4, a, "×", b, a * b, choices(a * b, rng, nOpts(level), { max: MAXN, deltas: [b, -b, 10, -10, 100, -100, 1000, -1000, a, -a].filter((d) => d !== 0) }),
    t("Zerlege eine Zahl: erst mal Zehner, dann mal Einer.", "Scomponi: prima le decine, poi le unità.", "Split a number: tens first, then ones."));
});

const divide = def("g4_divide", B, t("Teilen", "Dividere", "Dividing"), (level, rng) => {
  if (level === 1) {
    const d = ri(rng, 2, 9), q = ri(rng, 12, Math.floor(999 / d));
    return calcSpec(4, d * q, ":", d, q, choices(q, rng, 3, { min: 0, deltas: [1, -1, 10, -10, 2, -2] }),
      t("Teile Stelle für Stelle.", "Dividi cifra per cifra.", "Divide digit by digit."));
  }
  const d = ri(rng, 3, 9), q = level === 2 ? ri(rng, 15, 99) : ri(rng, 100, 900), r = ri(rng, 1, d - 1), n = d * q + r;
  const s = (x: number, y: number) => `${fmt(x)} R ${y}`;
  return {
    prompt: same(`${fmt(n)} : ${d} = ?`), say: t(`Wie viel ist ${n} geteilt durch ${d}? Mit Rest.`, `Quanto fa ${n} diviso ${d}? Con il resto.`, `What is ${n} divided by ${d}? With remainder.`),
    ...choiceStrings(s(q, r), [s(q, r === d - 1 ? r - 1 : r + 1), s(q + 1, r), s(q - 1, r), s(q + 10, r)], rng, 4),
    hint: t("Probe: Ergebnis mal Teiler plus Rest.", "Prova: risultato per divisore più resto.", "Check: result times divisor plus remainder."),
    solution: same(`${fmt(n)} : ${d} = ${fmt(q)} R ${r}`), params: { n, d },
  };
});

const POS = [
  { p: 1, de: "Einer", it: "unità", en: "ones" }, { p: 10, de: "Zehner", it: "decine", en: "tens" }, { p: 100, de: "Hunderter", it: "centinaia", en: "hundreds" },
  { p: 1000, de: "Tausender", it: "migliaia", en: "thousands" }, { p: 10000, de: "Zehntausender", it: "decine di migliaia", en: "ten thousands" },
  { p: 100000, de: "Hunderttausender", it: "centinaia di migliaia", en: "hundred thousands" },
];
const place = def("g4_place", B, t("Stellenwerte", "Valore posizionale", "Place value"), (level, rng) => {
  if (level === 1) {
    const n = ri(rng, 10000, 999999), pos = POS[ri(rng, 2, Math.min(5, String(n).length - 1))], dig = Math.floor(n / pos.p) % 10;
    const others = String(n).split("").map(Number);
    return {
      prompt: t(`Wie viele ${pos.de} hat ${fmt(n)}?`, `Quante ${pos.it} ha ${fmt(n)}?`, `How many ${pos.en} in ${fmt(n)}?`),
      say: t(`Welche Ziffer steht bei den ${pos.de} in ${n}?`, `Quale cifra sta nelle ${pos.it} in ${n}?`, `Which digit is in the ${pos.en} place of ${n}?`),
      ...choiceStrings(String(dig), [...others.map(String), "0", "5"], rng, 4),
      hint: t("Lies die Stellenwerttafel von rechts: E, Z, H, T …", "Leggi da destra: u, da, h, k …", "Read from the right: ones, tens, hundreds, thousands …"), solution: same(`${dig}`), params: { n, p: pos.p },
    };
  }
  if (level === 2) {
    const [t1, h, z, e] = [ri(rng, 1, 9), ri(rng, 0, 9), ri(rng, 0, 9), ri(rng, 0, 9)], n = t1 * 1000 + h * 100 + z * 10 + e;
    return {
      prompt: t(`${t1} T, ${h} H, ${z} Z, ${e} E = ?`, `${t1} k, ${h} h, ${z} da, ${e} u = ?`, `${t1} Th, ${h} H, ${z} T, ${e} O = ?`),
      say: t(`${t1} Tausender, ${h} Hunderter, ${z} Zehner, ${e} Einer. Welche Zahl ist das?`, `${t1} migliaia, ${h} centinaia, ${z} decine, ${e} unità. Che numero è?`, `${t1} thousands, ${h} hundreds, ${z} tens, ${e} ones. Which number?`),
      ...choices(n, rng, 4, { min: 1000, max: 9999, deltas: [10, -10, 100, -100, 1000, -1000, 1, -1] }),
      hint: t("T = Tausender, H = Hunderter, Z = Zehner, E = Einer.", "k = migliaia, h = centinaia, da = decine, u = unità.", "Th = thousands, H = hundreds, T = tens, O = ones."), solution: same(`${fmt(n)}`), params: { n },
    };
  }
  const x = pickOne(rng, [1000, 10000, 100000]), more = rng() < 0.5, base = ri(rng, 200000, 800000) + ri(rng, 0, 99) * 10, r = more ? base + x : base - x;
  return {
    prompt: more ? t(`${fmt(x)} mehr als ${fmt(base)}`, `${fmt(x)} in più di ${fmt(base)}`, `${fmt(x)} more than ${fmt(base)}`) : t(`${fmt(x)} weniger als ${fmt(base)}`, `${fmt(x)} in meno di ${fmt(base)}`, `${fmt(x)} less than ${fmt(base)}`),
    say: more ? t(`${x} mehr als ${base}`, `${x} in più di ${base}`, `${x} more than ${base}`) : t(`${x} weniger als ${base}`, `${x} in meno di ${base}`, `${x} less than ${base}`),
    ...choices(r, rng, 4, { min: 0, max: MAXN, deltas: [x * 10, -x * 10, x / 10, -x / 10, 2 * x, -2 * x] }),
    hint: t("Nur eine Stelle ändert sich.", "Cambia una sola cifra.", "Only one digit changes."), solution: same(fmt(r)), params: { base, x, more: more ? 1 : 0 },
  };
});

const PN: Record<number, L> = {
  10: t("Zehner", "decine", "tens"), 100: t("Hunderter", "centinaia", "hundreds"), 1000: t("Tausender", "migliaia", "thousands"),
  10000: t("Zehntausender", "decine di migliaia", "ten thousands"), 100000: t("Hunderttausender", "centinaia di migliaia", "hundred thousands"),
};
const round = def("g4_round", B, t("Runden", "Arrotondare", "Rounding"), (level, rng) => {
  const p = pickOne(rng, level === 1 ? [10, 100] : level === 2 ? [100, 1000] : [1000, 10000, 100000]);
  const n = level === 1 ? ri(rng, 1001, 9999) : level === 2 ? ri(rng, 10001, 99999) : ri(rng, 100001, 999999);
  const r = Math.round(n / p) * p, pn = PN[p];
  return {
    prompt: t(`Runde ${fmt(n)} auf ${pn.de}.`, `Arrotonda ${fmt(n)} alle ${pn.it}.`, `Round ${fmt(n)} to the nearest ${pn.en.replace(/s$/, "")}.`),
    say: t(`Runde ${n} auf ${pn.de}.`, `Arrotonda ${n} alle ${pn.it}.`, `Round ${n} to the nearest ${pn.en.replace(/s$/, "")}.`),
    ...choices(r, rng, nOpts(level), { min: 0, max: MAXN, deltas: [p, -p, 2 * p, -2 * p] }),
    hint: t("Schau auf die Ziffer rechts: ab 5 aufrunden.", "Guarda la cifra a destra: da 5 in su, in alto.", "Look at the digit to the right: 5 or more, round up."), solution: same(fmt(r)), params: { n, p },
  };
});

const lead = (n: number) => { const p = 10 ** (String(n).length - 1); return Math.round(n / p) * p; };
const estimate = def("g4_estimate", B, t("Überschlag", "Stima", "Estimating"), (level, rng) => {
  let a: number, b: number, op: "+" | "−" | "×", r: number;
  if (level === 1) { op = rng() < 0.5 ? "+" : "−"; a = ri(rng, 201, 899); b = ri(rng, 101, a - 50); r = op === "+" ? lead(a) + lead(b) : lead(a) - lead(b); }
  else if (level === 2) { op = "+"; a = ri(rng, 1001, 8999); b = ri(rng, 1001, 8999); r = lead(a) + lead(b); }
  else { op = "×"; a = ri(rng, 12, 98); b = ri(rng, 12, 98); r = lead(a) * lead(b); }
  const unit = op === "×" ? 100 : level === 1 ? 100 : 1000;
  return {
    prompt: t(`Überschlag: ${fmt(a)} ${op} ${fmt(b)} ≈ ?`, `Stima: ${fmt(a)} ${op} ${fmt(b)} ≈ ?`, `Estimate: ${fmt(a)} ${op} ${fmt(b)} ≈ ?`),
    say: t(`Überschlag: ${a} ${op === "+" ? "plus" : op === "−" ? "minus" : "mal"} ${b}. Runde zuerst.`, `Stima: ${a} ${op === "+" ? "più" : op === "−" ? "meno" : "per"} ${b}. Arrotonda prima.`, `Estimate: ${a} ${op === "+" ? "plus" : op === "−" ? "minus" : "times"} ${b}. Round first.`),
    ...choices(r, rng, nOpts(level), { min: 0, deltas: [unit, -unit, 2 * unit, -2 * unit, 10 * unit, -10 * unit] }),
    hint: t("Runde beide Zahlen auf die erste Ziffer, dann rechne.", "Arrotonda entrambi alla prima cifra, poi calcola.", "Round both to the first digit, then calculate."),
    solution: same(`${fmt(lead(a))} ${op} ${fmt(lead(b))} = ${fmt(r)}`), params: { a, b },
  };
});

const compare = def("g4_compare", B, t("Vergleichen", "Confrontare", "Compare"), (level, rng) => compareSpec(rng, level, 999999, 600000));

const U4 = [
  { big: "km", small: "m", f: 1000 }, { big: "m", small: "cm", f: 100 }, { big: "cm", small: "mm", f: 10 }, { big: "kg", small: "g", f: 1000 },
  { big: "t", small: "kg", f: 1000 }, { big: "l", small: "ml", f: 1000 }, { big: "h", small: "min", f: 60 }, { big: "min", small: "s", f: 60 },
];
const units = def("g4_units", B, t("Maßeinheiten", "Unità di misura", "Units"), (level, rng) => {
  if (level === 3) {
    const u = pickOne(rng, U4.filter((x) => x.f !== 60 && x.f !== 10)), k = ri(rng, 1, 9), frac = pickOne(rng, [0.5, 0.25, 0.75]);
    const v = k + frac, ans = Math.round(v * u.f);
    return {
      prompt: same(`${dec(v)} ${u.big} = ? ${u.small}`), say: t(`${dec(v)} ${u.big} sind wie viele ${u.small}?`, `${dec(v)} ${u.big} sono quanti ${u.small}?`, `${dec(v)} ${u.big} are how many ${u.small}?`),
      ...choices(ans, rng, 4, { min: 1, deltas: [u.f, -u.f, u.f / 10, -u.f / 10, 100, -100, 250, -250], show: (n) => `${fmt(n)} ${u.small}` }),
      hint: t(`1 ${u.big} = ${u.f} ${u.small}. Das Komma zeigt den Rest.`, `1 ${u.big} = ${u.f} ${u.small}. La virgola mostra il resto.`, `1 ${u.big} = ${u.f} ${u.small}. The comma shows the rest.`), solution: same(`${fmt(ans)} ${u.small}`), params: { v, f: u.f },
    };
  }
  const u = pickOne(rng, level === 1 ? U4.slice(0, 6) : U4), k = ri(rng, 2, 9);
  const e = level === 1 ? 0 : u.f === 60 ? ri(rng, 1, 5) * 10 : u.f === 10 ? ri(rng, 1, 9) : ri(rng, 1, 9) * (u.f / 10);
  const ans = k * u.f + e, left = e ? `${k} ${u.big} ${e} ${u.small}` : `${k} ${u.big}`;
  return {
    prompt: same(`${left} = ? ${u.small}`), say: t(`${left} sind wie viele ${u.small}?`, `${left} sono quanti ${u.small}?`, `${left} are how many ${u.small}?`),
    ...choices(ans, rng, nOpts(level), { min: 1, deltas: [u.f, -u.f, u.f / 10, -u.f / 10, 10, -10, 100, -100].filter((d) => Number.isInteger(d) && d !== 0), show: (n) => `${fmt(n)} ${u.small}` }),
    hint: t(`1 ${u.big} = ${u.f} ${u.small}`, `1 ${u.big} = ${u.f} ${u.small}`, `1 ${u.big} = ${u.f} ${u.small}`), solution: same(`${fmt(ans)} ${u.small}`), params: { k, e, f: u.f },
  };
});

const divisorsOf = (n: number) => { const r: number[] = []; for (let i = 2; i < n; i++) if (n % i === 0) r.push(i); return r; };
const factors = def("g4_factors", B, t("Vielfache und Teiler", "Multipli e divisori", "Multiples and divisors"), (level, rng) => {
  const kind = level === 1 ? "mult" : level === 2 ? pickOne(rng, ["mult", "div"]) : pickOne(rng, ["notdiv", "mult"]);
  const count = nOpts(level);
  if (kind === "mult") {
    const n = level === 1 ? ri(rng, 2, 5) : level === 2 ? ri(rng, 6, 9) : ri(rng, 11, 15), c = n * ri(rng, 2, 12);
    const wrongs = [-3, -2, -1, 1, 2, 3].map((d) => c + d).filter((x) => x % n !== 0 && x > 0).map(String);
    return {
      prompt: t(`Welche Zahl ist ein Vielfaches von ${n}?`, `Quale numero è un multiplo di ${n}?`, `Which number is a multiple of ${n}?`),
      ...choiceStrings(String(c), wrongs, rng, count), hint: t("Vielfache stehen in der Einmaleins-Reihe.", "I multipli stanno nella tabellina.", "Multiples are in the times table."), solution: same(`${c} = ${n} × ${c / n}`), params: { n, c },
    };
  }
  const N = pickOne(rng, [12, 18, 20, 24, 30, 36, 40, 48, 60]), divs = divisorsOf(N);
  const nonDivs = Array.from({ length: N - 3 }, (_, i) => i + 3).filter((x) => N % x !== 0);
  if (kind === "div") {
    const c = pickOne(rng, divs);
    return {
      prompt: t(`Welche Zahl ist ein Teiler von ${N}?`, `Quale numero è un divisore di ${N}?`, `Which number is a divisor of ${N}?`),
      ...choiceStrings(String(c), nonDivs.map(String), rng, count), hint: t("Ein Teiler geht ohne Rest auf.", "Un divisore divide senza resto.", "A divisor divides with no remainder."), solution: same(`${N} : ${c} = ${N / c}`), params: { N, c },
    };
  }
  const c = pickOne(rng, nonDivs);
  return {
    prompt: t(`Welche Zahl ist KEIN Teiler von ${N}?`, `Quale numero NON è un divisore di ${N}?`, `Which number is NOT a divisor of ${N}?`),
    ...choiceStrings(String(c), divs.map(String), rng, count), hint: t("Bleibt ein Rest, ist es kein Teiler.", "Se resta un resto, non è un divisore.", "If there is a remainder, it is not a divisor."), solution: same(`${N} : ${c} ≠ ganze Zahl`), params: { N, c },
  };
});

const fraction = def("g4_fraction", B, t("Brüche", "Frazioni", "Fractions"), (level, rng) => {
  if (level === 3) {
    const base = pickOne(rng, [{ n: 60, u: "min" }, { n: 100, u: "cm" }, { n: 1000, u: "g" }, { n: 1000, u: "ml" }]);
    const f = retry(() => pickOne(rng, FRACS), (x) => (base.n * x.num) % x.den === 0, FRACS[0]);
    const part = (base.n * f.num) / f.den, whole = base.u === "min" ? t("1 Stunde", "1 ora", "1 hour") : base.u === "cm" ? t("1 m", "1 m", "1 m") : base.u === "g" ? t("1 kg", "1 kg", "1 kg") : t("1 l", "1 l", "1 l");
    return {
      prompt: t(`${f.sym} von ${whole.de} = ? ${base.u}`, `${f.sym} di ${whole.it} = ? ${base.u}`, `${f.sym} of ${whole.en} = ? ${base.u}`),
      say: t(`Wie viel ist ${f.de} von ${whole.de}? Antwort in ${base.u}.`, `Quanto è ${f.it} di ${whole.it}? Risposta in ${base.u}.`, `What is ${f.en} of ${whole.en}? Answer in ${base.u}.`),
      ...choices(part, rng, 4, { min: 1, deltas: [base.n / f.den, -base.n / f.den, 10, -10, 5, -5, 50, -50].filter((d) => Number.isInteger(d) && d !== 0), show: (n) => `${fmt(n)} ${base.u}` }),
      hint: t(`Teile durch ${f.den}${f.num > 1 ? `, mal ${f.num}` : ""}.`, `Dividi per ${f.den}${f.num > 1 ? `, per ${f.num}` : ""}.`, `Divide by ${f.den}${f.num > 1 ? `, times ${f.num}` : ""}.`), solution: same(`${fmt(part)} ${base.u}`), params: { num: f.num, den: f.den },
    };
  }
  const f = pickOne(rng, level === 1 ? FRACS.slice(0, 4) : FRACS.slice(2));
  return fractionSpec(rng, level, f, f.den * ri(rng, 2, Math.floor((level === 1 ? 60 : 200) / f.den)));
});

const area = def("g4_area", B, t("Fläche", "Area", "Area"), (level, rng) => {
  if (level === 1) {
    const a = ri(rng, 3, 12), b = ri(rng, 2, a);
    return {
      prompt: t(`Rechteck ${a} cm × ${b} cm. Fläche?`, `Rettangolo ${a} cm × ${b} cm. Area?`, `Rectangle ${a} cm × ${b} cm. Area?`), pic: { kind: "big", text: "▭" },
      ...choices(a * b, rng, 3, { min: 1, deltas: [a, -a, b, -b, 2 * (a + b) - a * b, 10, -10].filter((d) => d !== 0), show: (n) => `${n} cm²` }),
      hint: t("Länge mal Breite.", "Lunghezza per larghezza.", "Length times width."), solution: same(`${a} × ${b} = ${a * b} cm²`), params: { a, b },
    };
  }
  const a = ri(rng, 6, level === 2 ? 30 : 20), b = ri(rng, 3, level === 2 ? 20 : 12);
  if (level === 2) {
    const perim = rng() < 0.5;
    return {
      prompt: perim ? t(`Rechteck ${a} m × ${b} m. Umfang?`, `Rettangolo ${a} m × ${b} m. Perimetro?`, `Rectangle ${a} m × ${b} m. Perimeter?`) : t(`Rechteck ${a} m × ${b} m. Fläche?`, `Rettangolo ${a} m × ${b} m. Area?`, `Rectangle ${a} m × ${b} m. Area?`),
      ...choices(perim ? 2 * (a + b) : a * b, rng, 4, { min: 1, deltas: [a, -a, b, -b, 2, -2, 10, -10], show: (n) => `${n} ${perim ? "m" : "m²"}` }),
      hint: perim ? t("Alle Seiten zusammen.", "Tutti i lati insieme.", "All sides together.") : t("Länge mal Breite.", "Lunghezza per larghezza.", "Length times width."),
      solution: same(perim ? `${2 * (a + b)} m` : `${a * b} m²`), params: { a, b, perim: perim ? 1 : 0 },
    };
  }
  return {
    prompt: t(`Rechteck: Fläche ${a * b} cm², Länge ${a} cm. Breite?`, `Rettangolo: area ${a * b} cm², lunghezza ${a} cm. Larghezza?`, `Rectangle: area ${a * b} cm², length ${a} cm. Width?`),
    ...choices(b, rng, 4, { min: 1, deltas: [1, -1, 2, -2, 3, -3], show: (n) => `${n} cm` }),
    hint: t("Teile die Fläche durch die Länge.", "Dividi l'area per la lunghezza.", "Divide the area by the length."), solution: same(`${a * b} : ${a} = ${b} cm`), params: { a, b },
  };
});

const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
const time = def("g4_time", B, t("Zeit", "Tempo", "Time"), (level, rng) => {
  if (level === 1) {
    const s = ri(rng, 6, 15) * 60 + ri(rng, 0, 11) * 5, d = ri(rng, 4, 20) * 5 + 60, e = s + d;
    return {
      prompt: t(`Von ${hhmm(s)} bis ${hhmm(e)} Uhr. Wie viele Minuten?`, `Dalle ${hhmm(s)} alle ${hhmm(e)}. Quanti minuti?`, `From ${hhmm(s)} to ${hhmm(e)}. How many minutes?`),
      ...choices(d, rng, 3, { min: 5, deltas: [10, -10, 60, -60, 5, -5, 20, -20], show: (n) => `${n} min` }),
      hint: t("Erst bis zur vollen Stunde, dann weiter.", "Prima fino all'ora piena, poi avanti.", "First to the full hour, then on."), solution: same(`${d} min`), params: { s, e },
    };
  }
  const s = ri(rng, 6, 15) * 60 + ri(rng, 0, 11) * 5, d = level === 2 ? ri(rng, 1, 3) * 60 + ri(rng, 1, 11) * 5 : ri(rng, 2, 6) * 60 + ri(rng, 1, 11) * 5, e = s + d;
  return {
    prompt: t(`Start ${hhmm(s)} Uhr, Dauer ${Math.floor(d / 60)} Std. ${d % 60} Min. Ende?`, `Inizio ${hhmm(s)}, durata ${Math.floor(d / 60)} h ${d % 60} min. Fine?`, `Start ${hhmm(s)}, duration ${Math.floor(d / 60)} h ${d % 60} min. End?`),
    ...choices(e, rng, 4, { min: 0, deltas: [10, -10, 60, -60, 5, -5, 20, -20], show: hhmm }),
    hint: t("Addiere erst die Stunden, dann die Minuten.", "Aggiungi prima le ore, poi i minuti.", "Add the hours first, then the minutes."), solution: same(`${hhmm(e)}`), params: { s, d },
  };
});

const CERTAIN: L[] = [t("sicher", "sicuro", "certain"), t("möglich", "possibile", "possible"), t("unmöglich", "impossibile", "impossible")];
const chance = def("g4_chance", B, t("Zufall", "Caso", "Chance"), (level, rng) => {
  if (level === 1) {
    const k = ri(rng, 0, 2), colors = [{ e: "🔴", de: "rot", it: "rosso", en: "red" }, { e: "🔵", de: "blau", it: "blu", en: "blue" }];
    const [c1, c2] = colors;
    const wheel = k === 0 ? `${c1.e}${c1.e}${c1.e}${c1.e}` : k === 1 ? `${c1.e}${c2.e}${c1.e}${c2.e}` : `${c2.e}${c2.e}${c2.e}${c2.e}`;
    const prompt = t(`Das Glücksrad zeigt rot. Ist das …?`, `La ruota si ferma sul rosso. È …?`, `The wheel lands on red. Is that …?`);
    // k=0 tutto rosso → sicuro; k=1 misto → possibile; k=2 tutto blu → impossibile
    return { prompt, say: prompt, pic: { kind: "big", text: wheel }, optionsL: CERTAIN, answer: k, hint: t("Schau, welche Farben auf dem Rad sind.", "Guarda quali colori ci sono sulla ruota.", "Look at which colours are on the wheel."), solution: CERTAIN[k], params: { k } };
  }
  if (level === 2) {
    const a = ri(rng, 2, 6), b = ri(rng, 2, 6), n = a * b;
    return {
      prompt: t(`${a} T-Shirts und ${b} Hosen. Wie viele Outfits?`, `${a} magliette e ${b} pantaloni. Quanti vestiti diversi?`, `${a} T-shirts and ${b} trousers. How many outfits?`), pic: { kind: "big", text: "👕 × 👖" },
      ...choices(n, rng, 4, { min: 2, deltas: [a, -a, b, -b, 1, -1, a + b - n].filter((d) => d !== 0) }),
      hint: t("Jedes T-Shirt passt zu jeder Hose: mal.", "Ogni maglietta va con ogni pantalone: per.", "Every T-shirt goes with every trouser: times."), solution: same(`${a} × ${b} = ${n}`), params: { a, b },
    };
  }
  const a = ri(rng, 2, 4), b = ri(rng, 2, 4), c = ri(rng, 2, 3), n = a * b * c;
  return {
    prompt: t(`${a} Eissorten, ${b} Soßen, ${c} Streusel. Wie viele Eisbecher?`, `${a} gusti, ${b} salse, ${c} codette. Quante coppe diverse?`, `${a} flavours, ${b} sauces, ${c} sprinkles. How many sundaes?`), pic: { kind: "big", text: "🍨" },
    ...choices(n, rng, 4, { min: 2, deltas: [a, -a, b * c, -(b * c), a + b + c - n, 1, -1].filter((d) => d !== 0) }),
    hint: t("Mal rechnen: erst zwei, dann mal die dritte.", "Moltiplica: prima due, poi la terza.", "Multiply: first two, then the third."), solution: same(`${a} × ${b} × ${c} = ${n}`), params: { a, b, c },
  };
});

const story = def("g4_story", B, t("Rechengeschichten", "Problemi", "Word problems"), (level, rng) => {
  if (level === 1) {
    const n = ri(rng, 3, 12), k = ri(rng, 12, 120);
    return rng() < 0.5 ? storyMul(rng, 1, n, k) : storyDiv(rng, 1, n, ri(rng, 12, 90));
  }
  if (level === 2) return storyPrice(rng, 2, ri(rng, 4, 40) * 5, ri(rng, 3, 9));
  return storyMulAdd(rng, 3, ri(rng, 3, 9), ri(rng, 12, 60), ri(rng, 5, 50));
});

export const GRADE4_DEFS: ExerciseDef<ExerciseLevel>[] = [add, sub, times, divide, place, round, estimate, compare, units, factors, fraction, area, time, chance, story];
