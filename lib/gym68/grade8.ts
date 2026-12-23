// Matematica classe 8 Gymnasium (LehrplanPLUS Bayern): lineare Funktionen, Proportionalität,
// lineare Ungleichungen, Bruchterme e Bruchgleichungen, Laplace-Experimente,
// lineare Gleichungssysteme, Kreis und Zylinder (π ≈ 3,14).
import { def, choiceEx, numEx, same, t, ri, pick, d, round, fracText, type ExerciseDef, type ExerciseLevel } from "./util.ts";

const B1 = "8.1"; // Funktionen
const B2 = "8.2"; // Bruchterme
const B3 = "8.3"; // Laplace
const B4 = "8.4"; // Gleichungssysteme
const B5 = "8.5"; // Kreis, Zylinder
const PI = 3.14;

const nz = (rng: () => number, lo: number, hi: number) => { let v = 0; while (v === 0) v = ri(rng, lo, hi); return v; };
const sg = (n: number) => (n < 0 ? "−" : "+");
/** y = mx + t con segni leggibili. */
const fx = (m: number, tt: number) => `y = ${m === 1 ? "" : m === -1 ? "−" : m}x${tt === 0 ? "" : ` ${sg(tt)} ${Math.abs(tt)}`}`;

const linValue = def("g8_lin_value", B1, t("Funktionswert", "Valore della funzione", "Function value"), (level, rng) => {
  const m = level === 1 ? ri(rng, 1, 5) : nz(rng, -6, 6), tt = nz(rng, -8, 8);
  if (level < 3) {
    const x = level === 1 ? ri(rng, 0, 6) : nz(rng, -6, 6);
    return numEx({
      type: "g8_lin_value", block: B1, level, params: { m, t: tt, x },
      prompt: t(`Gegeben ist f mit ${fx(m, tt)}. Berechne f(${x}).`, `Data f con ${fx(m, tt)}. Calcola f(${x}).`, `Given f with ${fx(m, tt)}. Work out f(${x}).`),
      answer: m * x + tt, hint: t("Setze x in die Funktionsgleichung ein.", "Sostituisci x nell'equazione.", "Substitute x into the equation."), solution: [same(`f(${x}) = ${m}·(${x}) ${sg(tt)} ${Math.abs(tt)} = ${m * x + tt}`)],
    });
  }
  const x = nz(rng, -8, 8);
  return numEx({
    type: "g8_lin_value", block: B1, level, params: { m, t: tt, x },
    prompt: t(`Gegeben ist f mit ${fx(m, tt)}. Für welches x gilt f(x) = ${m * x + tt}?`, `Data f con ${fx(m, tt)}. Per quale x vale f(x) = ${m * x + tt}?`, `Given f with ${fx(m, tt)}. For which x is f(x) = ${m * x + tt}?`),
    answer: x, hint: t("Setze den Funktionswert gleich mx + t und löse nach x auf.", "Poni il valore uguale a mx + t e risolvi per x.", "Set the value equal to mx + t and solve for x."),
    solution: [same(`${m}x ${sg(tt)} ${Math.abs(tt)} = ${m * x + tt}`), same(`x = ${x}`)],
  });
});

const slope = def("g8_slope", B1, t("Steigung", "Pendenza", "Slope"), (level, rng) => {
  const m = level === 1 ? ri(rng, 1, 4) : nz(rng, -5, 5);
  const x1 = ri(rng, -4, 3), dx = level === 3 ? ri(rng, 2, 5) : ri(rng, 1, 3), y1 = ri(rng, -5, 5);
  const x2 = x1 + dx, y2 = y1 + m * dx;
  return numEx({
    type: "g8_slope", block: B1, level, params: { x1, y1, x2, y2 },
    prompt: t(`Eine Gerade geht durch P(${x1}|${y1}) und Q(${x2}|${y2}). Wie groß ist die Steigung m?`, `Una retta passa per P(${x1}|${y1}) e Q(${x2}|${y2}). Quanto vale la pendenza m?`, `A line passes through P(${x1}|${y1}) and Q(${x2}|${y2}). What is the slope m?`),
    answer: m, traps: [{ value: dx / (y2 - y1) === 0 || !Number.isFinite(dx / (y2 - y1)) ? m + 1 : dx / (y2 - y1), tag: "generic" }],
    hint: t("m = (y₂ − y₁) : (x₂ − x₁)", "m = (y₂ − y₁) : (x₂ − x₁)", "m = (y₂ − y₁) : (x₂ − x₁)"), solution: [same(`m = (${y2} − (${y1})) : (${x2} − (${x1})) = ${m}`)],
  });
});

const intercept = def("g8_intercept", B1, t("Geradengleichung", "Equazione della retta", "Equation of a line"), (level, rng) => {
  const m = nz(rng, -5, 5), tt = nz(rng, -9, 9), x0 = nz(rng, -5, 5);
  const y0 = m * x0 + tt;
  if (level === 1) {
    return numEx({
      type: "g8_intercept", block: B1, level, params: { m, t: tt },
      prompt: t(`Eine Gerade hat die Gleichung ${fx(m, tt)}. Bei welchem y-Wert schneidet sie die y-Achse?`, `Una retta ha equazione ${fx(m, tt)}. In che valore di y taglia l'asse y?`, `A line has the equation ${fx(m, tt)}. At which y-value does it cross the y-axis?`),
      answer: tt, hint: t("Der y-Achsenabschnitt ist t.", "L'intercetta con l'asse y è t.", "The y-intercept is t."), solution: [same(`t = ${tt}`)],
    });
  }
  if (level === 2) {
    return numEx({
      type: "g8_intercept", block: B1, level, params: { m, t: tt },
      prompt: t(`Wo schneidet die Gerade ${fx(m, tt)} die x-Achse? Gib die Nullstelle an (als Dezimalzahl).`, `Dove la retta ${fx(m, tt)} taglia l'asse x? Dai lo zero (come decimale).`, `Where does the line ${fx(m, tt)} cross the x-axis? Give the zero (as a decimal).`),
      answer: -tt / m, hint: t("Setze y = 0 und löse nach x.", "Poni y = 0 e risolvi per x.", "Set y = 0 and solve for x."), solution: [same(`0 = ${m}x ${sg(tt)} ${Math.abs(tt)} → x = ${d(-tt / m)}`)],
    });
  }
  return numEx({
    type: "g8_intercept", block: B1, level, params: { m, x0, y0 },
    prompt: t(`Eine Gerade hat die Steigung m = ${m} und geht durch P(${x0}|${y0}). Wie groß ist t in y = mx + t?`, `Una retta ha pendenza m = ${m} e passa per P(${x0}|${y0}). Quanto vale t in y = mx + t?`, `A line has slope m = ${m} and passes through P(${x0}|${y0}). What is t in y = mx + t?`),
    answer: tt, traps: [{ value: y0 + m * x0, tag: "sign-bracket" }], hint: t("Setze P und m in y = mx + t ein und löse nach t.", "Inserisci P e m in y = mx + t e risolvi per t.", "Put P and m into y = mx + t and solve for t."),
    solution: [same(`${y0} = ${m}·(${x0}) + t`), same(`t = ${tt}`)],
  });
});

const intersect = def("g8_intersection", B1, t("Schnittpunkt zweier Geraden", "Intersezione di due rette", "Intersection of two lines"), (level, rng) => {
  const x = nz(rng, -6, 6);
  let m1 = nz(rng, -4, 5), m2 = nz(rng, -4, 5);
  if (m1 === m2) m2 += 1;
  const t1 = nz(rng, -8, 8);
  const t2 = t1 + (m1 - m2) * x; // m1x + t1 = m2x + t2
  const askY = level === 3;
  return numEx({
    type: "g8_intersection", block: B1, level, params: { m1, t1, m2, t2, x, askY: askY ? 1 : 0 },
    prompt: t(`Die Geraden ${fx(m1, t1)} und ${fx(m2, t2)} schneiden sich. Wie ${askY ? "lautet die y-Koordinate" : "lautet die x-Koordinate"} des Schnittpunkts?`,
      `Le rette ${fx(m1, t1)} e ${fx(m2, t2)} si intersecano. Qual è la coordinata ${askY ? "y" : "x"} del punto di intersezione?`,
      `The lines ${fx(m1, t1)} and ${fx(m2, t2)} intersect. What is the ${askY ? "y" : "x"}-coordinate of the intersection?`),
    answer: askY ? m1 * x + t1 : x, hint: t("Setze die beiden Funktionsterme gleich.", "Poni uguali le due espressioni.", "Set the two function terms equal."),
    solution: [same(`${m1}x ${sg(t1)} ${Math.abs(t1)} = ${m2}x ${sg(t2)} ${Math.abs(t2)}`), same(`x = ${x}${askY ? `,  y = ${m1 * x + t1}` : ""}`)],
  });
});

const proportion = def("g8_proportional", B1, t("Proportional und antiproportional", "Proporzionale e inversamente proporzionale", "Direct and inverse proportion"), (level, rng) => {
  const inverse = level === 3 || (level === 2 && rng() < 0.5);
  if (!inverse) {
    const n1 = ri(rng, 2, 8), price = pick(rng, [0.5, 0.8, 1.2, 1.5, 2.5, 3]);
    const n2 = n1 + ri(rng, 1, 8);
    return numEx({
      type: "g8_proportional", block: B1, level, params: { n1, price, n2, inv: 0 }, unit: "€",
      prompt: t(`${n1} Hefte kosten zusammen ${d(n1 * price)} €. Wie viel kosten ${n2} Hefte?`, `${n1} quaderni costano insieme ${d(n1 * price)} €. Quanto costano ${n2} quaderni?`, `${n1} notebooks cost ${d(n1 * price)} € together. How much do ${n2} notebooks cost?`),
      answer: n2 * price, hint: t("Je mehr Hefte, desto mehr Geld: proportional. Erst den Preis für ein Heft bestimmen.", "Più quaderni, più soldi: proporzionale. Trova prima il prezzo di un quaderno.", "More notebooks, more money: proportional. First find the price of one."),
      solution: [same(`${d(n1 * price)} : ${n1} = ${d(price)}`), same(`${d(price)} · ${n2} = ${d(n2 * price)} €`)],
    });
  }
  const w1 = pick(rng, [2, 3, 4, 6]), days = pick(rng, [6, 8, 10, 12]), w2 = w1 * pick(rng, [2, 3]);
  return numEx({
    type: "g8_proportional", block: B1, level, params: { w1, days, w2, inv: 1 }, unit: t("Tage", "giorni", "days").de,
    prompt: t(`${w1} Arbeiter brauchen für eine Arbeit ${days * w2 / w1 * 1} Tage. Wie lange brauchen ${w2} Arbeiter (gleiche Leistung)?`, `${w1} operai impiegano ${days * w2 / w1} giorni per un lavoro. Quanto impiegano ${w2} operai (stesso rendimento)?`, `${w1} workers need ${days * w2 / w1} days for a job. How long do ${w2} workers need (same rate)?`),
    answer: days, traps: [{ value: (days * w2 / w1) * (w2 / w1), tag: "dreisatz-inverse" }],
    hint: t("Mehr Arbeiter, weniger Zeit: antiproportional – das Produkt bleibt gleich.", "Più operai, meno tempo: inversamente proporzionale – il prodotto resta uguale.", "More workers, less time: inversely proportional – the product stays constant."),
    solution: [same(`${w1} · ${days * w2 / w1} = ${w1 * days * w2 / w1}`), same(`${w1 * days * w2 / w1} : ${w2} = ${days}`)],
  });
});

const inequality = def("g8_inequality", B1, t("Lineare Ungleichungen", "Disequazioni lineari", "Linear inequalities"), (level, rng) => {
  const a = level === 3 ? -ri(rng, 2, 5) : ri(rng, 2, 6), b = nz(rng, -10, 10), c = nz(rng, -12, 12);
  // a x + b > c  → a>0: x > (c-b)/a ; a<0: x < (c-b)/a. Chiedi il più piccolo (o grande) intero.
  const bound = (c - b) / a;
  const wantSmall = a > 0;
  const k = Number.isInteger(bound) ? (wantSmall ? bound + 1 : bound - 1) : (wantSmall ? Math.ceil(bound) : Math.floor(bound));
  return numEx({
    type: "g8_inequality", block: B1, level, params: { a, b, c },
    prompt: t(`${a}x ${sg(b)} ${Math.abs(b)} > ${c}. Welches ist die ${wantSmall ? "kleinste" : "größte"} ganze Zahl, die die Ungleichung erfüllt?`, `${a}x ${sg(b)} ${Math.abs(b)} > ${c}. Qual è il ${wantSmall ? "più piccolo" : "più grande"} numero intero che soddisfa la disequazione?`, `${a}x ${sg(b)} ${Math.abs(b)} > ${c}. What is the ${wantSmall ? "smallest" : "largest"} integer satisfying the inequality?`),
    answer: k, traps: [{ value: Number.isInteger(bound) ? bound : (wantSmall ? Math.floor(bound) : Math.ceil(bound)), tag: "generic" }],
    hint: a < 0 ? t("Beim Teilen durch eine negative Zahl dreht sich das Ungleichheitszeichen um!", "Dividendo per un numero negativo il verso della disuguaglianza si inverte!", "Dividing by a negative number reverses the inequality sign!")
      : t("Wie bei Gleichungen lösen; „>“ heißt: der Grenzwert selbst gehört nicht dazu.", "Come per le equazioni; „>“ significa che il valore limite non è incluso.", "Solve like an equation; “>” means the boundary value itself is excluded."),
    solution: [same(`${a}x > ${c - b}`), same(`x ${a > 0 ? ">" : "<"} ${d(bound)}`)],
  });
});

// ---------------------------------------------------------------- Bruchterme
const domain = def("g8_domain", B2, t("Definitionsmenge", "Insieme di definizione", "Domain"), (level, rng) => {
  if (level === 1) {
    const a = nz(rng, -9, 9);
    return numEx({
      type: "g8_domain", block: B2, level, params: { a },
      prompt: t(`Für welche Zahl ist 1/(x ${sg(-a)} ${Math.abs(a)}) nicht definiert?`, `Per quale numero 1/(x ${sg(-a)} ${Math.abs(a)}) non è definito?`, `For which number is 1/(x ${sg(-a)} ${Math.abs(a)}) not defined?`),
      answer: a, traps: [{ value: -a, tag: "sign-bracket" }], hint: t("Der Nenner darf nicht 0 werden.", "Il denominatore non può essere 0.", "The denominator must not be 0."), solution: [same(`x ${sg(-a)} ${Math.abs(a)} = 0 → x = ${a}`)],
    });
  }
  if (level === 2) {
    const k = ri(rng, 2, 5), a = nz(rng, -5, 5);
    return numEx({
      type: "g8_domain", block: B2, level, params: { k, a },
      prompt: t(`Für welche Zahl ist 3/(${k}x ${sg(-k * a)} ${Math.abs(k * a)}) nicht definiert?`, `Per quale numero 3/(${k}x ${sg(-k * a)} ${Math.abs(k * a)}) non è definito?`, `For which number is 3/(${k}x ${sg(-k * a)} ${Math.abs(k * a)}) not defined?`),
      answer: a, hint: t("Nenner gleich 0 setzen und lösen.", "Poni il denominatore uguale a 0 e risolvi.", "Set the denominator to 0 and solve."), solution: [same(`${k}x ${sg(-k * a)} ${Math.abs(k * a)} = 0 → x = ${a}`)],
    });
  }
  let a = nz(rng, -6, 6), b = nz(rng, -6, 6);
  if (a === b) b += 1;
  const small = Math.min(a, b);
  return numEx({
    type: "g8_domain", block: B2, level, params: { a, b },
    prompt: t(`Der Term 5/((x ${sg(-a)} ${Math.abs(a)})(x ${sg(-b)} ${Math.abs(b)})) ist für zwei Zahlen nicht definiert. Welche ist die kleinere?`, `Il termine 5/((x ${sg(-a)} ${Math.abs(a)})(x ${sg(-b)} ${Math.abs(b)})) non è definito per due numeri. Qual è il minore?`, `The term 5/((x ${sg(-a)} ${Math.abs(a)})(x ${sg(-b)} ${Math.abs(b)})) is not defined for two numbers. Which is the smaller one?`),
    answer: small, hint: t("Ein Produkt ist 0, wenn ein Faktor 0 ist.", "Un prodotto è 0 se un fattore è 0.", "A product is 0 if one factor is 0."), solution: [same(`x = ${a}  oder  x = ${b}`)],
  });
});

const fracTerm = def("g8_fraction_term", B2, t("Bruchterme kürzen", "Semplificare termini frazionari", "Reducing fraction terms"), (level, rng) => {
  const a = ri(rng, 2, 9), k = ri(rng, 2, 6);
  if (level === 1) {
    return choiceEx({
      type: "g8_fraction_term", block: B2, level, params: { a, k },
      prompt: same(`${a * k}x / ${a}  = ?`), correct: `${k}x`,
      wrong: [{ text: `${k}` }, { text: `${a * k}` }, { text: `${a}x` }],
      hint: t("Kürze den gemeinsamen Faktor.", "Semplifica il fattore comune.", "Cancel the common factor."), solution: [same(`${a * k}x / ${a} = ${k}x`)],
    }, rng);
  }
  if (level === 2) {
    return choiceEx({
      type: "g8_fraction_term", block: B2, level, params: { a, k },
      prompt: same(`(${k}x + ${k * a}) / ${k} = ?`), correct: `x + ${a}`,
      wrong: [{ text: `x + ${k * a}`, tag: "generic" }, { text: `${k}x + ${a}` }, { text: `x + ${k}` }, { text: `${a}` }],
      hint: t("Kürzen darf man nur Faktoren – klammere zuerst aus.", "Si semplificano solo i fattori – metti prima in evidenza.", "You can only cancel factors – factor out first."), solution: [same(`${k}(x + ${a}) / ${k} = x + ${a}`)],
    }, rng);
  }
  return choiceEx({
    type: "g8_fraction_term", block: B2, level, params: { a },
    prompt: same(`(x² − ${a * a}) / (x + ${a}) = ?`), correct: `x − ${a}`,
    wrong: [{ text: `x + ${a}` }, { text: `x − ${a * a}` }, { text: `x² − ${a}` }, { text: `x − ${a}/${a}` }],
    hint: t("Zähler mit der 3. binomischen Formel zerlegen: (x+a)(x−a).", "Scomponi il numeratore con la 3ª formula: (x+a)(x−a).", "Factor the numerator with the 3rd binomial formula: (x+a)(x−a)."), solution: [same(`(x + ${a})(x − ${a}) / (x + ${a}) = x − ${a}`)],
  }, rng);
});

const fracEq = def("g8_fraction_eq", B2, t("Bruchgleichungen", "Equazioni frazionarie", "Fractional equations"), (level, rng) => {
  const x = nz(rng, -8, 8);
  if (level === 1) {
    const k = ri(rng, 2, 6);
    return numEx({
      type: "g8_fraction_eq", block: B2, level, params: { x, num: k * x },
      prompt: same(`${k * x}/x = ${k}  (x ≠ 0)`), answer: x, hint: t("Beide Seiten mit x multiplizieren.", "Moltiplica entrambi i membri per x.", "Multiply both sides by x."), solution: [same(`${k * x} = ${k}·x → x = ${x}`)],
    });
  }
  if (level === 2) {
    const c = nz(rng, -5, 5), k = ri(rng, 2, 5);
    const den = x + c === 0 ? 1 : x + c;
    const xx = den - c;
    return numEx({
      type: "g8_fraction_eq", block: B2, level, params: { x: xx, c, k },
      prompt: same(`${k * den}/(x ${sg(c)} ${Math.abs(c)}) = ${k}`), answer: xx,
      hint: t("Mit dem Nenner multiplizieren, dann nach x auflösen.", "Moltiplica per il denominatore, poi risolvi per x.", "Multiply by the denominator, then solve for x."), solution: [same(`${k * den} = ${k}(x ${sg(c)} ${Math.abs(c)})`), same(`x = ${xx}`)],
    });
  }
  const a = ri(rng, 1, 5), b = ri(rng, 2, 6);
  // a/x + b/x = s/x ... usare (a+b)/x = (a+b)/x0 -> x = x0
  let x0 = ri(rng, 2, 9);
  if (x0 === a + b) x0 += 1;
  return numEx({
    type: "g8_fraction_eq", block: B2, level, params: { a, b, x0 },
    prompt: same(`${a}/x + ${b}/x = ${(a + b)}/${x0}`), answer: x0,
    hint: t("Gleichnamige Brüche zusammenfassen: (a+b)/x.", "Raggruppa frazioni con stesso denominatore: (a+b)/x.", "Combine fractions with the same denominator: (a+b)/x."), solution: [same(`${a + b}/x = ${a + b}/${x0} → x = ${x0}`)],
  });
});

// ---------------------------------------------------------------- Laplace
const laplace = def("g8_laplace", B3, t("Laplace-Wahrscheinlichkeit", "Probabilità di Laplace", "Laplace probability"), (level, rng) => {
  let fav: number, tot: number, text: L3;
  type L3 = [string, string, string];
  if (level === 1) {
    const set = pick(rng, [[2, "eine gerade Zahl", "un numero pari", "an even number", 3], [3, "eine Zahl größer als 4", "un numero maggiore di 4", "a number greater than 4", 2], [4, "die Zahl 6", "il numero 6", "the number 6", 1], [5, "eine Primzahl", "un numero primo", "a prime number", 3]] as const);
    tot = 6; fav = set[4]; text = [`Ein Würfel wird einmal geworfen. Wie wahrscheinlich ist ${set[1]}?`, `Si lancia un dado una volta. Qual è la probabilità di ${set[2]}?`, `A die is rolled once. What is the probability of ${set[3]}?`];
  } else if (level === 2) {
    const r = ri(rng, 2, 7), bl = ri(rng, 2, 7), g = ri(rng, 1, 5);
    tot = r + bl + g;
    const colour = pick(rng, [["rot", "rossa", "red", r], ["blau", "blu", "blue", bl], ["grün", "verde", "green", g]] as const);
    fav = colour[3];
    text = [`In einer Urne liegen ${r} rote, ${bl} blaue und ${g} grüne Kugeln. Eine Kugel wird gezogen. P(${colour[0]}) = ?`, `In un'urna ci sono ${r} palline rosse, ${bl} blu e ${g} verdi. Si estrae una pallina. P(${colour[1]}) = ?`, `An urn holds ${r} red, ${bl} blue and ${g} green balls. One ball is drawn. P(${colour[2]}) = ?`];
  } else {
    const s = ri(rng, 3, 11);
    fav = s <= 7 ? s - 1 : 13 - s; tot = 36;
    text = [`Zwei Würfel werden geworfen. Wie wahrscheinlich ist die Augensumme ${s}?`, `Si lanciano due dadi. Qual è la probabilità che la somma sia ${s}?`, `Two dice are rolled. What is the probability that the sum is ${s}?`];
  }
  const correct = fracText(fav, tot);
  return choiceEx({
    type: "g8_laplace", block: B3, level, params: { fav, tot },
    prompt: t(text[0], text[1], text[2]), correct,
    wrong: [{ text: fracText(Math.min(fav + 1, tot - 1), tot) }, { text: fracText(tot - fav, tot) }, { text: fracText(fav, tot - fav) }, { text: fracText(Math.max(fav - 1, 1), tot) }],
    hint: t("P = günstige Ergebnisse : alle möglichen Ergebnisse (alle gleich wahrscheinlich).", "P = casi favorevoli : casi possibili (tutti equiprobabili).", "P = favourable outcomes : all possible outcomes (all equally likely)."),
    solution: [same(`P = ${fav}/${tot} = ${correct}`)],
  }, rng);
});

// ---------------------------------------------------------------- Gleichungssysteme
const system = def("g8_system", B4, t("Lineare Gleichungssysteme", "Sistemi lineari", "Linear systems"), (level, rng) => {
  const x = nz(rng, -6, 8), y = nz(rng, -6, 8);
  if (level === 1) {
    return numEx({
      type: "g8_system", block: B4, level, params: { x, y, kind: 1 },
      prompt: same(`x + y = ${x + y}  und  x − y = ${x - y}.  x = ?`), answer: x,
      hint: t("Beide Gleichungen addieren: y fällt weg.", "Somma le due equazioni: y sparisce.", "Add the two equations: y cancels."), solution: [same(`2x = ${2 * x}`), same(`x = ${x}, y = ${y}`)],
    });
  }
  if (level === 2) {
    const m = nz(rng, -3, 4), tt = y - m * x;
    const b = ri(rng, 1, 3);
    return numEx({
      type: "g8_system", block: B4, level, params: { x, y, m, t: tt, b },
      prompt: same(`y = ${m}x ${sg(tt)} ${Math.abs(tt)}  und  x + ${b === 1 ? "" : b}y = ${x + b * y}.  y = ?`), answer: y,
      hint: t("Setze y aus der ersten Gleichung in die zweite ein (Einsetzungsverfahren).", "Sostituisci y della prima nella seconda (metodo di sostituzione).", "Substitute y from the first equation into the second."),
      solution: [same(`x + ${b === 1 ? "" : b}(${m}x ${sg(tt)} ${Math.abs(tt)}) = ${x + b * y}`), same(`x = ${x}, y = ${y}`)],
    });
  }
  let a1: number, b1: number, a2: number, b2: number;
  do { a1 = ri(rng, 1, 4); b1 = nz(rng, -4, 4); a2 = nz(rng, -4, 4); b2 = nz(rng, -4, 4); } while (a1 * b2 - a2 * b1 === 0);
  const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
  const eq = (a: number, b: number, c: number) => `${a === 1 ? "" : a === -1 ? "−" : a}x ${sg(b)} ${Math.abs(b) === 1 ? "" : Math.abs(b)}y = ${c}`;
  const askY = rng() < 0.5;
  return numEx({
    type: "g8_system", block: B4, level, params: { a1, b1, c1, a2, b2, c2, askY: askY ? 1 : 0 },
    prompt: same(`${eq(a1, b1, c1)}  und  ${eq(a2, b2, c2)}.  ${askY ? "y" : "x"} = ?`), answer: askY ? y : x,
    hint: t("Additionsverfahren: eine Gleichung so multiplizieren, dass beim Addieren eine Variable wegfällt.", "Metodo di addizione: moltiplica un'equazione in modo che una variabile sparisca sommando.", "Addition method: scale an equation so one variable cancels when adding."),
    solution: [same(`x = ${x}, y = ${y}`)],
  });
});

// ---------------------------------------------------------------- Kreis und Zylinder
const circle = def("g8_circle", B5, t("Kreis: Umfang und Fläche", "Cerchio: circonferenza e area", "Circle: circumference and area"), (level, rng) => {
  const r = level === 1 ? ri(rng, 1, 10) : level === 2 ? ri(rng, 2, 15) : ri(rng, 2, 12);
  if (level === 1) {
    return numEx({
      type: "g8_circle", block: B5, level, params: { r, kind: "U" }, unit: "cm", tolerance: 0.005,
      prompt: t(`Ein Kreis hat den Radius r = ${r} cm. Berechne den Umfang mit π ≈ 3,14.`, `Un cerchio ha raggio r = ${r} cm. Calcola la circonferenza con π ≈ 3,14.`, `A circle has radius r = ${r} cm. Work out the circumference with π ≈ 3.14.`),
      answer: round(2 * PI * r), traps: [{ value: round(PI * r * r), tag: "area-perimeter" }], hint: t("U = 2 · π · r", "U = 2 · π · r", "U = 2 · π · r"), solution: [same(`U = 2 · 3,14 · ${r} = ${d(2 * PI * r)} cm`)],
    });
  }
  if (level === 2) {
    return numEx({
      type: "g8_circle", block: B5, level, params: { r, kind: "A" }, unit: "cm²", tolerance: 0.005,
      prompt: t(`Ein Kreis hat den Durchmesser ${2 * r} cm. Berechne den Flächeninhalt mit π ≈ 3,14.`, `Un cerchio ha diametro ${2 * r} cm. Calcola l'area con π ≈ 3,14.`, `A circle has diameter ${2 * r} cm. Work out the area with π ≈ 3.14.`),
      answer: round(PI * r * r), traps: [{ value: round(PI * 4 * r * r), tag: "generic" }], hint: t("Erst den Radius (halber Durchmesser), dann A = π · r².", "Prima il raggio (metà del diametro), poi A = π · r².", "First the radius (half the diameter), then A = π · r²."),
      solution: [same(`r = ${r} cm`), same(`A = 3,14 · ${r}² = ${d(PI * r * r)} cm²`)],
    });
  }
  const R = r + ri(rng, 1, 5);
  return numEx({
    type: "g8_circle", block: B5, level, params: { r, R }, unit: "cm²", tolerance: 0.005,
    prompt: t(`Ein Kreisring hat den äußeren Radius ${R} cm und den inneren Radius ${r} cm. Berechne seinen Flächeninhalt (π ≈ 3,14).`, `Una corona circolare ha raggio esterno ${R} cm e interno ${r} cm. Calcola l'area (π ≈ 3,14).`, `A ring has outer radius ${R} cm and inner radius ${r} cm. Work out its area (π ≈ 3.14).`),
    answer: round(PI * (R * R - r * r)), hint: t("A = π · (R² − r²)", "A = π · (R² − r²)", "A = π · (R² − r²)"), solution: [same(`A = 3,14 · (${R}² − ${r}²) = ${d(PI * (R * R - r * r))} cm²`)],
  });
});

const cylinder = def("g8_cylinder", B5, t("Zylinder", "Cilindro", "Cylinder"), (level, rng) => {
  const r = ri(rng, 1, 8), h = ri(rng, 2, 15);
  if (level === 1) {
    return numEx({
      type: "g8_cylinder", block: B5, level, params: { r, h, kind: "V" }, unit: "cm³", tolerance: 0.005,
      prompt: t(`Ein Zylinder hat den Radius ${r} cm und die Höhe ${h} cm. Berechne das Volumen (π ≈ 3,14).`, `Un cilindro ha raggio ${r} cm e altezza ${h} cm. Calcola il volume (π ≈ 3,14).`, `A cylinder has radius ${r} cm and height ${h} cm. Work out the volume (π ≈ 3.14).`),
      answer: round(PI * r * r * h), hint: t("V = Grundfläche · Höhe = π · r² · h", "V = area di base · altezza = π · r² · h", "V = base area · height = π · r² · h"), solution: [same(`V = 3,14 · ${r}² · ${h} = ${d(PI * r * r * h)} cm³`)],
    });
  }
  if (level === 2) {
    return numEx({
      type: "g8_cylinder", block: B5, level, params: { r, h, kind: "M" }, unit: "cm²", tolerance: 0.005,
      prompt: t(`Ein Zylinder hat den Radius ${r} cm und die Höhe ${h} cm. Berechne die Mantelfläche (π ≈ 3,14).`, `Un cilindro ha raggio ${r} cm e altezza ${h} cm. Calcola la superficie laterale (π ≈ 3,14).`, `A cylinder has radius ${r} cm and height ${h} cm. Work out the lateral surface (π ≈ 3.14).`),
      answer: round(2 * PI * r * h), traps: [{ value: round(PI * r * r * h), tag: "generic" }], hint: t("Der Mantel ist ein Rechteck: Umfang · Höhe.", "La superficie laterale è un rettangolo: circonferenza · altezza.", "The lateral surface is a rectangle: circumference · height."), solution: [same(`M = 2 · 3,14 · ${r} · ${h} = ${d(2 * PI * r * h)} cm²`)],
    });
  }
  const rr = r * 5, hh = h * 5;
  const l2 = round((PI * rr * rr * hh) / 1000);
  return numEx({
    type: "g8_cylinder", block: B5, level, params: { r: rr, h: hh, kind: "L" }, unit: "l", tolerance: 0.005,
    prompt: t(`Ein zylindrischer Eimer hat den Radius ${rr} cm und die Höhe ${hh} cm. Wie viele Liter passen hinein (π ≈ 3,14)?`, `Un secchio cilindrico ha raggio ${rr} cm e altezza ${hh} cm. Quanti litri contiene (π ≈ 3,14)?`, `A cylindrical bucket has radius ${rr} cm and height ${hh} cm. How many litres does it hold (π ≈ 3.14)?`),
    answer: l2, traps: [{ value: round(PI * rr * rr * hh), tag: "unit-factor" }], hint: t("V in cm³ berechnen, dann : 1000 für Liter.", "Calcola V in cm³, poi : 1000 per i litri.", "Work out V in cm³, then : 1000 for litres."), solution: [same(`V = 3,14 · ${rr}² · ${hh} = ${d(PI * rr * rr * hh)} cm³`), same(`= ${d(l2)} l`)],
  });
});

export const GRADE8_DEFS: ExerciseDef<ExerciseLevel>[] = [
  linValue, slope, intercept, intersect, proportion, inequality, domain, fracTerm, fracEq, laplace, system, circle, cylinder,
];
