// Matematica classe 7 Gymnasium (LehrplanPLUS Bayern): Terme mit Variablen e formule binomiali,
// lineare Gleichungen, Prozent e Zins, Kenngrößen von Daten, Winkel, Kongruenz, Thales, Symmetrie.
import { def, choiceEx, numEx, same, t, ri, pick, d, round, sgn, type ExerciseDef, type ExerciseLevel } from "./util.ts";

const B1 = "7.1"; // Terme
const B2 = "7.2"; // Gleichungen, Prozent
const B3 = "7.3"; // Daten
const B4 = "7.4"; // Geometrie

/** Termine "ax + b" con segni leggibili: 3x − 5. */
const lin = (a: number, b: number, v = "x") => `${a === 1 ? "" : a === -1 ? "−" : a}${v}${b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`}`;
const nz = (rng: () => number, lo: number, hi: number) => { let v = 0; while (v === 0) v = ri(rng, lo, hi); return v; };
/** Monomio con coefficiente: 1x → x, −1x → −x. */
const mono = (c: number, v: string) => (c === 0 ? "0" : c === 1 ? v : c === -1 ? `−${v}` : c < 0 ? `−${Math.abs(c)}${v}` : `${c}${v}`);

const termEval = def("g7_term_eval", B1, t("Terme berechnen", "Calcolare un termine", "Evaluating a term"), (level, rng) => {
  const x = level === 1 ? ri(rng, 1, 6) : nz(rng, -5, 5);
  const a = ri(rng, 2, 7), b = nz(rng, -9, 9), c = nz(rng, -6, 6);
  const txt = level < 3 ? `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}` : `${a}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}`;
  const r = level < 3 ? a * x + b : a * x * x + b * x + c;
  return numEx({
    type: "g7_term_eval", block: B1, level, params: { a, b, c, x },
    prompt: t(`Berechne den Wert des Terms ${txt} für x = ${x}.`, `Calcola il valore del termine ${txt} per x = ${x}.`, `Work out the value of ${txt} for x = ${x}.`),
    answer: r, traps: level === 3 ? [{ value: a * -x * -x * -1 + b * x + c, tag: "sign-product" }] : [],
    hint: t("Setze die Zahl für x ein (Klammern bei negativen Zahlen!) und rechne Punkt vor Strich.", "Sostituisci x col numero (parentesi se negativo!) e calcola prima moltiplicazioni.", "Substitute the number for x (use brackets for negatives!) and do multiplication first."),
    solution: [same(level < 3 ? `${a}·(${x}) ${sgn(b).replace("+", "+ ").replace("−", "− ")} = ${r}` : `${a}·(${x})² + (${b})·(${x}) + (${c}) = ${r}`)],
  });
});

const simplify = def("g7_simplify", B1, t("Terme vereinfachen", "Semplificare termini", "Simplifying terms"), (level, rng) => {
  let a1: number, a2: number, b1: number, b2: number;
  do { a1 = nz(rng, -6, 9); a2 = nz(rng, -6, 9); b1 = nz(rng, -6, 9); b2 = nz(rng, -6, 9); } while (a1 + a2 === 0 || b1 + b2 === 0);
  const A = a1 + a2, Bv = b1 + b2;
  const show = (c: number, v: string, first: boolean) => `${first ? (c < 0 ? "−" : "") : c < 0 ? " − " : " + "}${Math.abs(c) === 1 ? "" : Math.abs(c)}${v}`;
  const expr = level === 1
    ? `${show(a1, "a", true)}${show(a2, "a", false)}`
    : `${show(a1, "a", true)}${show(b1, "b", false)}${show(a2, "a", false)}${show(b2, "b", false)}`;
  const res = level === 1 ? mono(A, "a") : `${mono(A, "a")} ${Bv < 0 ? "−" : "+"} ${Math.abs(Bv) === 1 ? "" : Math.abs(Bv)}b`;
  const alt = level === 1 ? mono(Math.abs(a1) + Math.abs(a2), "a") : `${mono(A + Bv, "a")}`;
  const fmt = (x: number, y: number) => `${mono(x, "a")} ${y < 0 ? "−" : "+"} ${Math.abs(y) === 1 ? "" : Math.abs(y)}b`;
  return choiceEx({
    type: "g7_simplify", block: B1, level, params: { a1, a2, b1, b2 },
    prompt: t(`Vereinfache: ${expr}`, `Semplifica: ${expr}`, `Simplify: ${expr}`),
    correct: res,
    wrong: level === 1 ? [{ text: alt }, { text: mono(A + 1, "a") }, { text: mono(A - 1, "a") }, { text: mono(-A, "a") }]
      : [{ text: alt }, { text: fmt(A, -Bv) }, { text: fmt(A + 1, Bv) }, { text: fmt(A, Bv + 1) }],
    hint: t("Nur gleichartige Terme (gleiche Variable) zusammenfassen.", "Raggruppa solo i termini simili (stessa variabile).", "Only combine like terms (same variable)."),
    solution: [same(`${expr} = ${res}`)],
  }, rng);
});

const expand = def("g7_expand", B1, t("Klammern ausmultiplizieren", "Moltiplicare parentesi", "Multiplying out brackets"), (level, rng) => {
  const a = ri(rng, 2, 6), b = nz(rng, -7, 7), c = nz(rng, -7, 7);
  if (level === 1) {
    const [p, q] = [a * 1, a * b];
    return choiceEx({
      type: "g7_expand", block: B1, level, params: { a, b },
      prompt: same(`${a}(x ${b < 0 ? "−" : "+"} ${Math.abs(b)}) = ?`),
      correct: lin(p, q),
      wrong: [{ text: lin(p, b), tag: "distribute-minus" }, { text: lin(p, -q) }, { text: lin(a + 1, q) }],
      hint: t("Jeder Summand in der Klammer wird mit der Zahl vor der Klammer multipliziert.", "Ogni addendo della parentesi si moltiplica per il numero davanti.", "Every term inside the bracket is multiplied by the number in front."),
      solution: [same(`${a}·x ${b < 0 ? "−" : "+"} ${a}·${Math.abs(b)} = ${lin(p, q)}`)],
    }, rng);
  }
  const s = b + c, p = b * c;
  const mid = (v: number) => (v === 0 ? "" : ` ${v < 0 ? "−" : "+"} ${Math.abs(v) === 1 ? "" : Math.abs(v)}x`);
  const cst = (v: number) => (v === 0 ? "" : ` ${v < 0 ? "−" : "+"} ${Math.abs(v)}`);
  const res = `x²${mid(s)}${cst(p)}`;
  return choiceEx({
    type: "g7_expand", block: B1, level, params: { b, c },
    prompt: same(`(x ${b < 0 ? "−" : "+"} ${Math.abs(b)})(x ${c < 0 ? "−" : "+"} ${Math.abs(c)}) = ?`),
    correct: res,
    wrong: [{ text: `x²${mid(s)}${cst(-p)}` }, { text: `x²${mid(b * c)}${cst(s)}` }, { text: `x²${mid(-s)}${cst(p)}` }, { text: `x²${cst(p)}`, tag: "generic" }],
    hint: t("Jeder mit jedem: x·x, x·c, b·x, b·c – dann zusammenfassen.", "Ognuno con ognuno: x·x, x·c, b·x, b·c – poi raggruppa.", "Everything with everything: x·x, x·c, b·x, b·c – then combine."),
    solution: [same(`x² ${sgn(c).replace(/([+−])/, "$1 ")}x ${sgn(b).replace(/([+−])/, "$1 ")}x ${sgn(p).replace(/([+−])/, "$1 ")} = ${res}`)],
  }, rng);
});

const binom = def("g7_binomial", B1, t("Binomische Formeln", "Formule binomiali", "Binomial formulas"), (level, rng) => {
  const a = ri(rng, 2, level === 1 ? 6 : 9);
  const kind = level === 1 ? 0 : pick(rng, [0, 1, 2]);
  if (kind === 2) {
    return choiceEx({
      type: "g7_binomial", block: B1, level, params: { a, kind },
      prompt: same(`(x + ${a})(x − ${a}) = ?`), correct: `x² − ${a * a}`,
      wrong: [{ text: `x² − ${2 * a}x − ${a * a}`, tag: "generic" }, { text: `x² + ${a * a}` }, { text: `x² − ${2 * a}x + ${a * a}` }, { text: `x² − ${a}` }],
      hint: t("3. binomische Formel: (a+b)(a−b) = a² − b² – der mittlere Term fällt weg.", "3ª formula: (a+b)(a−b) = a² − b² – il termine centrale sparisce.", "3rd binomial formula: (a+b)(a−b) = a² − b² – the middle term vanishes."),
      solution: [same(`(x + ${a})(x − ${a}) = x² − ${a}² = x² − ${a * a}`)],
    }, rng);
  }
  const plus = kind === 0;
  const sg = plus ? "+" : "−";
  const correct = `x² ${sg} ${2 * a}x + ${a * a}`;
  return choiceEx({
    type: "g7_binomial", block: B1, level, params: { a, kind },
    prompt: same(`(x ${sg} ${a})² = ?`), correct,
    wrong: [{ text: `x² ${sg} ${a * a}`, tag: "generic" }, { text: `x² ${plus ? "−" : "+"} ${2 * a}x + ${a * a}` }, { text: `x² ${sg} ${a}x + ${a * a}` }, { text: `x² ${sg} ${2 * a}x − ${a * a}` }],
    hint: t("(a ± b)² = a² ± 2ab + b² – nicht das doppelte Produkt vergessen!", "(a ± b)² = a² ± 2ab + b² – non dimenticare il doppio prodotto!", "(a ± b)² = a² ± 2ab + b² – don't forget the middle term!"),
    solution: [same(`(x ${sg} ${a})² = x² ${sg} 2·${a}·x + ${a}² = ${correct}`)],
  }, rng);
});

const powerRules = def("g7_power_rules", B1, t("Potenzgesetze", "Regole delle potenze", "Laws of powers"), (level, rng) => {
  const kind = level === 1 ? 0 : level === 2 ? pick(rng, [0, 1] as const) : pick(rng, [1, 2, 0] as const);
  const m = ri(rng, 2, 9), n = ri(rng, 2, 6);
  if (kind === 0) {
    return numEx({
      type: "g7_power_rules", block: B1, level, params: { m, n, kind },
      prompt: same(`a^${m} · a^${n} = a^?`), answer: m + n, traps: [{ value: m * n, tag: "power-as-multiply" }],
      hint: t("Gleiche Basis: Exponenten addieren.", "Stessa base: somma gli esponenti.", "Same base: add the exponents."), solution: [same(`a^${m} · a^${n} = a^(${m}+${n}) = a^${m + n}`)],
    });
  }
  if (kind === 1) {
    return numEx({
      type: "g7_power_rules", block: B1, level, params: { m, n, kind },
      prompt: same(`(a^${m})^${n} = a^?`), answer: m * n, traps: [{ value: m + n, tag: "power-as-multiply" }],
      hint: t("Potenz einer Potenz: Exponenten multiplizieren.", "Potenza di potenza: moltiplica gli esponenti.", "Power of a power: multiply the exponents."), solution: [same(`(a^${m})^${n} = a^(${m}·${n}) = a^${m * n}`)],
    });
  }
  const big = m + n;
  return numEx({
    type: "g7_power_rules", block: B1, level, params: { m: big, n, kind },
    prompt: same(`a^${big} : a^${n} = a^?`), answer: m, traps: [{ value: big / n, tag: "power-as-multiply" }],
    hint: t("Gleiche Basis: Exponenten subtrahieren.", "Stessa base: sottrai gli esponenti.", "Same base: subtract the exponents."), solution: [same(`a^${big} : a^${n} = a^(${big}−${n}) = a^${m}`)],
  });
});

// ---------------------------------------------------------------- Gleichungen
const linEq = def("g7_linear_eq", B2, t("Lineare Gleichungen", "Equazioni lineari", "Linear equations"), (level, rng) => {
  const x = nz(rng, -9, 12);
  if (level === 1) {
    const a = ri(rng, 2, 9), b = nz(rng, -12, 12);
    return numEx({
      type: "g7_linear_eq", block: B2, level, params: { a, b, x },
      prompt: same(`${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${a * x + b}`), answer: x, traps: [{ value: -x, tag: "equation-inverse" }],
      hint: t("Erst die Zahl ohne x auf die andere Seite, dann durch die Zahl vor x teilen.", "Porta prima il numero senza x dall'altra parte, poi dividi per il coefficiente.", "First move the constant over, then divide by the coefficient."),
      solution: [same(`${a}x = ${a * x}`), same(`x = ${x}`)],
    });
  }
  if (level === 2) {
    let a = ri(rng, 2, 9), c = ri(rng, 1, 8);
    if (a === c) a += 1;
    const b = nz(rng, -12, 12), dd = (a - c) * x + b;
    return numEx({
      type: "g7_linear_eq", block: B2, level, params: { a, b, c, d: dd, x },
      prompt: same(`${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${c}x ${dd < 0 ? "−" : "+"} ${Math.abs(dd)}`), answer: x,
      hint: t("x-Terme auf eine Seite, Zahlen auf die andere.", "Termini con x da una parte, numeri dall'altra.", "x-terms on one side, numbers on the other."),
      solution: [same(`${a - c}x = ${dd - b}`), same(`x = ${x}`)],
    });
  }
  const a = ri(rng, 2, 6), b = nz(rng, -6, 6), c = ri(rng, 2, 5), e = nz(rng, -6, 6);
  // aa(x+b) − c(x+e) = rhs2  =>  (aa−c)x + aa·b − c·e = rhs2
  const aa = a === c ? a + 1 : a;
  const rhs2 = aa * (x + b) - c * (x + e);
  return numEx({
    type: "g7_linear_eq", block: B2, level, params: { a: aa, b, c, e, x },
    prompt: same(`${aa}(x ${b < 0 ? "−" : "+"} ${Math.abs(b)}) − ${c}(x ${e < 0 ? "−" : "+"} ${Math.abs(e)}) = ${rhs2}`), answer: x,
    traps: [{ value: (rhs2 - aa * b - c * e) / (aa - c), tag: "distribute-minus" as const }].filter((tr) => Number.isFinite(tr.value)),
    hint: t("Erst ausmultiplizieren (Minus vor der Klammer beachten!), dann zusammenfassen und lösen.", "Prima moltiplica (attenzione al meno davanti!), poi raggruppa e risolvi.", "Multiply out first (watch the minus before the bracket!), then combine and solve."),
    solution: [same(`${aa}x + ${aa * b} − ${c}x − ${c * e} = ${rhs2}`), same(`${aa - c}x = ${rhs2 - aa * b + c * e}`), same(`x = ${x}`)],
  });
});

const eqWord = def("g7_equation_word", B2, t("Gleichung aufstellen", "Impostare un'equazione", "Setting up an equation"), (level, rng) => {
  const x = ri(rng, 2, 25), a = ri(rng, 2, level === 1 ? 4 : 7), b = ri(rng, 1, 20);
  if (level < 3) {
    return numEx({
      type: "g7_equation_word", block: B2, level, params: { x, a, b },
      prompt: t(`Ich denke mir eine Zahl, multipliziere sie mit ${a} und addiere ${b}. Das Ergebnis ist ${a * x + b}. Welche Zahl habe ich mir gedacht?`,
        `Penso un numero, lo moltiplico per ${a} e aggiungo ${b}. Il risultato è ${a * x + b}. Quale numero ho pensato?`,
        `I think of a number, multiply it by ${a} and add ${b}. The result is ${a * x + b}. Which number did I think of?`),
      answer: x, hint: t("Nenne die Zahl x und schreibe die Gleichung auf.", "Chiama il numero x e scrivi l'equazione.", "Call the number x and write down the equation."),
      solution: [same(`${a}x + ${b} = ${a * x + b}`), same(`x = ${x}`)],
    });
  }
  const y = ri(rng, 3, 15), k = ri(rng, 2, 4);
  // Anna ha k volte i € di Ben; insieme hanno (k+1)y
  return numEx({
    type: "g7_equation_word", block: B2, level, params: { y, k },
    prompt: t(`Anna hat ${k}-mal so viel Geld wie Ben. Zusammen haben sie ${(k + 1) * y} €. Wie viel Euro hat Ben?`, `Anna ha ${k} volte i soldi di Ben. Insieme hanno ${(k + 1) * y} €. Quanti euro ha Ben?`, `Anna has ${k} times as much money as Ben. Together they have €${(k + 1) * y}. How many euros does Ben have?`),
    unit: "€", answer: y, hint: t("Ben = x, Anna = ... · x.", "Ben = x, Anna = ... · x.", "Ben = x, Anna = ... · x."),
    solution: [same(`x + ${k}x = ${(k + 1) * y}`), same(`${k + 1}x = ${(k + 1) * y} → x = ${y}`)],
  });
});

const pctChange = def("g7_percent_change", B2, t("Prozentuale Änderung", "Variazione percentuale", "Percentage change"), (level, rng) => {
  const p = pick(rng, level === 1 ? [10, 20, 25, 50] : [5, 8, 12, 15, 18, 30, 35]);
  const base = ri(rng, 4, 40) * (level === 1 ? 10 : 20);
  const up = rng() < 0.5;
  const f = up ? 1 + p / 100 : 1 - p / 100;
  const now = round(base * f);
  if (level < 3) {
    return numEx({
      type: "g7_percent_change", block: B2, level, params: { base, p, up: up ? 1 : 0 }, unit: "€",
      prompt: up ? t(`Ein Preis von ${d(base)} € steigt um ${p} %. Wie hoch ist der neue Preis?`, `Un prezzo di ${d(base)} € aumenta del ${p} %. Qual è il nuovo prezzo?`, `A price of €${d(base)} rises by ${p}%. What is the new price?`)
        : t(`Ein Preis von ${d(base)} € wird um ${p} % gesenkt. Wie hoch ist der neue Preis?`, `Un prezzo di ${d(base)} € viene ridotto del ${p} %. Qual è il nuovo prezzo?`, `A price of €${d(base)} is reduced by ${p}%. What is the new price?`),
      answer: now, traps: [{ value: round(base * (up ? 1 - p / 100 : 1 + p / 100)), tag: "generic" }, { value: round((base * p) / 100), tag: "generic" }],
      hint: t(`Faktor ${d(f)}: neuer Preis = alter Preis · ${d(f)}.`, `Fattore ${d(f)}: nuovo prezzo = vecchio prezzo · ${d(f)}.`, `Factor ${d(f)}: new price = old price · ${d(f)}.`),
      solution: [same(`${d(base)} · ${d(f)} = ${d(now)} €`)],
    });
  }
  return numEx({
    type: "g7_percent_change", block: B2, level, params: { base, p, up: up ? 1 : 0 }, unit: "€",
    prompt: up ? t(`Nach einer Erhöhung um ${p} % kostet ein Artikel ${d(now)} €. Wie viel kostete er vorher?`, `Dopo un aumento del ${p} % un articolo costa ${d(now)} €. Quanto costava prima?`, `After a ${p}% increase an item costs €${d(now)}. What did it cost before?`)
      : t(`Nach einer Senkung um ${p} % kostet ein Artikel ${d(now)} €. Wie viel kostete er vorher?`, `Dopo una riduzione del ${p} % un articolo costa ${d(now)} €. Quanto costava prima?`, `After a ${p}% reduction an item costs €${d(now)}. What did it cost before?`),
    answer: base, traps: [{ value: round(now * (up ? 1 - p / 100 : 1 + p / 100)), tag: "generic" }],
    hint: t(`Der neue Preis sind ${d(f * 100)} % des alten (Grundwert!).`, `Il nuovo prezzo è il ${d(f * 100)} % del vecchio (valore base!).`, `The new price is ${d(f * 100)}% of the old one (the whole!).`),
    solution: [same(`${d(f * 100)} % ↔ ${d(now)} €`), same(`100 % ↔ ${d(now)} : ${d(f)} = ${d(base)} €`)],
  });
});

const interest = def("g7_interest", B2, t("Zinsrechnung", "Interessi", "Interest"), (level, rng) => {
  const K = ri(rng, 2, 40) * 100, p = pick(rng, [1, 2, 2.5, 3, 4, 5]);
  if (level === 1) {
    const z = round((K * p) / 100);
    return numEx({
      type: "g7_interest", block: B2, level, params: { K, p }, unit: "€",
      prompt: t(`Auf ${d(K)} € gibt es ${d(p)} % Zinsen pro Jahr. Wie viel Zinsen sind das nach einem Jahr?`, `Su ${d(K)} € c'è un interesse del ${d(p)} % annuo. Quanti interessi dopo un anno?`, `${d(K)} € earn ${d(p)}% interest per year. How much interest after one year?`),
      answer: z, hint: t("Zinsen = Kapital · Zinssatz.", "Interessi = capitale · tasso.", "Interest = capital · rate."), solution: [same(`${d(K)} · ${d(p / 100)} = ${d(z)} €`)],
    });
  }
  if (level === 2) {
    const months = pick(rng, [3, 6, 9]);
    const z = round((K * p * months) / 1200);
    return numEx({
      type: "g7_interest", block: B2, level, params: { K, p, months }, unit: "€",
      prompt: t(`Wie viel Zinsen bringen ${d(K)} € bei ${d(p)} % in ${months} Monaten?`, `Quanti interessi danno ${d(K)} € al ${d(p)} % in ${months} mesi?`, `How much interest do ${d(K)} € earn at ${d(p)}% in ${months} months?`),
      answer: z, traps: [{ value: round((K * p) / 100), tag: "generic" }],
      hint: t(`${months} Monate sind ${months}/12 eines Jahres.`, `${months} mesi sono ${months}/12 di anno.`, `${months} months are ${months}/12 of a year.`),
      solution: [same(`${d(K)} · ${d(p / 100)} · ${months}/12 = ${d(z)} €`)],
    });
  }
  const pp = pick(rng, [2, 3, 4, 5]);
  const z = round((K * pp) / 100);
  return numEx({
    type: "g7_interest", block: B2, level, params: { K, z }, unit: "%",
    prompt: t(`Ein Kapital von ${d(K)} € bringt in einem Jahr ${d(z)} € Zinsen. Wie hoch ist der Zinssatz?`, `Un capitale di ${d(K)} € dà in un anno ${d(z)} € di interessi. Qual è il tasso?`, `A capital of €${d(K)} earns €${d(z)} interest in one year. What is the interest rate?`),
    answer: pp, hint: t("Zinssatz = Zinsen : Kapital.", "Tasso = interessi : capitale.", "Rate = interest : capital."), solution: [same(`${d(z)} : ${d(K)} = ${d(z / K)} = ${pp} %`)],
  });
});

// ---------------------------------------------------------------- Daten
const median = def("g7_median", B3, t("Median", "Mediana", "Median"), (level, rng) => {
  const n = level === 1 ? 5 : level === 2 ? 7 : 6;
  const vals = Array.from({ length: n }, () => ri(rng, 1, 30));
  const sorted = [...vals].sort((a, b) => a - b);
  const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  return numEx({
    type: "g7_median", block: B3, level, params: { vals },
    prompt: t(`Bestimme den Median der Werte: ${vals.join("; ")}.`, `Determina la mediana dei valori: ${vals.join("; ")}.`, `Find the median of: ${vals.join("; ")}.`),
    answer: med, traps: [{ value: vals[Math.floor(n / 2)], tag: "generic" }],
    hint: t("Erst der Größe nach ordnen! Bei gerader Anzahl: Mittelwert der beiden mittleren Werte.", "Prima ordina! Con quantità pari: media dei due valori centrali.", "Order the values first! With an even count: mean of the two middle values."),
    solution: [same(`${sorted.join("; ")}`), same(`Median = ${d(med)}`)],
  });
});

const spread = def("g7_range_quartile", B3, t("Spannweite und Quartile", "Campo di variazione e quartili", "Range and quartiles"), (level, rng) => {
  const n = 8;
  const vals = Array.from({ length: n }, () => ri(rng, 1, 40));
  const s = [...vals].sort((a, b) => a - b);
  if (level === 1) {
    return numEx({
      type: "g7_range_quartile", block: B3, level, params: { vals, kind: "range" },
      prompt: t(`Wie groß ist die Spannweite von ${vals.join("; ")}?`, `Qual è il campo di variazione di ${vals.join("; ")}?`, `What is the range of ${vals.join("; ")}?`),
      answer: s[n - 1] - s[0], hint: t("Spannweite = größter − kleinster Wert.", "Campo = valore massimo − minimo.", "Range = largest − smallest value."), solution: [same(`${s[n - 1]} − ${s[0]} = ${s[n - 1] - s[0]}`)],
    });
  }
  const lower = s.slice(0, 4), upper = s.slice(4);
  const q1 = (lower[1] + lower[2]) / 2, q3 = (upper[1] + upper[2]) / 2;
  const ask = level === 2 ? "q1" : "iqr";
  return numEx({
    type: "g7_range_quartile", block: B3, level, params: { vals, kind: ask },
    prompt: ask === "q1"
      ? t(`Bestimme das untere Quartil von ${vals.join("; ")}. (Median der unteren Hälfte)`, `Determina il primo quartile di ${vals.join("; ")}. (mediana della metà inferiore)`, `Find the lower quartile of ${vals.join("; ")}. (median of the lower half)`)
      : t(`Bestimme den Quartilsabstand (Q3 − Q1) von ${vals.join("; ")}.`, `Determina lo scarto interquartile (Q3 − Q1) di ${vals.join("; ")}.`, `Find the interquartile range (Q3 − Q1) of ${vals.join("; ")}.`),
    answer: ask === "q1" ? q1 : q3 - q1,
    hint: t("Ordnen, in zwei gleich große Hälften teilen, dann jeweils den Median bilden.", "Ordina, dividi in due metà uguali, poi mediana di ciascuna.", "Order, split into two equal halves, then take the median of each."),
    solution: [same(`${s.join("; ")}`), same(`Q1 = ${d(q1)},  Q3 = ${d(q3)}`)],
  });
});

// ---------------------------------------------------------------- Geometrie
const triAngle = def("g7_triangle_angles", B4, t("Winkel im Dreieck", "Angoli nel triangolo", "Angles in a triangle"), (level, rng) => {
  if (level === 1) {
    const a = ri(rng, 30, 80), b = ri(rng, 30, 80);
    return numEx({
      type: "g7_triangle_angles", block: B4, level, params: { a, b, kind: "sum" }, unit: "°",
      prompt: t(`In einem Dreieck sind α = ${a}° und β = ${b}°. Wie groß ist γ?`, `In un triangolo α = ${a}° e β = ${b}°. Quanto vale γ?`, `In a triangle α = ${a}° and β = ${b}°. How big is γ?`),
      answer: 180 - a - b, hint: t("Die Winkelsumme im Dreieck beträgt 180°.", "La somma degli angoli del triangolo è 180°.", "The angles of a triangle add up to 180°."), solution: [same(`γ = 180° − ${a}° − ${b}° = ${180 - a - b}°`)],
    });
  }
  if (level === 2) {
    const top = ri(rng, 20, 120);
    return numEx({
      type: "g7_triangle_angles", block: B4, level, params: { top, kind: "isosceles" }, unit: "°",
      prompt: t(`Ein gleichschenkliges Dreieck hat an der Spitze den Winkel ${top}°. Wie groß ist ein Basiswinkel?`, `Un triangolo isoscele ha l'angolo al vertice di ${top}°. Quanto vale un angolo alla base?`, `An isosceles triangle has an apex angle of ${top}°. How big is a base angle?`),
      answer: (180 - top) / 2, traps: [{ value: 180 - top, tag: "generic" }],
      hint: t("Die beiden Basiswinkel sind gleich groß.", "I due angoli alla base sono uguali.", "The two base angles are equal."), solution: [same(`(180° − ${top}°) : 2 = ${(180 - top) / 2}°`)],
    });
  }
  const a = ri(rng, 30, 80), b = ri(rng, 30, 80);
  return numEx({
    type: "g7_triangle_angles", block: B4, level, params: { a, b, kind: "exterior" }, unit: "°",
    prompt: t(`In einem Dreieck sind α = ${a}° und β = ${b}°. Wie groß ist der Außenwinkel bei C?`, `In un triangolo α = ${a}° e β = ${b}°. Quanto vale l'angolo esterno in C?`, `In a triangle α = ${a}° and β = ${b}°. How big is the exterior angle at C?`),
    answer: a + b, traps: [{ value: 180 - a - b, tag: "generic" }],
    hint: t("Der Außenwinkel ist so groß wie die Summe der beiden nicht anliegenden Innenwinkel.", "L'angolo esterno è uguale alla somma dei due angoli interni non adiacenti.", "The exterior angle equals the sum of the two non-adjacent interior angles."), solution: [same(`${a}° + ${b}° = ${a + b}°`)],
  });
});

const parallels = def("g7_parallel_angles", B4, t("Winkel an Parallelen", "Angoli tra parallele", "Angles at parallel lines"), (level, rng) => {
  const a = ri(rng, 30, 150);
  const kind = level === 1 ? pick(rng, ["Stufen", "Wechsel"] as const) : level === 2 ? pick(rng, ["Stufen", "Wechsel", "Neben"] as const) : pick(rng, ["Neben", "Entgegen"] as const);
  const names = { Stufen: ["Stufenwinkel", "angoli corrispondenti", "corresponding angles"], Wechsel: ["Wechselwinkel", "angoli alterni", "alternate angles"], Neben: ["Nebenwinkel", "angoli supplementari adiacenti", "adjacent (supplementary) angles"], Entgegen: ["Winkel auf derselben Seite (Entgegengesetzte)", "angoli coniugati interni", "co-interior angles"] } as const;
  const r = kind === "Stufen" || kind === "Wechsel" ? a : 180 - a;
  const [de, it, en] = names[kind];
  return numEx({
    type: "g7_parallel_angles", block: B4, level, params: { a, kind }, unit: "°",
    prompt: t(`Zwei Parallelen werden von einer Geraden geschnitten. α = ${a}°. Wie groß ist β? (β und α sind ${de})`, `Due parallele sono tagliate da una trasversale. α = ${a}°. Quanto vale β? (α e β sono ${it})`, `Two parallel lines are cut by a transversal. α = ${a}°. How big is β? (α and β are ${en})`),
    answer: r, traps: [{ value: r === a ? 180 - a : a, tag: "generic" as const }].filter((x) => x.value !== r),
    hint: kind === "Stufen" || kind === "Wechsel" ? t("Stufen- und Wechselwinkel an Parallelen sind gleich groß.", "Angoli corrispondenti e alterni sono uguali.", "Corresponding and alternate angles are equal.") : t("Diese Winkel ergänzen sich zu 180°.", "Questi angoli sono supplementari: sommano 180°.", "These angles add up to 180°."),
    solution: [same(`β = ${r}°`)],
  });
});

const thales = def("g7_thales", B4, t("Satz des Thales", "Teorema di Talete", "Thales' theorem"), (level, rng) => {
  const a = ri(rng, 15, 75);
  const [P, Q, R] = pick(rng, [["A", "B", "C"], ["P", "Q", "R"], ["K", "L", "M"], ["D", "E", "F"]] as const);
  if (level === 1) {
    return numEx({
      type: "g7_thales", block: B4, level, params: { a, kind: "right" }, unit: "°",
      prompt: t(`${P} und ${Q} sind die Endpunkte eines Kreisdurchmessers, ${R} liegt auf dem Kreis. Wie groß ist der Winkel bei ${R}?`, `${P} e ${Q} sono gli estremi di un diametro, ${R} sta sulla circonferenza. Quanto vale l'angolo in ${R}?`, `${P} and ${Q} are the endpoints of a diameter and ${R} lies on the circle. How big is the angle at ${R}?`),
      answer: 90, hint: t("Satz des Thales: Der Winkel im Halbkreis ist ein rechter Winkel.", "Teorema di Talete: l'angolo nella semicirconferenza è retto.", "Thales' theorem: the angle in a semicircle is a right angle."), solution: [same("γ = 90°")],
    });
  }
  return numEx({
    type: "g7_thales", block: B4, level, params: { a, kind: "other" }, unit: "°",
    prompt: t(`${P} und ${Q} sind die Endpunkte eines Kreisdurchmessers, ${R} liegt auf dem Kreis, α = ${a}° (bei ${P}). Wie groß ist β (bei ${Q})?`, `${P} e ${Q} sono gli estremi di un diametro, ${R} sta sulla circonferenza, α = ${a}° (in ${P}). Quanto vale β (in ${Q})?`, `${P} and ${Q} are the endpoints of a diameter, ${R} lies on the circle, α = ${a}° (at ${P}). How big is β (at ${Q})?`),
    answer: 90 - a, hint: t("γ = 90° (Thales), dann Winkelsumme 180°.", "γ = 90° (Talete), poi somma degli angoli 180°.", "γ = 90° (Thales), then the angle sum 180°."), solution: [same(`β = 180° − 90° − ${a}° = ${90 - a}°`)],
  });
});

const CONG = ["SSS", "SWS", "WSW", "SsW", "kein Satz"] as const;
const congruence = def("g7_congruence", B4, t("Kongruenzsätze", "Criteri di congruenza", "Congruence theorems"), (level, rng) => {
  const cases = [
    { key: 0, de: "alle drei Seiten", it: "tutti e tre i lati", en: "all three sides" },
    { key: 1, de: "zwei Seiten und den eingeschlossenen Winkel", it: "due lati e l'angolo compreso", en: "two sides and the included angle" },
    { key: 2, de: "eine Seite und die beiden anliegenden Winkel", it: "un lato e i due angoli adiacenti", en: "one side and the two adjacent angles" },
    { key: 3, de: "zwei Seiten und den Winkel, der der größeren Seite gegenüberliegt", it: "due lati e l'angolo opposto al lato maggiore", en: "two sides and the angle opposite the longer side" },
    { key: 4, de: "alle drei Winkel", it: "tutti e tre gli angoli", en: "all three angles" },
    { key: 4, de: "zwei Seiten und den Winkel, der der kleineren Seite gegenüberliegt", it: "due lati e l'angolo opposto al lato minore", en: "two sides and the angle opposite the shorter side" },
  ];
  const c = level === 1 ? cases[ri(rng, 0, 2)] : level === 2 ? cases[ri(rng, 0, 3)] : cases[ri(rng, 0, 5)];
  return choiceEx({
    type: "g7_congruence", block: B4, level, params: { key: c.key, text: c.de },
    prompt: t(`Zwei Dreiecke stimmen überein in ${c.de}. Welcher Kongruenzsatz gilt?`, `Due triangoli coincidono in ${c.it}. Quale criterio di congruenza vale?`, `Two triangles agree in ${c.en}. Which congruence theorem applies?`),
    correct: CONG[c.key], wrong: CONG.filter((x) => x !== CONG[c.key]).map((x) => ({ text: x })),
    hint: t("S = Seite, W = Winkel; ‚s' ist die kleinere, ‚S' die größere Seite.", "S = lato, W = angolo; ‚s' è il lato minore, ‚S' il maggiore.", "S = side, W = angle; 's' is the shorter, 'S' the longer side."),
    solution: [same(`→ ${CONG[c.key]}`)],
  }, rng, 5);
});

const symmetry = def("g7_symmetry", B4, t("Symmetrieachsen", "Assi di simmetria", "Axes of symmetry"), (level, rng) => {
  const f = level === 1 ? pick(rng, [["Quadrat", "quadrato", "square", 4], ["Rechteck", "rettangolo", "rectangle", 2], ["gleichseitiges Dreieck", "triangolo equilatero", "equilateral triangle", 3], ["Raute", "rombo", "rhombus", 2]] as const)
    : level === 2 ? pick(rng, [["gleichschenkliges Dreieck (nicht gleichseitig)", "triangolo isoscele (non equilatero)", "isosceles triangle (not equilateral)", 1], ["Parallelogramm (ohne rechte Winkel)", "parallelogramma (senza angoli retti)", "parallelogram (no right angles)", 0], ["Drachenviereck", "aquilone", "kite", 1], ["gleichschenkliges Trapez", "trapezio isoscele", "isosceles trapezium", 1]] as const)
      : null;
  if (f) {
    return numEx({
      type: "g7_symmetry", block: B4, level, params: { shape: f[2], axes: f[3] },
      prompt: t(`Wie viele Symmetrieachsen hat ein ${f[0]}?`, `Quanti assi di simmetria ha un ${f[1]}?`, `How many axes of symmetry does a ${f[2]} have?`),
      answer: f[3], hint: t("Falte die Figur gedanklich: Wann liegen beide Hälften genau aufeinander?", "Piega la figura: quando le due metà coincidono?", "Fold the shape in your mind: when do both halves match?"), solution: [same(`${f[3]}`)],
    });
  }
  const n = ri(rng, 5, 12);
  return numEx({
    type: "g7_symmetry", block: B4, level, params: { shape: "regular", axes: n },
    prompt: t(`Wie viele Symmetrieachsen hat ein regelmäßiges ${n}-Eck?`, `Quanti assi di simmetria ha un poligono regolare di ${n} lati?`, `How many axes of symmetry does a regular ${n}-gon have?`),
    answer: n, hint: t("Ein regelmäßiges n-Eck hat n Symmetrieachsen.", "Un poligono regolare di n lati ha n assi di simmetria.", "A regular n-gon has n axes of symmetry."), solution: [same(`${n}`)],
  });
});

export const GRADE7_DEFS: ExerciseDef<ExerciseLevel>[] = [
  termEval, simplify, expand, binom, powerRules, linEq, eqWord, pctChange, interest, median, spread, triAngle, parallels, thales, congruence, symmetry,
];
