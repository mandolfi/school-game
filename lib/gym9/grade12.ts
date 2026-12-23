// Matematica Gymnasium classe 12 (Qualifikationsphase, LehrplanPLUS Bayern G9): Integralrechnung
// (Stammfunktion, bestimmtes Integral, Flächen, Mittelwert, Hauptsatz, Rotationsvolumen, Bestandsänderung),
// Normalverteilung e einseitiger Signifikanztest.
// ATTENZIONE: la ripartizione ufficiale tra 12ª e 13ª è ancora in aggiornamento (G9): da ricontrollare.
import { build, def, mcL, num, pick, poly, ri, riNz, round, same, T, type ExerciseDef, type ExerciseLevel } from "./util.ts";

const B = (s: string) => `g12.${s}`;

/** Stammfunktion A x³ + Bx² + Cx (dalla funzione f = 3A x² + 2B x + C), valutata in x. */
const Fv = (A: number, Bc: number, C: number, x: number) => A * x ** 3 + Bc * x * x + C * x;

const stamm = def("g12_stamm", B("integral"), T("Stammfunktion", "Primitiva"), (level, rng) => {
  if (level === 1) {
    const Bc = riNz(rng, -4, 5); const C = ri(rng, -6, 6); const x0 = ri(rng, 1, 4);
    return build({
      type: "g12_stamm", block: B("integral"), level, params: { Bc, C, x0 },
      prompt: T(`f(x) = ${poly([2 * Bc, C])}. F ist die Stammfunktion mit F(0) = 0. F(${x0}) = ?`, `f(x) = ${poly([2 * Bc, C])}. F è la primitiva con F(0) = 0. F(${x0}) = ?`), answer: Fv(0, Bc, C, x0),
      hint: T("Aufleiten: xⁿ → xⁿ⁺¹/(n+1). Konstante c = 0.", "Integra: xⁿ → xⁿ⁺¹/(n+1). Costante c = 0."), solution: same(`F(x) = ${poly([Bc, C, 0])},  F(${x0}) = ${Fv(0, Bc, C, x0)}`),
    });
  }
  const A = riNz(rng, -3, 3); const Bc = ri(rng, -3, 3); const C = ri(rng, -6, 6);
  const f = poly([3 * A, 2 * Bc, C]); const x0 = ri(rng, -2, 3);
  if (level === 2) {
    return build({
      type: "g12_stamm", block: B("integral"), level, params: { A, Bc, C, x0 },
      prompt: T(`f(x) = ${f}. F ist die Stammfunktion mit F(0) = 0. F(${num(x0)}) = ?`, `f(x) = ${f}. F è la primitiva con F(0) = 0. F(${num(x0)}) = ?`), answer: Fv(A, Bc, C, x0),
      hint: T("Jeden Summanden einzeln aufleiten.", "Integra ogni addendo."), solution: same(`F(x) = ${poly([A, Bc, C, 0])},  F(${num(x0)}) = ${Fv(A, Bc, C, x0)}`),
    });
  }
  const p = ri(rng, -2, 2); const q = ri(rng, -5, 5);
  const ans = q + Fv(A, Bc, C, x0) - Fv(A, Bc, C, p);
  return build({
    type: "g12_stamm", block: B("integral"), level, params: { A, Bc, C, p, q, x0 },
    prompt: T(`f(x) = ${f}. F ist die Stammfunktion mit F(${num(p)}) = ${num(q)}. F(${num(x0)}) = ?`, `f(x) = ${f}. F è la primitiva con F(${num(p)}) = ${num(q)}. F(${num(x0)}) = ?`), answer: ans,
    hint: T("Stammfunktion G ohne Konstante bilden, dann F(x) = G(x) + c mit der Bedingung.", "Calcola una primitiva G senza costante, poi F(x) = G(x) + c con la condizione data."), solution: same(`c = ${num(q - Fv(A, Bc, C, p))}, F(${num(x0)}) = ${ans}`),
  });
});

const integral = def("g12_integral", B("integral"), T("Bestimmtes Integral", "Integrale definito"), (level, rng) => {
  const Bc = level === 1 ? riNz(rng, -3, 3) : ri(rng, -3, 3); const C = ri(rng, -5, 5);
  let lo = level === 1 ? 0 : ri(rng, -2, 1), hi = lo + ri(rng, 1, 4);
  if (level === 3 && rng() < 0.5) { lo = ri(rng, -3, 0); hi = ri(rng, 1, 3); }
  let f: string, ans: number;
  if (level === 1) { f = poly([2 * Bc, C]); ans = Fv(0, Bc, C, hi) - Fv(0, Bc, C, lo); }
  else if (level === 2) {
    const a2 = riNz(rng, -3, 3); f = poly([3 * a2, 2 * Bc, C]); ans = Fv(a2, Bc, C, hi) - Fv(a2, Bc, C, lo);
  } else {
    // f = 4A x³ + 3c x² + 2B x + C  mit Stammfunktion F = A x⁴ + c x³ + B x² + C x
    const A = riNz(rng, -2, 2); const c3 = ri(rng, -2, 2);
    const F4 = (x: number) => A * x ** 4 + c3 * x ** 3 + Bc * x * x + C * x;
    f = poly([4 * A, 3 * c3, 2 * Bc, C]); ans = F4(hi) - F4(lo);
  }
  return build({
    type: "g12_integral", block: B("integral"), level, params: { Bc, C, lo, hi, f },
    prompt: same(`∫ von ${num(lo)} bis ${num(hi)} (${f}) dx = ?`), answer: ans,
    hint: T("Stammfunktion F bilden, dann F(b) − F(a).", "Trova la primitiva F, poi F(b) − F(a)."), solution: same(`F(${num(hi)}) − F(${num(lo)}) = ${ans}`),
  });
});

const flaeche = def("g12_flaeche", B("integral"), T("Flächeninhalt", "Area"), (level, rng) => {
  if (level === 1) {
    const c = ri(rng, 1, 6); const b = ri(rng, 2, 6);
    return build({
      type: "g12_flaeche", block: B("integral"), level, params: { c, b },
      prompt: T(`Die Fläche zwischen dem Graphen von f(x) = ${c}x, der x-Achse und der Geraden x = ${b} (ab x = 0). Inhalt?`, `L'area tra il grafico di f(x) = ${c}x, l'asse x e la retta x = ${b} (da x = 0). Valore?`),
      answer: (c * b * b) / 2, tolerance: 0.01, hint: T("∫ von 0 bis b (c·x) dx = c·b²/2.", "∫ da 0 a b (c·x) dx = c·b²/2."), solution: same(`${c}·${b}²/2 = ${num((c * b * b) / 2)}`),
    });
  }
  if (level === 2) {
    const a = pick(rng, [1, 2, 3, 6]); const d = pick(rng, [2, 3, 4, 6]); const p = ri(rng, -4, 2);
    const area = (a * d ** 3) / 6;
    return build({
      type: "g12_flaeche", block: B("integral"), level, params: { a, p, d },
      prompt: T(`f(x) = ${num(-a)}·(x ${p > 0 ? "−" : "+"} ${Math.abs(p)})(x ${p + d > 0 ? "−" : "+"} ${Math.abs(p + d)}). Die Fläche zwischen Graph und x-Achse (zwischen den Nullstellen) hat den Inhalt? (2 Dezimalen)`, `f(x) = ${num(-a)}·(x ${p > 0 ? "−" : "+"} ${Math.abs(p)})(x ${p + d > 0 ? "−" : "+"} ${Math.abs(p + d)}). L'area tra grafico e asse x (tra gli zeri) vale? (2 decimali)`),
      answer: area, tolerance: 0.011, hint: T("Nullstellen sind die Grenzen. Für eine Parabel mit Nullstellen im Abstand d gilt A = |a|·d³/6.", "Gli zeri sono i limiti. Per una parabola con zeri a distanza d vale A = |a|·d³/6."), solution: same(`A = ${a}·${d}³/6 = ${num(round(area, 2))}`),
    });
  }
  const k = pick(rng, [2, 3, 4, 6]);
  return build({
    type: "g12_flaeche", block: B("integral"), level, params: { k },
    prompt: T(`Die Graphen von f(x) = x² und g(x) = ${k}x schließen eine Fläche ein. Inhalt? (2 Dezimalen)`, `I grafici di f(x) = x² e g(x) = ${k}x racchiudono una regione. Area? (2 decimali)`),
    answer: k ** 3 / 6, tolerance: 0.011, hint: T("Schnittstellen 0 und k; A = ∫ (g − f) dx.", "Intersezioni 0 e k; A = ∫ (g − f) dx."), solution: same(`∫ von 0 bis ${k} (${k}x − x²) dx = ${k}³/6 = ${num(round(k ** 3 / 6, 2))}`),
  });
});

const mittel = def("g12_mittel", B("integral"), T("Mittelwert", "Valore medio"), (level, rng) => {
  if (level === 1) {
    const k = riNz(rng, -4, 5); const b = ri(rng, 2, 8);
    return build({
      type: "g12_mittel", block: B("integral"), level, params: { k, b },
      prompt: T(`Mittelwert von f(x) = ${num(2 * k)}x auf [0; ${b}]?`, `Valore medio di f(x) = ${num(2 * k)}x su [0; ${b}]?`), answer: k * b,
      hint: T("m = 1/(b−a) · ∫ f(x) dx", "m = 1/(b−a) · ∫ f(x) dx"), solution: same(`m = (1/${b}) · ${k}·${b}² = ${k * b}`),
    });
  }
  if (level === 2) {
    const a = riNz(rng, -3, 4); const b = pick(rng, [3, 6]);
    return build({
      type: "g12_mittel", block: B("integral"), level, params: { a, b },
      prompt: T(`Mittelwert von f(x) = ${num(3 * a)}x² auf [0; ${b}]?`, `Valore medio di f(x) = ${num(3 * a)}x² su [0; ${b}]?`), answer: a * b * b,
      hint: T("m = 1/(b−a) · ∫ f(x) dx", "m = 1/(b−a) · ∫ f(x) dx"), solution: same(`m = (1/${b}) · ${a}·${b}³ = ${a * b * b}`),
    });
  }
  const a = ri(rng, 1, 4); const c = ri(rng, -5, 5); const p = ri(rng, 0, 2); const q = p + ri(rng, 1, 4);
  const m = ((a * (q ** 3 - p ** 3)) / 3 + c * (q - p)) / (q - p);
  return build({
    type: "g12_mittel", block: B("integral"), level, params: { a, c, p, q },
    prompt: T(`Mittelwert von f(x) = ${poly([a, 0, c])} auf [${p}; ${q}]? (2 Dezimalen)`, `Valore medio di f(x) = ${poly([a, 0, c])} su [${p}; ${q}]? (2 decimali)`), answer: m, tolerance: 0.011,
    hint: T("m = 1/(q−p) · ∫ von p bis q f(x) dx.", "m = 1/(q−p) · ∫ da p a q f(x) dx."), solution: same(`m = ${num(round(m, 2))}`),
  });
});

const hauptsatz = def("g12_hauptsatz", B("integral"), T("Hauptsatz", "Teorema fondamentale"), (level, rng) => {
  const k = ri(rng, -5, 5); const a0 = ri(rng, 0, 3);
  if (level === 1) {
    const x0 = ri(rng, 1, 4);
    return build({
      type: "g12_hauptsatz", block: B("integral"), level, params: { k, a0, x0 },
      prompt: T(`F(x) = ∫ von ${a0} bis x (t² ${k < 0 ? "−" : "+"} ${Math.abs(k)}) dt.  F'(${x0}) = ?`, `F(x) = ∫ da ${a0} a x (t² ${k < 0 ? "−" : "+"} ${Math.abs(k)}) dt.  F'(${x0}) = ?`), answer: x0 * x0 + k,
      hint: T("Hauptsatz: F'(x) = f(x).", "Teorema fondamentale: F'(x) = f(x)."), solution: same(`F'(${x0}) = ${x0}² ${k < 0 ? "−" : "+"} ${Math.abs(k)} = ${x0 * x0 + k}`),
    });
  }
  if (level === 2) {
    const b = ri(rng, 1, 3); const x0 = ri(rng, 1, 4);
    return build({
      type: "g12_hauptsatz", block: B("integral"), level, params: { b, x0 },
      prompt: same(`F(x) = ∫ von 0 bis x (3t² + ${2 * b}t) dt.  F(${x0}) = ?`), answer: x0 ** 3 + b * x0 * x0,
      hint: T("Stammfunktion von 3t² + 2bt ist t³ + bt².", "La primitiva di 3t² + 2bt è t³ + bt²."), solution: same(`F(x) = x³ + ${b}x² → F(${x0}) = ${x0 ** 3 + b * x0 * x0}`),
    });
  }
  const x0 = ri(rng, 1, 3);
  return build({
    type: "g12_hauptsatz", block: B("integral"), level, params: { k, x0 },
    prompt: T(`G(x) = ∫ von 0 bis x² (t ${k < 0 ? "−" : "+"} ${Math.abs(k)}) dt.  G'(${x0}) = ?`, `G(x) = ∫ da 0 a x² (t ${k < 0 ? "−" : "+"} ${Math.abs(k)}) dt.  G'(${x0}) = ?`), answer: (x0 * x0 + k) * 2 * x0,
    hint: T("Kettenregel: G'(x) = f(x²) · 2x.", "Regola della catena: G'(x) = f(x²) · 2x."), solution: same(`G'(${x0}) = (${x0 * x0} ${k < 0 ? "−" : "+"} ${Math.abs(k)}) · ${2 * x0} = ${(x0 * x0 + k) * 2 * x0}`),
  });
});

const rotation = def("g12_rotation", B("integral"), T("Rotationsvolumen", "Volume di rotazione"), (level, rng) => {
  if (level === 1) {
    const c = ri(rng, 1, 6); const b = ri(rng, 1, 8);
    return build({
      type: "g12_rotation", block: B("integral"), level, params: { c, b },
      prompt: T(`Der Graph von f(x) = ${c} rotiert auf [0; ${b}] um die x-Achse. Volumen V = ? · π`, `Il grafico di f(x) = ${c} ruota su [0; ${b}] attorno all'asse x. Volume V = ? · π`), answer: c * c * b, unit: "· π",
      hint: T("V = π · ∫ f(x)² dx. Das ist ein Zylinder.", "V = π · ∫ f(x)² dx. È un cilindro."), solution: same(`V = π · ${c}² · ${b} = ${c * c * b}π`),
    });
  }
  if (level === 2) {
    const k = ri(rng, 1, 4); const b = pick(rng, [3, 6]);
    return build({
      type: "g12_rotation", block: B("integral"), level, params: { k, b },
      prompt: T(`Der Graph von f(x) = ${k === 1 ? "" : k}x rotiert auf [0; ${b}] um die x-Achse (Kegel). Volumen V = ? · π`, `Il grafico di f(x) = ${k === 1 ? "" : k}x ruota su [0; ${b}] attorno all'asse x (cono). Volume V = ? · π`), answer: (k * k * b ** 3) / 3, unit: "· π",
      hint: T("V = π · ∫ (kx)² dx = π · k² · b³/3", "V = π · ∫ (kx)² dx = π · k² · b³/3"), solution: same(`V = π · ${k * k} · ${b ** 3}/3 = ${(k * k * b ** 3) / 3}π`),
    });
  }
  if (rng() < 0.5) {
    const b = ri(rng, 2, 8);
    return build({
      type: "g12_rotation", block: B("integral"), level, params: { b },
      prompt: T(`Der Graph von f(x) = √x rotiert auf [0; ${b}] um die x-Achse. Volumen V = ? · π`, `Il grafico di f(x) = √x ruota su [0; ${b}] attorno all'asse x. Volume V = ? · π`), answer: (b * b) / 2, tolerance: 0.01, unit: "· π",
      hint: T("f(x)² = x, also V = π · ∫ x dx.", "f(x)² = x, quindi V = π · ∫ x dx."), solution: same(`V = π · ${b}²/2 = ${num(b * b / 2)}π`),
    });
  }
  const b = ri(rng, 1, 4);
  return build({
    type: "g12_rotation", block: B("integral"), level, params: { b },
    prompt: T(`Der Graph von f(x) = x² rotiert auf [0; ${b}] um die x-Achse. Volumen V = ? · π (2 Dezimalen)`, `Il grafico di f(x) = x² ruota su [0; ${b}] attorno all'asse x. Volume V = ? · π (2 decimali)`), answer: b ** 5 / 5, tolerance: 0.011, unit: "· π",
    hint: T("f(x)² = x⁴, also V = π · ∫ x⁴ dx = π · b⁵/5.", "f(x)² = x⁴, quindi V = π · ∫ x⁴ dx = π · b⁵/5."), solution: same(`V = π · ${b ** 5}/5 = ${num(b ** 5 / 5)}π`),
  });
});

const bestand = def("g12_bestand", B("anwend"), T("Bestandsänderung", "Variazione di quantità"), (level, rng) => {
  if (level === 1) {
    const B0 = ri(rng, 10, 100); const r = ri(rng, 2, 9); const t = ri(rng, 2, 10);
    return build({
      type: "g12_bestand", block: B("anwend"), level, params: { B0, r, t },
      prompt: T(`In einem Tank sind ${B0} l. Es fließen ${r} l pro Minute zu. Wie viel Wasser ist nach ${t} Minuten im Tank?`, `In un serbatoio ci sono ${B0} l. Entrano ${r} l al minuto. Quanta acqua c'è dopo ${t} minuti?`), answer: B0 + r * t, unit: "l",
      hint: T("Bestand = Anfangsbestand + Zuflussrate · Zeit.", "Quantità = quantità iniziale + portata · tempo."), solution: same(`${B0} + ${r}·${t} = ${B0 + r * t} l`),
    });
  }
  if (level === 2) {
    const a = 2 * ri(rng, 1, 5); const T_ = ri(rng, 2, 8);
    return build({
      type: "g12_bestand", block: B("anwend"), level, params: { a, T: T_ },
      prompt: T(`Die Zuflussrate ist f(t) = ${a}t (Liter pro Minute). Wie viel Wasser fließt in den ersten ${T_} Minuten zu?`, `La portata è f(t) = ${a}t (litri al minuto). Quanta acqua entra nei primi ${T_} minuti?`), answer: (a * T_ * T_) / 2, unit: "l",
      hint: T("Zugeflossene Menge = ∫ f(t) dt.", "Quantità entrata = ∫ f(t) dt."), solution: same(`∫ von 0 bis ${T_} ${a}t dt = ${(a * T_ * T_) / 2} l`),
    });
  }
  const a = ri(rng, 4, 12); const b = pick(rng, [1, 2, 4]); const mode = ri(rng, 0, 1);
  if (mode === 0) {
    const T_ = ri(rng, 2, 6);
    return build({
      type: "g12_bestand", block: B("anwend"), level, params: { a, b, T: T_ },
      prompt: T(`Änderungsrate f(t) = ${a} − ${b === 1 ? "" : b}t (Liter pro Minute). Wie groß ist die Änderung des Bestands von t = 0 bis t = ${T_}?`, `Tasso di variazione f(t) = ${a} − ${b === 1 ? "" : b}t (litri al minuto). Quanto cambia la quantità da t = 0 a t = ${T_}?`), answer: a * T_ - (b * T_ * T_) / 2, unit: "l", tolerance: 1e-9,
      hint: T("∫ von 0 bis T (a − b·t) dt = aT − bT²/2", "∫ da 0 a T (a − b·t) dt = aT − bT²/2"), solution: same(`${a}·${T_} − ${b}·${T_}²/2 = ${num(a * T_ - (b * T_ * T_) / 2)}`),
    });
  }
  const tm = ri(rng, 2, 8); const bb = b; const aa = bb * tm;
  return build({
    type: "g12_bestand", block: B("anwend"), level, params: { a: aa, b: bb },
    prompt: T(`Änderungsrate f(t) = ${aa} − ${bb === 1 ? "" : bb}t (t in Minuten, t ≥ 0). Zu welchem Zeitpunkt ist der Bestand am größten?`, `Tasso di variazione f(t) = ${aa} − ${bb === 1 ? "" : bb}t (t in minuti, t ≥ 0). In quale istante la quantità è massima?`), answer: tm, unit: "min",
    hint: T("Der Bestand wächst, solange f(t) > 0. Maximum bei f(t) = 0 (Vorzeichenwechsel + → −).", "La quantità cresce finché f(t) > 0. Massimo per f(t) = 0 (cambio di segno + → −)."), solution: same(`${aa} − ${bb}t = 0 → t = ${tm}`),
  });
});

const parameter = def("g12_parameter", B("anwend"), T("Parameter bestimmen", "Trovare un parametro"), (level, rng) => {
  if (level === 1) {
    const k = ri(rng, 1, 6); const b = 2 * ri(rng, 1, 4);
    return build({
      type: "g12_parameter", block: B("anwend"), level, params: { k, b },
      prompt: same(`∫ von 0 bis ${b} (k·x) dx = ${(k * b * b) / 2}.  k = ?`), answer: k,
      hint: T("Integral mit k berechnen und die Gleichung nach k lösen.", "Calcola l'integrale con k e risolvi l'equazione in k."), solution: same(`k·${b}²/2 = ${(k * b * b) / 2} → k = ${k}`),
    });
  }
  if (level === 2) {
    const k = riNz(rng, -3, 4); const c = ri(rng, -4, 4);
    return build({
      type: "g12_parameter", block: B("anwend"), level, params: { k, c },
      prompt: same(`∫ von 0 bis 3 (k·x² ${c < 0 ? "−" : "+"} ${Math.abs(c)}) dx = ${9 * k + 3 * c}.  k = ?`), answer: k,
      hint: T("∫ von 0 bis 3 k·x² dx = 9k.", "∫ da 0 a 3 k·x² dx = 9k."), solution: same(`9k ${c < 0 ? "−" : "+"} ${Math.abs(3 * c)} = ${9 * k + 3 * c} → k = ${k}`),
    });
  }
  const m = ri(rng, 1, 7);
  return build({
    type: "g12_parameter", block: B("anwend"), level, params: { m },
    prompt: same(`∫ von 0 bis a (2x + 1) dx = ${m * (m + 1)},  a > 0.  a = ?`), answer: m,
    hint: T("Das Integral ist a² + a. Quadratische Gleichung lösen, a > 0.", "L'integrale è a² + a. Risolvi l'equazione quadratica con a > 0."), solution: same(`a² + a = ${m * (m + 1)} → a = ${m}`),
  });
});

const NP: [number, number][] = [[100, 0.5], [400, 0.5], [64, 0.5], [100, 0.2], [100, 0.8], [400, 0.2], [900, 0.1], [625, 0.2], [150, 0.4]];
const sigmaOf = (n: number, p: number) => Math.round(Math.sqrt(n * p * (1 - p)) * 1e9) / 1e9;
const normal = def("g12_normal", B("normal"), T("Normalverteilung", "Distribuzione normale"), (level, rng) => {
  if (level === 1) {
    const mu = ri(rng, 10, 200); const s = pick(rng, [2, 5, 10, 15]); const k = ri(rng, -3, 3);
    return build({
      type: "g12_normal", block: B("normal"), level, params: { mu, s, k },
      prompt: T(`X ist normalverteilt mit μ = ${mu} und σ = ${s}. Standardisiere x = ${mu + k * s}: z = ?`, `X è normale con μ = ${mu} e σ = ${s}. Standardizza x = ${mu + k * s}: z = ?`), answer: k,
      hint: T("z = (x − μ)/σ", "z = (x − μ)/σ"), solution: same(`z = (${mu + k * s} − ${mu})/${s} = ${k}`),
    });
  }
  if (level === 2) {
    const k = ri(rng, 1, 3); const one = rng() < 0.6;
    const mid = [68.27, 95.45, 99.73][k - 1];
    return build({
      type: "g12_normal", block: B("normal"), level, params: { k, one: one ? 1 : 0 },
      prompt: T(`X ist normalverteilt. ${one ? `P(μ − ${k}σ ≤ X ≤ μ + ${k}σ)` : `P(X ≥ μ + ${k}σ)`} in %? (nach den σ-Regeln, auf 0,1 gerundet)`, `X è normale. ${one ? `P(μ − ${k}σ ≤ X ≤ μ + ${k}σ)` : `P(X ≥ μ + ${k}σ)`} in %? (regole σ, arrotonda a 0,1)`),
      answer: one ? mid : (100 - mid) / 2, tolerance: 0.1, unit: "%",
      hint: T("σ-Regeln: 68,3 % (1σ), 95,4 % (2σ), 99,7 % (3σ). Rest symmetrisch auf beide Seiten.", "Regole σ: 68,3 % (1σ), 95,4 % (2σ), 99,7 % (3σ). Il resto si divide simmetricamente."), solution: same(`${num(one ? mid : round((100 - mid) / 2, 2))} %`),
    });
  }
  const [n, p] = pick(rng, NP); const s = sigmaOf(n, p); const mu = n * p;
  if (rng() < 0.5) {
    return build({
      type: "g12_normal", block: B("normal"), level, params: { n, p },
      prompt: T(`X ist binomialverteilt mit n = ${n} und p = ${num(p)}. Standardabweichung σ = ?`, `X è binomiale con n = ${n} e p = ${num(p)}. Deviazione standard σ = ?`), answer: s, tolerance: 1e-9,
      hint: T("σ = √(n·p·(1−p))", "σ = √(n·p·(1−p))"), solution: same(`σ = √(${n}·${num(p)}·${num(round(1 - p, 4))}) = ${s}`),
    });
  }
  return build({
    type: "g12_normal", block: B("normal"), level, params: { n, p },
    prompt: T(`X ist binomialverteilt mit n = ${n} und p = ${num(p)}. Die obere Grenze des 2σ-Intervalls [μ − 2σ; μ + 2σ] ist?`, `X è binomiale con n = ${n} e p = ${num(p)}. L'estremo superiore dell'intervallo 2σ [μ − 2σ; μ + 2σ] è?`), answer: mu + 2 * s, tolerance: 1e-9,
    hint: T("μ = n·p, σ = √(n·p·(1−p)).", "μ = n·p, σ = √(n·p·(1−p))."), solution: same(`μ = ${mu}, σ = ${s} → ${mu + 2 * s}`),
  });
});

/** P(X ≥ k) per X ~ Bin(n, p0): somma esatta dei termini (pmf per ricorrenza). */
export function binomTail(n: number, p: number, k: number): number {
  let pmf = (1 - p) ** n; let tail = 0;
  for (let i = 0; i <= n; i++) {
    if (i >= k) tail += pmf;
    pmf = (pmf * (n - i) * p) / ((i + 1) * (1 - p));
  }
  return tail;
}

const test = def("g12_test", B("test"), T("Signifikanztest", "Test di significatività"), (level, rng) => {
  if (level === 1) {
    const right = T("H₀ wird abgelehnt, obwohl sie wahr ist.", "H₀ viene rifiutata anche se è vera.");
    const wrong = [T("H₀ wird beibehalten, obwohl sie falsch ist.", "H₀ viene mantenuta anche se è falsa."), T("H₀ wird beibehalten, weil sie wahr ist.", "H₀ viene mantenuta perché è vera.")];
    return build({
      type: "g12_test", block: B("test"), level, params: {},
      prompt: T("Was bedeutet ein Fehler 1. Art bei einem Signifikanztest?", "Che cosa significa un errore di 1ª specie in un test di significatività?"), ...mcL(right, wrong, rng),
      hint: T("Fehler 1. Art: die Nullhypothese wird fälschlich verworfen (Wahrscheinlichkeit ≤ α).", "Errore di 1ª specie: l'ipotesi nulla viene rifiutata a torto (probabilità ≤ α)."), solution: right,
    });
  }
  const [n, p0, alpha] = level === 2 ? [pick(rng, [20, 30]), 0.5, 0.05] as const : [pick(rng, [40, 50, 60]), pick(rng, [0.2, 0.3, 0.4]), pick(rng, [0.05, 0.01])] as const;
  let k = 0; while (k <= n && binomTail(n, p0, k) > alpha) k++;
  return build({
    type: "g12_test", block: B("test"), level, params: { n, p0, alpha },
    prompt: T(`Test H₀: p ≤ ${num(p0)} gegen H₁: p > ${num(p0)}, n = ${n}, Signifikanzniveau ${num(alpha * 100)} %. Der Ablehnungsbereich ist {k, …, ${n}}. Wie lautet das kleinste k?`, `Test H₀: p ≤ ${num(p0)} contro H₁: p > ${num(p0)}, n = ${n}, livello di significatività ${num(alpha * 100)} %. La regione di rifiuto è {k, …, ${n}}. Qual è il k minimo?`),
    answer: k, hint: T("Kleinstes k mit P(X ≥ k) ≤ α für p = p₀ (Tabelle oder Taschenrechner, Binomialverteilung).", "Il k minimo con P(X ≥ k) ≤ α per p = p₀ (tabella o calcolatrice, binomiale)."), solution: same(`P(X ≥ ${k}) = ${num(round(binomTail(n, p0, k), 4))} ≤ ${num(alpha)}`),
  });
});

export const GRADE12_DEFS: ExerciseDef<ExerciseLevel>[] = [stamm, integral, flaeche, mittel, hauptsatz, rotation, bestand, parameter, normal, test];
