// Matematica classe 6 Gymnasium (LehrplanPLUS Bayern): Rationale Zahlen (Brüche, Dezimalzahlen),
// Prozentrechnung und Daten, Flächeninhalt und Volumen. Livelli: 1 base, 2 standard, 3 sfida.
import { def, choiceEx, numEx, same, t, ri, pick, d, m, round, lcm, reduce, fracText, type ExerciseDef, type ExerciseLevel, type Rng } from "./util.ts";

const B1 = "6.1"; // Rationale Zahlen
const B2 = "6.2"; // Flächeninhalt und Volumen
const B3 = "6.3"; // Prozentrechnung, Daten und Diagramme

/** Una frazione n/d non riducibile con denominatore d (n < d). */
function properFrac(rng: Rng, dens: number[]): [number, number] {
  for (;;) {
    const den = pick(rng, dens);
    const n = ri(rng, 1, den - 1);
    if (reduce(n, den)[1] === den) return [n, den];
  }
}

const simplify = def("g6_frac_simplify", B1, t("Brüche kürzen", "Semplificare frazioni", "Simplifying fractions"), (level, rng) => {
  const [n, den] = properFrac(rng, level === 1 ? [3, 4, 5, 6] : level === 2 ? [7, 8, 9, 10, 11, 12] : [13, 14, 15, 16, 17, 18, 19]);
  const k = level === 1 ? ri(rng, 2, 3) : level === 2 ? ri(rng, 2, 6) : ri(rng, 3, 9);
  const a = n * k, b = den * k;
  const okTxt = `${n}/${den}`;
  return choiceEx({
    type: "g6_frac_simplify", block: B1, level, params: { a, b, n, den },
    prompt: t(`Kürze ${a}/${b} so weit wie möglich.`, `Semplifica ${a}/${b} il più possibile.`, `Reduce ${a}/${b} as far as possible.`),
    correct: okTxt,
    wrong: [
      { text: `${a}/${b}` },
      { text: `${n + 1}/${den}` }, { text: `${n}/${den + 1}` }, { text: `${den}/${n}` },
    ],
    hint: t("Teile Zähler und Nenner durch dieselbe Zahl (den ggT).", "Dividi numeratore e denominatore per lo stesso numero (il MCD).", "Divide numerator and denominator by the same number (the GCD)."),
    solution: [same(`${a}/${b} = ${a / k}·${k} / ${den}·${k} = ${n}/${den}`)],
  }, rng);
});

const compare = def("g6_frac_compare", B1, t("Brüche vergleichen", "Confrontare frazioni", "Comparing fractions"), (level, rng) => {
  let a: [number, number], b: [number, number];
  do {
    if (level === 1) { const den = ri(rng, 3, 12); a = [ri(rng, 1, den - 1), den]; b = [ri(rng, 1, den - 1), den]; }
    else if (level === 2) { const n = ri(rng, 1, 5); a = [n, ri(rng, n + 1, 12)]; b = [n, ri(rng, n + 1, 12)]; }
    else { a = [ri(rng, 1, 9), ri(rng, 2, 12)]; b = [ri(rng, 1, 9), ri(rng, 2, 12)]; }
  } while (a[0] >= a[1] || b[0] >= b[1] || a[0] * b[1] === b[0] * a[1]);
  const bigger = a[0] * b[1] > b[0] * a[1] ? a : b;
  const ask = rng() < 0.5;
  const correct = ask ? bigger : (bigger === a ? b : a);
  const other = correct === a ? b : a;
  return choiceEx({
    type: "g6_frac_compare", block: B1, level, params: { an: a[0], ad: a[1], bn: b[0], bd: b[1], bigger: ask ? 1 : 0 },
    prompt: ask ? t(`Welcher Bruch ist größer: ${a[0]}/${a[1]} oder ${b[0]}/${b[1]}?`, `Quale frazione è più grande: ${a[0]}/${a[1]} o ${b[0]}/${b[1]}?`, `Which fraction is bigger: ${a[0]}/${a[1]} or ${b[0]}/${b[1]}?`)
      : t(`Welcher Bruch ist kleiner: ${a[0]}/${a[1]} oder ${b[0]}/${b[1]}?`, `Quale frazione è più piccola: ${a[0]}/${a[1]} o ${b[0]}/${b[1]}?`, `Which fraction is smaller: ${a[0]}/${a[1]} or ${b[0]}/${b[1]}?`),
    correct: `${correct[0]}/${correct[1]}`,
    wrong: [{ text: `${other[0]}/${other[1]}` }],
    hint: t("Bringe beide Brüche auf denselben Nenner (oder denselben Zähler).", "Porta le frazioni allo stesso denominatore (o stesso numeratore).", "Bring both fractions to the same denominator (or numerator)."),
    solution: [same(`${a[0]}/${a[1]} = ${a[0] * b[1]}/${a[1] * b[1]},  ${b[0]}/${b[1]} = ${b[0] * a[1]}/${a[1] * b[1]}`)],
  }, rng, 2);
});

const addsub = def("g6_frac_addsub", B1, t("Brüche addieren und subtrahieren", "Somma e differenza di frazioni", "Adding and subtracting fractions"), (level, rng) => {
  let [n1, d1] = properFrac(rng, level === 1 ? [4, 5, 6, 8, 10] : [2, 3, 4, 5, 6]);
  let n2: number, d2: number;
  if (level === 1) { d2 = d1; n2 = ri(rng, 1, d1 - 1); }
  else if (level === 2) { const k = ri(rng, 2, 4); d2 = d1 * k; n2 = ri(rng, 1, d2 - 1); }
  else { d2 = pick(rng, [3, 4, 5, 6, 8, 9].filter((x) => x !== d1)); n2 = ri(rng, 1, d2 - 1); }
  const plus = level === 1 ? rng() < 0.5 : rng() < 0.6;
  const L = lcm(d1, d2);
  let a = n1 * (L / d1), b = n2 * (L / d2);
  if (!plus && a < b) { [n1, d1, n2, d2] = [n2, d2, n1, d1]; [a, b] = [b, a]; }
  if (!plus && a === b) { a += L / d1; n1 += 1; }
  const res = plus ? a + b : a - b;
  const sign = plus ? "+" : "−";
  return choiceEx({
    type: "g6_frac_addsub", block: B1, level, params: { n1, d1, n2, d2, plus: plus ? 1 : 0 },
    prompt: same(`${n1}/${d1} ${sign} ${n2}/${d2} = ?`),
    correct: fracText(res, L),
    wrong: [
      { text: fracText(plus ? n1 + n2 : n1 - n2, d1 + (d1 === d2 ? 0 : d2)) === fracText(res, L) ? `${res + 1}/${L}` : fracText(plus ? n1 + n2 : Math.abs(n1 - n2), plus ? d1 + d2 : d1 + d2) },
      { text: fracText(res + 1, L) }, { text: fracText(res, L + 1) }, { text: fracText(Math.max(res - 1, 1), L) },
    ],
    hint: t("Erst gleichnamig machen (Hauptnenner), dann nur die Zähler addieren oder subtrahieren.", "Prima denominatore comune, poi somma o sottrai solo i numeratori.", "First find a common denominator, then add or subtract only the numerators."),
    solution: [same(`${n1}/${d1} = ${a}/${L},  ${n2}/${d2} = ${b}/${L}`), same(`${a}/${L} ${sign} ${b}/${L} = ${res}/${L} = ${fracText(res, L)}`)],
  }, rng);
});

const muldiv = def("g6_frac_muldiv", B1, t("Brüche multiplizieren und dividieren", "Moltiplicare e dividere frazioni", "Multiplying and dividing fractions"), (level, rng) => {
  const dens = level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 7, 8];
  const [n1, d1] = properFrac(rng, dens), [n2, d2] = properFrac(rng, dens);
  const div = level === 3 || (level === 2 && rng() < 0.5);
  const rn = div ? n1 * d2 : n1 * n2, rd = div ? d1 * n2 : d1 * d2;
  const op = div ? ":" : "·";
  return choiceEx({
    type: "g6_frac_muldiv", block: B1, level, params: { n1, d1, n2, d2, div: div ? 1 : 0 },
    prompt: same(`${n1}/${d1} ${op} ${n2}/${d2} = ?`),
    correct: fracText(rn, rd),
    wrong: [
      { text: div ? fracText(n1 * n2, d1 * d2) : fracText(n1 * d2, d1 * n2) },
      { text: fracText(n1 + n2, d1 + d2) }, { text: fracText(rn + 1, rd) }, { text: fracText(rn, rd + 1) },
    ],
    hint: div ? t("Dividieren heißt: mit dem Kehrbruch multiplizieren.", "Dividere significa moltiplicare per la frazione inversa.", "Dividing means multiplying by the reciprocal.")
      : t("Zähler mal Zähler, Nenner mal Nenner – dann kürzen.", "Numeratore per numeratore, denominatore per denominatore, poi semplifica.", "Numerator times numerator, denominator times denominator, then reduce."),
    solution: [same(div ? `${n1}/${d1} · ${d2}/${n2} = ${rn}/${rd}` : `${n1}·${n2} / ${d1}·${d2} = ${rn}/${rd}`), same(`= ${fracText(rn, rd)}`)],
  }, rng);
});

const fracOf = def("g6_frac_of", B1, t("Bruchteil einer Größe", "Frazione di una quantità", "Fraction of a quantity"), (level, rng) => {
  const [n, den] = properFrac(rng, level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8, 10]);
  const whole = den * (level === 1 ? ri(rng, 2, 12) : ri(rng, 3, 25));
  const unit = pick(rng, ["€", "kg", "m", "l"]);
  const r = (whole / den) * n;
  return numEx({
    type: "g6_frac_of", block: B1, level, params: { n, den, whole }, unit,
    prompt: t(`Berechne ${n}/${den} von ${whole} ${unit}.`, `Calcola ${n}/${den} di ${whole} ${unit}.`, `Work out ${n}/${den} of ${whole} ${unit}.`),
    answer: r,
    traps: [{ value: (whole / den), tag: "generic" }, { value: whole * n, tag: "generic" }],
    hint: t("Teile durch den Nenner, dann mal den Zähler.", "Dividi per il denominatore, poi moltiplica per il numeratore.", "Divide by the denominator, then multiply by the numerator."),
    solution: [same(`${whole} : ${den} = ${whole / den}`), same(`${whole / den} · ${n} = ${r}`)],
  });
});

const fracToDec = def("g6_frac_to_dec", B1, t("Bruch ↔ Dezimalzahl", "Frazione ↔ decimale", "Fraction ↔ decimal"), (level, rng) => {
  const dens = level === 1 ? [2, 4, 5, 10] : level === 2 ? [4, 5, 8, 10, 20, 25] : [8, 16, 20, 25, 40, 50];
  const den = pick(rng, dens);
  const n = ri(rng, 1, den * (level === 3 ? 2 : 1) - 1);
  const v = n / den;
  return numEx({
    type: "g6_frac_to_dec", block: B1, level, params: { n, den },
    prompt: t(`Schreibe ${n}/${den} als Dezimalzahl.`, `Scrivi ${n}/${den} come numero decimale.`, `Write ${n}/${den} as a decimal.`),
    answer: v,
    hint: t("Erweitere auf Nenner 10, 100 oder 1000 – oder rechne Zähler : Nenner.", "Amplia a denominatore 10, 100 o 1000 – oppure calcola numeratore : denominatore.", "Extend to denominator 10, 100 or 1000 – or divide numerator by denominator."),
    solution: [same(`${n} : ${den} = ${d(v)}`)],
  });
});

const decAddSub = def("g6_dec_addsub", B1, t("Dezimalzahlen addieren/subtrahieren", "Somma e differenza di decimali", "Adding/subtracting decimals"), (level, rng) => {
  const dec = level === 1 ? 1 : level === 2 ? 2 : 3;
  const f = 10 ** dec;
  const a = ri(rng, 10, level === 3 ? 9999 : 999) / f, b = ri(rng, 10, level === 3 ? 9999 : 999) / f;
  const plus = rng() < 0.5;
  const [x, y] = plus || a >= b ? [a, b] : [b, a];
  const r = plus ? x + y : x - y;
  return numEx({
    type: "g6_dec_addsub", block: B1, level, params: { a: x, b: y, plus: plus ? 1 : 0 },
    prompt: same(`${d(x)} ${plus ? "+" : "−"} ${d(y)} = ?`), answer: r,
    hint: t("Schreibe Komma unter Komma und rechne stellenweise.", "Incolonna virgola sotto virgola e calcola cifra per cifra.", "Line up the decimal points and calculate digit by digit."),
    solution: [same(`${d(x)} ${plus ? "+" : "−"} ${d(y)} = ${d(r)}`)],
  });
});

const decMulDiv = def("g6_dec_muldiv", B1, t("Dezimalzahlen multiplizieren/dividieren", "Moltiplicare e dividere decimali", "Multiplying/dividing decimals"), (level, rng) => {
  const mul = level === 1 ? rng() < 0.7 : rng() < 0.5;
  if (mul) {
    const a = level === 1 ? ri(rng, 2, 9) / 10 : ri(rng, 12, 99) / 10;
    const b = level === 3 ? ri(rng, 12, 99) / 10 : ri(rng, 2, 9);
    return numEx({
      type: "g6_dec_muldiv", block: B1, level, params: { a, b, mul: 1 },
      prompt: same(`${d(a)} · ${d(b)} = ?`), answer: a * b,
      traps: [{ value: (a * b) / 10, tag: "generic" }, { value: a * b * 10, tag: "generic" }],
      hint: t("Rechne ohne Komma und setze es am Ende wieder: so viele Nachkommastellen wie beide Faktoren zusammen.", "Calcola senza virgola e rimettila alla fine: tante cifre decimali quante ne hanno i fattori insieme.", "Multiply without the comma, then put it back: as many decimal places as both factors together."),
      solution: [same(`${Math.round(a * 10)} · ${Math.round(b * (level === 3 ? 10 : 1))} → ${d(a * b)}`)],
    });
  }
  const q = level === 1 ? ri(rng, 2, 9) / 10 : ri(rng, 12, 99) / 10;
  const dv = level === 3 ? ri(rng, 2, 9) / 10 : ri(rng, 2, 9);
  const a = round(q * dv);
  return numEx({
    type: "g6_dec_muldiv", block: B1, level, params: { a, b: dv, mul: 0 },
    prompt: same(`${d(a)} : ${d(dv)} = ?`), answer: q,
    hint: t("Verschiebe bei beiden Zahlen das Komma gleich weit, bis der Teiler ganz ist.", "Sposta la virgola di entrambi i numeri nello stesso modo finché il divisore è intero.", "Shift the comma in both numbers equally until the divisor is whole."),
    solution: [same(`${d(a)} : ${d(dv)} = ${d(q)}`)],
  });
});

const negRational = def("g6_neg_rational", B1, t("Rationale Zahlen mit Vorzeichen", "Razionali con segno", "Rational numbers with signs"), (level, rng) => {
  const dec = level === 1 ? 0 : 1;
  const f = 10 ** dec;
  const a = ri(rng, 1, 30) / f * (rng() < 0.5 ? -1 : 1), b = ri(rng, 1, 30) / f * (rng() < 0.5 ? -1 : 1);
  const op = level === 3 ? pick(rng, ["·", ":"] as const) : pick(rng, ["+", "−"] as const);
  const bb = op === ":" ? (ri(rng, 2, 6) * (b < 0 ? -1 : 1)) : b;
  const aa = op === ":" ? round(bb * ri(rng, 2, 9) * (a < 0 ? -1 : 1)) : a;
  const r = op === "+" ? aa + bb : op === "−" ? aa - bb : op === "·" ? aa * bb : aa / bb;
  const par = (v: number) => (v < 0 ? `(${m(v)})` : m(v));
  return numEx({
    type: "g6_neg_rational", block: B1, level, params: { a: aa, b: bb, op },
    prompt: same(`${m(aa)} ${op} ${par(bb)} = ?`), answer: r,
    traps: [{ value: op === "−" ? aa + bb : -r, tag: "sign-bracket" }],
    hint: t("Minus minus wird Plus; gleiche Vorzeichen: Ergebnis positiv, verschiedene: negativ (bei · und :).", "Meno per meno diventa più; segni uguali: risultato positivo, diversi: negativo (per · e :).", "Minus minus becomes plus; same signs: positive result, different signs: negative (for · and :)."),
    solution: [same(`${m(aa)} ${op} ${par(bb)} = ${m(r)}`)],
  });
});

const decRound = def("g6_dec_round", B1, t("Dezimalzahlen runden", "Arrotondare decimali", "Rounding decimals"), (level, rng) => {
  const places = level === 1 ? 1 : level === 2 ? 2 : pick(rng, [1, 2, 3]);
  const x = ri(rng, 1000, 99999) / 1000;
  const r = Math.round(x * 10 ** places) / 10 ** places;
  const name = ["Zehntel", "Hundertstel", "Tausendstel"][places - 1];
  const nameIt = ["decimi", "centesimi", "millesimi"][places - 1];
  const nameEn = ["tenths", "hundredths", "thousandths"][places - 1];
  return numEx({
    type: "g6_dec_round", block: B1, level, params: { x, places },
    prompt: t(`Runde ${d(x)} auf ${name}.`, `Arrotonda ${d(x)} ai ${nameIt}.`, `Round ${d(x)} to the nearest ${nameEn.replace(/s$/, "")}.`),
    answer: r,
    hint: t("Schau auf die nächste Stelle: 0–4 abrunden, 5–9 aufrunden.", "Guarda la cifra successiva: 0–4 per difetto, 5–9 per eccesso.", "Look at the next digit: 0–4 round down, 5–9 round up."),
    solution: [same(`${d(x)} ≈ ${d(r)}`)],
  });
});

// ---------------------------------------------------------------- Flächen und Volumen
const areaShapes = def("g6_area", B2, t("Fläche: Parallelogramm, Dreieck, Trapez", "Area: parallelogramma, triangolo, trapezio", "Area: parallelogram, triangle, trapezium"), (level, rng) => {
  const kind = level === 1 ? pick(rng, ["para", "tri"] as const) : pick(rng, ["para", "tri", "trap"] as const);
  const s = level === 3 ? 0.5 : 1;
  if (kind === "para") {
    const g = ri(rng, 3, 20) * s * 2, h = ri(rng, 2, 15), side = h + ri(rng, 1, 5);
    return numEx({
      type: "g6_area", block: B2, level, params: { kind, g, h }, unit: "cm²",
      prompt: t(`Ein Parallelogramm hat die Grundseite g = ${d(g)} cm, die Höhe h = ${h} cm und die Nachbarseite ${side} cm. Wie groß ist der Flächeninhalt?`,
        `Un parallelogramma ha base g = ${d(g)} cm, altezza h = ${h} cm e lato obliquo ${side} cm. Quanto vale l'area?`,
        `A parallelogram has base g = ${d(g)} cm, height h = ${h} cm and slanted side ${side} cm. What is its area?`),
      answer: g * h, traps: [{ value: g * side, tag: "area-perimeter" }],
      hint: t("A = g · h (Höhe, nicht die schräge Seite).", "A = g · h (l'altezza, non il lato obliquo).", "A = g · h (the height, not the slanted side)."),
      solution: [same(`A = ${d(g)} · ${h} = ${d(g * h)} cm²`)],
    });
  }
  if (kind === "tri") {
    const g = ri(rng, 3, 20) * 2 * s, h = ri(rng, 2, 15);
    return numEx({
      type: "g6_area", block: B2, level, params: { kind, g, h }, unit: "cm²",
      prompt: t(`Ein Dreieck hat die Grundseite g = ${d(g)} cm und die zugehörige Höhe h = ${h} cm. Wie groß ist der Flächeninhalt?`,
        `Un triangolo ha base g = ${d(g)} cm e altezza relativa h = ${h} cm. Quanto vale l'area?`,
        `A triangle has base g = ${d(g)} cm and corresponding height h = ${h} cm. What is its area?`),
      answer: (g * h) / 2, traps: [{ value: g * h, tag: "generic" }],
      hint: t("A = g · h : 2", "A = g · h : 2", "A = g · h : 2"),
      solution: [same(`A = ${d(g)} · ${h} : 2 = ${d((g * h) / 2)} cm²`)],
    });
  }
  const a = ri(rng, 4, 14), c = ri(rng, 2, a - 1), h = ri(rng, 2, 12) * 2;
  return numEx({
    type: "g6_area", block: B2, level, params: { kind, a, c, h }, unit: "cm²",
    prompt: t(`Ein Trapez hat die parallelen Seiten a = ${a} cm und c = ${c} cm und die Höhe h = ${h} cm. Wie groß ist der Flächeninhalt?`,
      `Un trapezio ha i lati paralleli a = ${a} cm e c = ${c} cm e altezza h = ${h} cm. Quanto vale l'area?`,
      `A trapezium has parallel sides a = ${a} cm and c = ${c} cm and height h = ${h} cm. What is its area?`),
    answer: ((a + c) * h) / 2, traps: [{ value: a * h, tag: "generic" }],
    hint: t("A = (a + c) · h : 2", "A = (a + c) · h : 2", "A = (a + c) · h : 2"),
    solution: [same(`A = (${a} + ${c}) · ${h} : 2 = ${((a + c) * h) / 2} cm²`)],
  });
});

const volume = def("g6_volume", B2, t("Volumen Quader und Liter", "Volume del parallelepipedo e litri", "Cuboid volume and litres"), (level, rng) => {
  const a = ri(rng, 2, level === 1 ? 8 : 20), b = ri(rng, 2, level === 1 ? 8 : 15), c = ri(rng, 2, level === 1 ? 8 : 12);
  if (level < 3) {
    return numEx({
      type: "g6_volume", block: B2, level, params: { a, b, c }, unit: "cm³",
      prompt: t(`Ein Quader ist ${a} cm lang, ${b} cm breit und ${c} cm hoch. Berechne das Volumen.`, `Un parallelepipedo è lungo ${a} cm, largo ${b} cm e alto ${c} cm. Calcola il volume.`, `A cuboid is ${a} cm long, ${b} cm wide and ${c} cm high. Work out its volume.`),
      answer: a * b * c, traps: [{ value: 2 * (a * b + a * c + b * c), tag: "cuboid-double-count" }],
      hint: t("V = a · b · c", "V = a · b · c", "V = a · b · c"),
      solution: [same(`V = ${a} · ${b} · ${c} = ${a * b * c} cm³`)],
    });
  }
  const aa = ri(rng, 5, 10) * 10, bb = ri(rng, 4, 10) * 5, cc = ri(rng, 4, 10) * 5; // dm-friendly, in cm
  const litres = (aa * bb * cc) / 1000;
  return numEx({
    type: "g6_volume", block: B2, level, params: { a: aa, b: bb, c: cc }, unit: "l",
    prompt: t(`Ein Aquarium ist ${aa} cm lang, ${bb} cm breit und ${cc} cm hoch. Wie viele Liter passen hinein? (1 l = 1000 cm³)`, `Un acquario è lungo ${aa} cm, largo ${bb} cm e alto ${cc} cm. Quanti litri contiene? (1 l = 1000 cm³)`, `An aquarium is ${aa} cm long, ${bb} cm wide and ${cc} cm high. How many litres does it hold? (1 l = 1000 cm³)`),
    answer: litres, traps: [{ value: aa * bb * cc, tag: "unit-factor" }],
    hint: t("Erst das Volumen in cm³, dann durch 1000 teilen.", "Prima il volume in cm³, poi dividi per 1000.", "First the volume in cm³, then divide by 1000."),
    solution: [same(`V = ${aa} · ${bb} · ${cc} = ${aa * bb * cc} cm³`), same(`${aa * bb * cc} : 1000 = ${d(litres)} l`)],
  });
});

// ---------------------------------------------------------------- Prozent, Daten
const pctOf = def("g6_percent_of", B3, t("Prozentwert berechnen", "Calcolare il valore percentuale", "Percentage of an amount"), (level, rng) => {
  const p = level === 1 ? pick(rng, [10, 20, 25, 50, 75]) : level === 2 ? ri(rng, 1, 19) * 5 : ri(rng, 3, 97);
  const base = level === 1 ? ri(rng, 1, 10) * 20 : level === 2 ? ri(rng, 4, 40) * 10 : ri(rng, 2, 50) * 50;
  const w = (base * p) / 100;
  return numEx({
    type: "g6_percent_of", block: B3, level, params: { p, base },
    prompt: t(`Berechne ${p} % von ${base}.`, `Calcola il ${p} % di ${base}.`, `Work out ${p}% of ${base}.`), answer: w,
    traps: [{ value: base / p, tag: "generic" }],
    hint: t("1 % ist der hundertste Teil: erst : 100, dann · p.", "L'1 % è la centesima parte: prima : 100, poi · p.", "1% is one hundredth: first : 100, then · p."),
    solution: [same(`${base} : 100 = ${d(base / 100)}`), same(`${d(base / 100)} · ${p} = ${d(w)}`)],
  });
});

const pctRate = def("g6_percent_rate", B3, t("Prozentsatz berechnen", "Calcolare la percentuale", "Finding the percentage"), (level, rng) => {
  const base = pick(rng, level === 1 ? [20, 50, 100, 200] : level === 2 ? [40, 60, 80, 120, 250, 400] : [30, 45, 70, 90, 150, 350]);
  const p = level === 1 ? pick(rng, [10, 25, 50, 20]) : level === 2 ? ri(rng, 1, 19) * 5 : ri(rng, 4, 90);
  const w = (base * p) / 100;
  return numEx({
    type: "g6_percent_rate", block: B3, level, params: { w, base }, unit: "%",
    prompt: t(`${d(w)} von ${base} – wie viel Prozent sind das?`, `${d(w)} su ${base} – quanti percento sono?`, `${d(w)} out of ${base} – what percentage is that?`), answer: p,
    hint: t("Bruch bilden (Teil : Ganzes) und auf Hundertstel erweitern.", "Forma la frazione (parte : tutto) e amplia a centesimi.", "Form the fraction (part : whole) and extend to hundredths."),
    solution: [same(`${d(w)} / ${base} = ${d(w / base)} = ${d(p)} %`)],
  });
});

const pctBase = def("g6_percent_base", B3, t("Grundwert berechnen", "Calcolare il valore base", "Finding the whole"), (level, rng) => {
  const p = level === 1 ? pick(rng, [10, 20, 25, 50]) : pick(rng, [5, 15, 30, 40, 60, 75, 80]);
  const base = level === 1 ? ri(rng, 2, 10) * 20 : ri(rng, 2, 40) * 20;
  const w = (base * p) / 100;
  return numEx({
    type: "g6_percent_base", block: B3, level, params: { p, w },
    prompt: t(`${p} % eines Betrags sind ${d(w)} €. Wie groß ist der ganze Betrag?`, `Il ${p} % di un importo è ${d(w)} €. Quanto vale l'importo intero?`, `${p}% of an amount is €${d(w)}. How much is the whole amount?`),
    unit: "€", answer: base, traps: [{ value: (w * p) / 100, tag: "generic" }],
    hint: t("Erst 1 % ausrechnen (Dreisatz), dann mal 100.", "Calcola prima l'1 % (regola del tre), poi · 100.", "First find 1% (rule of three), then · 100."),
    solution: [same(`${p} % ↔ ${d(w)}  →  1 % ↔ ${d(w / p)}`), same(`100 % ↔ ${d(base)}`)],
  });
});

const pctFrac = def("g6_percent_frac", B3, t("Bruch ↔ Prozent", "Frazione ↔ percento", "Fraction ↔ percent"), (level, rng) => {
  const den = pick(rng, level === 1 ? [2, 4, 5, 10] : level === 2 ? [20, 25, 50, 5, 4] : [8, 40, 50, 200 / 5]);
  const n = ri(rng, 1, den - 1);
  const p = (n * 100) / den;
  return numEx({
    type: "g6_percent_frac", block: B3, level, params: { n, den }, unit: "%",
    prompt: t(`Schreibe ${n}/${den} als Prozentsatz.`, `Scrivi ${n}/${den} come percentuale.`, `Write ${n}/${den} as a percentage.`), answer: p,
    hint: t("Erweitere auf den Nenner 100.", "Amplia al denominatore 100.", "Extend to denominator 100."),
    solution: [same(`${n}/${den} = ${d(p)}/100 = ${d(p)} %`)],
  });
});

const mean = def("g6_mean", B3, t("Arithmetisches Mittel", "Media aritmetica", "Arithmetic mean"), (level, rng) => {
  const cnt = level === 1 ? 3 : level === 2 ? 5 : 4;
  const avg = ri(rng, 4, 30);
  const vals = Array.from({ length: cnt }, () => ri(rng, Math.max(1, avg - 3), avg + 3));
  const diff = avg * cnt - vals.reduce((a, b) => a + b, 0);
  vals[cnt - 1] += diff;
  const total = vals.reduce((a, b) => a + b, 0);
  if (level < 3 || vals[cnt - 1] < 1) {
    return numEx({
      type: "g6_mean", block: B3, level, params: { vals },
      prompt: t(`Bestimme das arithmetische Mittel von ${vals.join("; ")}.`, `Calcola la media aritmetica di ${vals.join("; ")}.`, `Find the arithmetic mean of ${vals.join("; ")}.`),
      answer: total / cnt, traps: [{ value: total, tag: "generic" }],
      hint: t("Alle Werte addieren und durch die Anzahl teilen.", "Somma tutti i valori e dividi per il loro numero.", "Add all values and divide by how many there are."),
      solution: [same(`(${vals.join(" + ")}) : ${cnt} = ${total} : ${cnt} = ${d(total / cnt)}`)],
    });
  }
  const known = vals.slice(0, cnt - 1);
  return numEx({
    type: "g6_mean", block: B3, level, params: { known, avg },
    prompt: t(`Drei Noten sind ${known.join("; ")}. Welchen Wert braucht man als vierten, damit das Mittel ${avg} ist?`,
      `Tre valori sono ${known.join("; ")}. Quale quarto valore serve perché la media sia ${avg}?`,
      `Three values are ${known.join("; ")}. Which fourth value gives a mean of ${avg}?`),
    answer: vals[cnt - 1], hint: t("Gesamtsumme = Mittel · Anzahl.", "Somma totale = media · quantità.", "Total = mean · count."),
    solution: [same(`${avg} · ${cnt} = ${avg * cnt}`), same(`${avg * cnt} − ${known.reduce((a, b) => a + b, 0)} = ${vals[cnt - 1]}`)],
  });
});

const termBrackets = def("g6_term", B1, t("Terme mit rationalen Zahlen", "Espressioni con razionali", "Terms with rational numbers"), (level, rng) => {
  const a = ri(rng, 3, 9) / 2, b = ri(rng, 1, 9) / 2, c = ri(rng, 2, 6);
  if (level === 1) {
    const r = a * (b + c);
    return numEx({ type: "g6_term", block: B1, level, params: { a, b, c }, prompt: same(`${d(a)} · (${d(b)} + ${c}) = ?`), answer: r,
      traps: [{ value: a * b + c, tag: "precedence-left-right" }],
      hint: t("Klammer zuerst.", "Prima la parentesi.", "Brackets first."), solution: [same(`${d(a)} · ${d(b + c)} = ${d(r)}`)] });
  }
  const r = level === 2 ? a * (b + c) - c : (a + b) * c - a * b;
  const txt = level === 2 ? `${d(a)} · (${d(b)} + ${c}) − ${c}` : `(${d(a)} + ${d(b)}) · ${c} − ${d(a)} · ${d(b)}`;
  return numEx({ type: "g6_term", block: B1, level, params: { a, b, c }, prompt: same(`${txt} = ?`), answer: r,
    hint: t("Klammer, dann Punkt vor Strich.", "Parentesi, poi moltiplicazioni prima delle somme.", "Brackets, then multiplication before addition."), solution: [same(`${txt} = ${d(r)}`)] });
});

export const GRADE6_DEFS: ExerciseDef<ExerciseLevel>[] = [
  simplify, compare, addsub, muldiv, fracOf, fracToDec, decAddSub, decMulDiv, negRational, decRound, termBrackets,
  areaShapes, volume, pctOf, pctRate, pctBase, pctFrac, mean,
];
