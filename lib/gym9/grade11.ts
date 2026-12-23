// Matematica Gymnasium classe 11 (LehrplanPLUS Bayern, G9): Grenzwerte e Asymptoten, Symmetrie e
// Transformationen, Differentialrechnung (Ableitung, Tangente, Extrema, Wendepunkte), bedingte Wahrscheinlichkeit.
// Le pagine ufficiali per la 11ª sono in aggiornamento (G9): ripartizione da ricontrollare.
import { build, def, fixedMcL, mcL, num, pick, poly, ri, riNz, round, same, sup, T, xMinus, type ExerciseDef, type ExerciseLevel, type L } from "./util.ts";

const B = (s: string) => `g11.${s}`;

const grenz = def("g11_grenz", B("grenz"), T("Grenzwerte", "Limiti"), (level, rng) => {
  if (level === 1) {
    const c = pick(rng, [1, 2, 3, 4, 5]); const k = riNz(rng, -4, 5); const a = c * k; const b = ri(rng, -9, 9); const d = ri(rng, 1, 9);
    return build({
      type: "g11_grenz", block: B("grenz"), level, params: { a, b, c, d },
      prompt: same(`lim (x→∞) (${poly([a, b])}) / (${poly([c, d])}) = ?`), answer: k, tolerance: 1e-9,
      hint: T("Zähler und Nenner durch x teilen: die Brüche mit x im Nenner gehen gegen 0.", "Dividi numeratore e denominatore per x: le frazioni con x al denominatore tendono a 0."), solution: same(`${a}/${c} = ${k}`),
    });
  }
  if (level === 2) {
    const d = pick(rng, [1, 2, 3, 4]); const k = riNz(rng, -4, 5); const a = d * k;
    const b = ri(rng, -5, 5); const c = ri(rng, -5, 5); const e = ri(rng, 1, 9);
    return build({
      type: "g11_grenz", block: B("grenz"), level, params: { a, b, c, d, e },
      prompt: same(`lim (x→∞) (${poly([a, b, c])}) / (${poly([d, 0, e])}) = ?`), answer: k, tolerance: 1e-9,
      hint: T("Gleicher Grad in Zähler und Nenner: Quotient der führenden Koeffizienten.", "Stesso grado: quoziente dei coefficienti di grado più alto."), solution: same(`${a}/${d} = ${k}`),
    });
  }
  const nn = ri(rng, 1, 3); const dd = ri(rng, 1, 3); const a = riNz(rng, -3, 3); const d = riNz(rng, -3, 3);
  const num_ = poly(Array.from({ length: nn + 1 }, (_, i) => (i === 0 ? a : i === nn ? 1 : 0)));
  const den_ = poly(Array.from({ length: dd + 1 }, (_, i) => (i === 0 ? d : i === dd ? 2 : 0)));
  let right: L;
  if (nn < dd) right = T("0", "0");
  else if (nn === dd) right = same(num(round(a / d, 4)));
  else right = Math.sign(a / d) > 0 ? same("+∞") : same("−∞");
  const pool: L[] = [same("0"), same("+∞"), same("−∞"), same(num(round(a / d, 4))), same(num(round(d / a, 4)))];
  const wrong = pool.filter((p) => p.de !== right.de);
  const m = mcL(right, wrong.slice(0, 3), rng);
  return build({
    type: "g11_grenz", block: B("grenz"), level, params: { nn, dd, a, d },
    prompt: same(`lim (x→∞) (${num_}) / (${den_}) = ?`), ...m,
    hint: T("Vergleiche die Grade: Zähler < Nenner → 0; gleich → Quotient der Koeffizienten; Zähler > Nenner → ±∞.", "Confronta i gradi: numeratore < denominatore → 0; uguali → quoziente dei coefficienti; numeratore > denominatore → ±∞."),
    solution: right,
  });
});

const abl = def("g11_abl", B("diff"), T("Ableitung", "Derivata"), (level, rng) => {
  if (level === 1) {
    const co = [riNz(rng, -4, 5), ri(rng, -6, 6), ri(rng, -9, 9)]; const x0 = ri(rng, -3, 4);
    const d = 2 * co[0] * x0 + co[1];
    return build({
      type: "g11_abl", block: B("diff"), level, params: { co, x0 },
      prompt: same(`f(x) = ${poly(co)}.  f'(${num(x0)}) = ?`), answer: d,
      hint: T("Potenzregel: (xⁿ)' = n·xⁿ⁻¹, Konstanten fallen weg.", "Regola della potenza: (xⁿ)' = n·xⁿ⁻¹, le costanti spariscono."), solution: same(`f'(x) = ${poly([2 * co[0], co[1]])},  f'(${num(x0)}) = ${d}`),
    });
  }
  if (level === 2) {
    const co = [riNz(rng, -3, 3), ri(rng, -4, 4), ri(rng, -6, 6), ri(rng, -9, 9)]; const x0 = ri(rng, -3, 3);
    const d = 3 * co[0] * x0 * x0 + 2 * co[1] * x0 + co[2];
    return build({
      type: "g11_abl", block: B("diff"), level, params: { co, x0 },
      prompt: same(`f(x) = ${poly(co)}.  f'(${num(x0)}) = ?`), answer: d,
      hint: T("Jeden Summanden einzeln ableiten.", "Deriva ogni addendo separatamente."), solution: same(`f'(x) = ${poly([3 * co[0], 2 * co[1], co[2]])},  f'(${num(x0)}) = ${d}`),
    });
  }
  if (rng() < 0.5) {
    const a = riNz(rng, -3, 3); const b = ri(rng, -4, 4); const n = ri(rng, 2, 4); const x0 = ri(rng, -2, 2);
    const d = n * a * (a * x0 + b) ** (n - 1);
    return build({
      type: "g11_abl", block: B("diff"), level, params: { a, b, n, x0 },
      prompt: same(`f(x) = (${poly([a, b])})${sup(n)}.  f'(${num(x0)}) = ?`), answer: d,
      hint: T("Kettenregel: äußere Ableitung · innere Ableitung.", "Regola della catena: derivata esterna · derivata interna."), solution: same(`f'(x) = ${n}·${num(a)}·(${poly([a, b])})${sup(n - 1)} → ${d}`),
    });
  }
  const k = ri(rng, -4, 4); const x0 = ri(rng, -3, 3);
  const d = 2 * x0 * (x0 + k) + x0 * x0;
  return build({
    type: "g11_abl", block: B("diff"), level, params: { k, x0 },
    prompt: same(`f(x) = x² · (x ${k < 0 ? "−" : "+"} ${Math.abs(k)}).  f'(${num(x0)}) = ?`), answer: d,
    hint: T("Produktregel: (u·v)' = u'·v + u·v'.", "Regola del prodotto: (u·v)' = u'·v + u·v'."), solution: same(`f'(x) = 2x·(x ${k < 0 ? "−" : "+"} ${Math.abs(k)}) + x² → ${d}`),
  });
});

const tangente = def("g11_tangente", B("diff"), T("Tangente", "Tangente"), (level, rng) => {
  const a = pick(rng, [-2, -1, 1, 2, 3]); const b = ri(rng, -6, 6); const c = ri(rng, -8, 8); const x0 = ri(rng, -3, 3);
  const f = a * x0 * x0 + b * x0 + c; const m = 2 * a * x0 + b;
  const fx = `f(x) = ${poly([a, b, c])}`;
  if (level === 1) {
    return build({
      type: "g11_tangente", block: B("diff"), level, params: { a, b, c, x0 },
      prompt: T(`${fx}. Steigung der Tangente im Punkt P(${num(x0)} | ${num(f)})?`, `${fx}. Pendenza della tangente nel punto P(${num(x0)} | ${num(f)})?`), answer: m,
      hint: T("Die Steigung ist f'(x₀).", "La pendenza è f'(x₀)."), solution: same(`m = f'(${num(x0)}) = ${m}`),
    });
  }
  if (level === 2) {
    const t = f - m * x0;
    return build({
      type: "g11_tangente", block: B("diff"), level, params: { a, b, c, x0 },
      prompt: T(`${fx}. Die Tangente in P(${num(x0)} | ${num(f)}) hat die Gleichung y = m·x + t. Wie groß ist t?`, `${fx}. La tangente in P(${num(x0)} | ${num(f)}) ha equazione y = m·x + t. Quanto vale t?`), answer: t,
      hint: T("Erst m = f'(x₀), dann P einsetzen: t = y₀ − m·x₀.", "Prima m = f'(x₀), poi sostituisci P: t = y₀ − m·x₀."), solution: same(`m = ${m}, t = ${num(f)} − ${num(m)}·${num(x0)} = ${t}`),
    });
  }
  return build({
    type: "g11_tangente", block: B("diff"), level, params: { a, b, c, x0 },
    prompt: T(`${fx}. An welcher Stelle x hat die Tangente die Steigung ${num(m)}?`, `${fx}. In quale punto x la tangente ha pendenza ${num(m)}?`), answer: x0,
    hint: T("f'(x) = m setzen und nach x auflösen.", "Imposta f'(x) = m e risolvi in x."), solution: same(`${poly([2 * a, b])} = ${num(m)} → x = ${x0}`),
  });
});

const extrem = def("g11_extrem", B("diff"), T("Extremstellen", "Massimi e minimi"), (level, rng) => {
  if (level === 1) {
    const a = pick(rng, [-3, -2, -1, 1, 2, 3]); const xs = ri(rng, -5, 5); const ys = ri(rng, -9, 9);
    const b = -2 * a * xs; const c = ys + a * xs * xs;
    return build({
      type: "g11_extrem", block: B("diff"), level, params: { a, b, c },
      prompt: T(`f(x) = ${poly([a, b, c])}. An welcher Stelle liegt der ${a > 0 ? "Tiefpunkt" : "Hochpunkt"}?`, `f(x) = ${poly([a, b, c])}. In quale x si trova il punto ${a > 0 ? "di minimo" : "di massimo"}?`), answer: xs,
      hint: T("f'(x) = 0 setzen.", "Imposta f'(x) = 0."), solution: same(`f'(x) = ${poly([2 * a, b])} = 0 → x = ${xs}`),
    });
  }
  let r1 = ri(rng, -4, 3); let r2 = ri(rng, -3, 5); if (r2 <= r1) r2 = r1 + ri(rng, 1, 3);
  const co = [2, -3 * (r1 + r2), 6 * r1 * r2, ri(rng, -5, 5)];
  const f = (x: number) => co[0] * x ** 3 + co[1] * x ** 2 + co[2] * x + co[3];
  const high = rng() < 0.5;
  const xe = high ? r1 : r2;
  if (level === 2) {
    return build({
      type: "g11_extrem", block: B("diff"), level, params: { co, high: high ? 1 : 0 },
      prompt: T(`f(x) = ${poly(co)}. An welcher Stelle liegt der ${high ? "Hochpunkt" : "Tiefpunkt"}?`, `f(x) = ${poly(co)}. In quale x si trova il punto di ${high ? "massimo" : "minimo"} relativo?`), answer: xe,
      hint: T("f'(x) = 0 (quadratische Gleichung), dann f''(x) für Hoch/Tief prüfen.", "f'(x) = 0 (equazione quadratica), poi controlla f''(x) per massimo/minimo."), solution: same(`f'(x) = ${poly([6, -6 * (r1 + r2), 6 * r1 * r2])} = 0 → x = ${r1} oder ${r2}`),
    });
  }
  return build({
    type: "g11_extrem", block: B("diff"), level, params: { co, high: high ? 1 : 0 },
    prompt: T(`f(x) = ${poly(co)}. Welchen y-Wert hat der ${high ? "Hochpunkt" : "Tiefpunkt"}?`, `f(x) = ${poly(co)}. Qual è la coordinata y del punto di ${high ? "massimo" : "minimo"} relativo?`), answer: f(xe),
    hint: T("Erst x aus f'(x) = 0 und f'' prüfen, dann in f einsetzen.", "Prima x da f'(x) = 0 e controlla f'', poi sostituisci in f."), solution: same(`x = ${xe}, f(${xe}) = ${f(xe)}`),
  });
});

const wende = def("g11_wende", B("diff"), T("Wendepunkte", "Flessi"), (level, rng) => {
  const k = ri(rng, -4, 4); const b = 3 * k; const c = ri(rng, -9, 9); const d = ri(rng, -9, 9);
  const co = [1, b, c, d]; const xw = -k;
  const f = (x: number) => x ** 3 + b * x * x + c * x + d;
  const base = `f(x) = ${poly(co)}`;
  if (level === 1) {
    const x0 = ri(rng, -3, 3);
    return build({
      type: "g11_wende", block: B("diff"), level, params: { co, x0 },
      prompt: same(`${base}.  f''(${num(x0)}) = ?`), answer: 6 * x0 + 2 * b,
      hint: T("Zweimal ableiten: f'(x) = 3x² + 2bx + c, f''(x) = 6x + 2b.", "Deriva due volte: f'(x) = 3x² + 2bx + c, f''(x) = 6x + 2b."), solution: same(`f''(x) = ${poly([6, 2 * b])} → ${6 * x0 + 2 * b}`),
    });
  }
  if (level === 2) {
    return build({
      type: "g11_wende", block: B("diff"), level, params: { co },
      prompt: T(`${base}. An welcher Stelle liegt der Wendepunkt?`, `${base}. In quale x si trova il flesso?`), answer: xw,
      hint: T("f''(x) = 0 setzen.", "Imposta f''(x) = 0."), solution: same(`${poly([6, 2 * b])} = 0 → x = ${xw}`),
    });
  }
  return build({
    type: "g11_wende", block: B("diff"), level, params: { co },
    prompt: T(`${base}. Welchen y-Wert hat der Wendepunkt?`, `${base}. Qual è la coordinata y del flesso?`), answer: f(xw),
    hint: T("Erst x_W aus f''(x) = 0, dann in f einsetzen.", "Prima x_F da f''(x) = 0, poi sostituisci in f."), solution: same(`x_W = ${xw}, f(${xw}) = ${f(xw)}`),
  });
});

const monoton = def("g11_monoton", B("diff"), T("Monotonie und Krümmung", "Monotonia e curvatura"), (level, rng) => {
  let co: number[] = [], x0 = 0, d1 = 0, d2 = 0;
  for (let i = 0; i < 200; i++) {
    co = [riNz(rng, -2, 2), ri(rng, -3, 3), ri(rng, -6, 6), ri(rng, -5, 5)]; x0 = ri(rng, -3, 3);
    d1 = 3 * co[0] * x0 * x0 + 2 * co[1] * x0 + co[2]; d2 = 6 * co[0] * x0 + 2 * co[1];
    if (d1 !== 0 && d2 !== 0) break;
  }
  const f = `f(x) = ${poly(co)}`;
  const up = T("steigend", "crescente"), down = T("fallend", "decrescente");
  const left = T("linksgekrümmt", "convessa (curva a sinistra)"), right = T("rechtsgekrümmt", "concava (curva a destra)");
  if (level === 1) {
    return build({
      type: "g11_monoton", block: B("diff"), level, params: { co, x0 },
      prompt: T(`${f}. Ist der Graph an der Stelle x = ${num(x0)} steigend oder fallend?`, `${f}. Il grafico in x = ${num(x0)} è crescente o decrescente?`),
      ...fixedMcL([up, down], d1 > 0 ? 0 : 1),
      hint: T("Vorzeichen von f'(x₀): positiv → steigend.", "Segno di f'(x₀): positivo → crescente."), solution: same(`f'(${num(x0)}) = ${d1}`),
    });
  }
  if (level === 2) {
    return build({
      type: "g11_monoton", block: B("diff"), level, params: { co, x0 },
      prompt: T(`${f}. Ist der Graph an der Stelle x = ${num(x0)} links- oder rechtsgekrümmt?`, `${f}. Il grafico in x = ${num(x0)} è convesso o concavo?`),
      ...fixedMcL([left, right], d2 > 0 ? 0 : 1),
      hint: T("Vorzeichen von f''(x₀): positiv → linksgekrümmt.", "Segno di f''(x₀): positivo → convessa."), solution: same(`f''(${num(x0)}) = ${d2}`),
    });
  }
  const combos: L[] = [
    T("steigend und linksgekrümmt", "crescente e convessa"), T("steigend und rechtsgekrümmt", "crescente e concava"),
    T("fallend und linksgekrümmt", "decrescente e convessa"), T("fallend und rechtsgekrümmt", "decrescente e concava"),
  ];
  return build({
    type: "g11_monoton", block: B("diff"), level, params: { co, x0 },
    prompt: T(`${f}. Wie verhält sich der Graph an der Stelle x = ${num(x0)}?`, `${f}. Come si comporta il grafico in x = ${num(x0)}?`),
    ...fixedMcL(combos, (d1 > 0 ? 0 : 2) + (d2 > 0 ? 0 : 1)),
    hint: T("f'(x₀) → steigend/fallend, f''(x₀) → Krümmung.", "f'(x₀) → crescente/decrescente, f''(x₀) → curvatura."), solution: same(`f' = ${d1}, f'' = ${d2}`),
  });
});

const asympt = def("g11_asympt", B("rational"), T("Asymptoten", "Asintoti"), (level, rng) => {
  if (level === 1) {
    const a = riNz(rng, -4, 5); const b = ri(rng, -6, 6); const p = ri(rng, -6, 6);
    return build({
      type: "g11_asympt", block: B("rational"), level, params: { a, b, p },
      prompt: T(`f(x) = (${poly([a, b])}) / (${xMinus(p)}). Gleichung der senkrechten Asymptote: x = ?`, `f(x) = (${poly([a, b])}) / (${xMinus(p)}). Equazione dell'asintoto verticale: x = ?`), answer: p,
      hint: T("Nenner = 0 (Zähler dort ≠ 0).", "Denominatore = 0 (numeratore lì ≠ 0)."), solution: same(`x = ${p}`),
    });
  }
  if (level === 2) {
    const a = riNz(rng, -4, 5); const b = ri(rng, -6, 6); const p = ri(rng, -6, 6);
    return build({
      type: "g11_asympt", block: B("rational"), level, params: { a, b, p },
      prompt: T(`f(x) = (${poly([a, b])}) / (${xMinus(p)}). Gleichung der waagrechten Asymptote: y = ?`, `f(x) = (${poly([a, b])}) / (${xMinus(p)}). Equazione dell'asintoto orizzontale: y = ?`), answer: a,
      hint: T("Grenzwert für x → ∞.", "Limite per x → ∞."), solution: same(`y = ${a}`),
    });
  }
  const c = pick(rng, [2, 3, 4]); const p = ri(rng, -4, 4); const d = -c * p; const a = riNz(rng, -6, 6); const b = ri(rng, -9, 9);
  const vertical = rng() < 0.5;
  return build({
    type: "g11_asympt", block: B("rational"), level, params: { a, b, c, d },
    prompt: T(`f(x) = (${poly([a, b])}) / (${poly([c, d])}). ${vertical ? "Senkrechte Asymptote x = ?" : "Waagrechte Asymptote y = ?"}`, `f(x) = (${poly([a, b])}) / (${poly([c, d])}). ${vertical ? "Asintoto verticale x = ?" : "Asintoto orizzontale y = ?"}`),
    answer: vertical ? p : a / c, tolerance: 1e-9,
    hint: vertical ? T("Nenner = 0 setzen.", "Poni il denominatore = 0.") : T("Quotient der Koeffizienten von x.", "Quoziente dei coefficienti di x."), solution: same(vertical ? `x = ${p}` : `y = ${num(round(a / c, 4))}`),
  });
});

const symm = def("g11_symm", B("eigenschaften"), T("Symmetrie", "Simmetria"), (level, rng) => {
  const ach = T("achsensymmetrisch zur y-Achse", "simmetrico rispetto all'asse y");
  const pkt = T("punktsymmetrisch zum Ursprung", "simmetrico rispetto all'origine");
  const non = T("weder noch", "né l'uno né l'altro");
  const kind = level === 1 ? ri(rng, 0, 1) : ri(rng, 0, 2);
  const nTerms = level === 1 ? 2 : 3;
  const deg = (parity: number) => { const e = ri(rng, 1, 3) * 2 - (parity === 1 ? 1 : 0); return e; };
  const terms: number[] = [];
  for (let i = 0; i < nTerms; i++) {
    let e: number;
    if (kind === 0) e = level === 3 && i === 0 ? 0 : deg(0);
    else if (kind === 1) e = deg(1);
    else e = i === 0 ? deg(0) : i === 1 ? deg(1) : ri(rng, 0, 4);
    terms.push(e);
  }
  const exps = [...new Set(terms)].sort((x, y) => y - x);
  if (kind === 2 && !(exps.some((e) => e % 2 === 0) && exps.some((e) => e % 2 === 1))) exps.push(exps.some((e) => e === 1) ? 2 : 1);
  exps.sort((x, y) => y - x);
  const co = Array.from({ length: exps[0] + 1 }, () => 0);
  for (const e of exps) co[exps[0] - e] = riNz(rng, -5, 5);
  const evenOnly = exps.every((e) => e % 2 === 0), oddOnly = exps.every((e) => e % 2 === 1);
  const right = evenOnly ? ach : oddOnly ? pkt : non;
  const wrong = [ach, pkt, non].filter((o) => o.de !== right.de);
  return build({
    type: "g11_symm", block: B("eigenschaften"), level, params: { co },
    prompt: T(`f(x) = ${poly(co)}. Der Graph ist …`, `f(x) = ${poly(co)}. Il grafico è …`), ...mcL(right, level === 1 ? wrong.slice(0, 1) : wrong, rng),
    hint: T("Nur gerade Hochzahlen (auch konstantes Glied) → y-Achse; nur ungerade → Ursprung; gemischt → keines.", "Solo esponenti pari (anche il termine noto) → asse y; solo dispari → origine; misti → nessuno."), solution: right,
  });
});

const trafo = def("g11_trafo", B("eigenschaften"), T("Verschieben und Strecken", "Traslazioni e dilatazioni"), (level, rng) => {
  const p = ri(rng, -4, 4), q = ri(rng, -5, 5);
  if (level === 1) {
    const a = riNz(rng, -4, 4), b = riNz(rng, -4, 4); const askX = rng() < 0.5;
    return build({
      type: "g11_trafo", block: B("eigenschaften"), level, params: { p, q, a, b },
      prompt: T(`Der Punkt P(${num(p)} | ${num(q)}) liegt auf dem Graphen von f. g(x) = f(x ${a < 0 ? "+" : "−"} ${Math.abs(a)}) ${b < 0 ? "−" : "+"} ${Math.abs(b)}. ${askX ? "x" : "y"}-Koordinate des Bildpunkts?`, `Il punto P(${num(p)} | ${num(q)}) sta sul grafico di f. g(x) = f(x ${a < 0 ? "+" : "−"} ${Math.abs(a)}) ${b < 0 ? "−" : "+"} ${Math.abs(b)}. Coordinata ${askX ? "x" : "y"} del punto immagine?`),
      answer: askX ? p + a : q + b, hint: T("f(x − a): Verschiebung um a nach rechts. + b: nach oben.", "f(x − a): traslazione di a verso destra. + b: verso l'alto."), solution: same(`P' (${p + a} | ${q + b})`),
    });
  }
  if (level === 2) {
    const c = pick(rng, [-3, -2, 2, 3, 0.5]); const b = ri(rng, -4, 4);
    const q2 = c === 0.5 ? 2 * ri(rng, -3, 3) : q;
    return build({
      type: "g11_trafo", block: B("eigenschaften"), level, params: { p, q: q2, c, b },
      prompt: T(`P(${num(p)} | ${num(q2)}) liegt auf dem Graphen von f. g(x) = ${num(c)} · f(x) ${b < 0 ? "−" : "+"} ${Math.abs(b)}. y-Koordinate des Bildpunkts (zur Stelle x = ${num(p)})?`, `P(${num(p)} | ${num(q2)}) sta sul grafico di f. g(x) = ${num(c)} · f(x) ${b < 0 ? "−" : "+"} ${Math.abs(b)}. Coordinata y del punto immagine (in x = ${num(p)})?`),
      answer: c * q2 + b, tolerance: 1e-9, hint: T("g(x) = c·f(x) + b: y-Wert mal c, dann + b.", "g(x) = c·f(x) + b: y per c, poi + b."), solution: same(`${num(c)}·${num(q2)} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${num(c * q2 + b)}`),
    });
  }
  const a = ri(rng, -3, 3), b = ri(rng, -4, 4), c = riNz(rng, -2, 3), x0 = ri(rng, -2, 3);
  const f = (x: number) => x * x - x;
  return build({
    type: "g11_trafo", block: B("eigenschaften"), level, params: { a, b, c, x0 },
    prompt: T(`f(x) = x² − x und g(x) = ${num(c)} · f(x ${a < 0 ? "+" : "−"} ${Math.abs(a)}) ${b < 0 ? "−" : "+"} ${Math.abs(b)}. g(${num(x0)}) = ?`, `f(x) = x² − x e g(x) = ${num(c)} · f(x ${a < 0 ? "+" : "−"} ${Math.abs(a)}) ${b < 0 ? "−" : "+"} ${Math.abs(b)}. g(${num(x0)}) = ?`),
    answer: c * f(x0 - a) + b, hint: T("Erst x₀ − a in f einsetzen, dann mit c multiplizieren und b addieren.", "Prima sostituisci x₀ − a in f, poi moltiplica per c e somma b."), solution: same(`g(${num(x0)}) = ${num(c)}·f(${num(x0 - a)}) ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${c * f(x0 - a) + b}`),
  });
});

const bedingt = def("g11_bedingt", B("stoch"), T("Bedingte Wahrscheinlichkeit", "Probabilità condizionata"), (level, rng) => {
  if (level < 3) {
    const nB = pick(rng, [20, 25, 40, 50, 80]); const nA = ri(rng, 20, 70); const N = 100;
    const nAB = ri(rng, Math.max(1, nB + nA - N), Math.min(nA, nB) - 1);
    const ab = rng() < 0.5; // P(A|B) oppure P(B|A)
    const ans = (nAB / (ab ? nB : nA)) * 100;
    return build({
      type: "g11_bedingt", block: B("stoch"), level, params: { N, nA, nB, nAB, ab: ab ? 1 : 0 },
      prompt: T(`Von ${N} Personen lesen ${nA} Zeitung (A), ${nB} Online-Nachrichten (B), ${nAB} beides. P${ab ? "_B(A)" : "_A(B)"} in %? (auf 0,1 gerundet)`, `Su ${N} persone, ${nA} leggono il giornale (A), ${nB} le notizie online (B), ${nAB} entrambi. P${ab ? "_B(A)" : "_A(B)"} in %? (arrotonda a 0,1)`),
      answer: ans, tolerance: 0.06, unit: "%", hint: T("P_B(A) = P(A∩B)/P(B): nur die Personen in B zählen.", "P_B(A) = P(A∩B)/P(B): conta solo le persone in B."), solution: same(`${nAB}/${ab ? nB : nA} = ${num(round(ans, 1))} %`),
    });
  }
  const pA = pick(rng, [10, 20, 25, 40, 50]); const pBA = pick(rng, [50, 60, 80, 90, 95]); const pBn = pick(rng, [5, 10, 20, 30]);
  const both = (pA * pBA) / 100; const other = ((100 - pA) * pBn) / 100;
  const ans = (both / (both + other)) * 100;
  return build({
    type: "g11_bedingt", block: B("stoch"), level, params: { pA, pBA, pBn },
    prompt: T(`Ein Test: ${pA} % der Personen haben ein Merkmal M. Bei M ist der Test in ${pBA} % positiv, ohne M in ${pBn} %. Eine Person ist positiv getestet. Wie wahrscheinlich (in %) hat sie M? (auf 0,1 gerundet)`, `Un test: il ${pA} % delle persone ha una caratteristica M. Con M il test è positivo nel ${pBA} %, senza M nel ${pBn} %. Una persona è positiva. Con che probabilità (in %) ha M? (arrotonda a 0,1)`),
    answer: ans, tolerance: 0.06, unit: "%", hint: T("Baumdiagramm: P(M|+) = P(M∩+) / P(+).", "Albero: P(M|+) = P(M∩+) / P(+)."), solution: same(`${num(both)} / (${num(both)} + ${num(other)}) = ${num(round(ans, 1))} %`),
  });
});

const unabh = def("g11_unabh", B("stoch"), T("Stochastische Unabhängigkeit", "Indipendenza stocastica"), (level, rng) => {
  const ps = [0.2, 0.25, 0.4, 0.5, 0.6, 0.8];
  const pA = pick(rng, ps), pB = pick(rng, ps);
  if (level < 3) {
    const indep = rng() < 0.5;
    const pAB = indep ? round(pA * pB, 4) : round(Math.min(pA, pB) * pick(rng, [0.5, 0.8, 0.9]) + (pA * pB === Math.min(pA, pB) * 0.5 ? 0.05 : 0), 4);
    const real = Math.abs(pAB - pA * pB) < 1e-9;
    const yes = T("ja, unabhängig", "sì, indipendenti"), no = T("nein, abhängig", "no, dipendenti");
    return build({
      type: "g11_unabh", block: B("stoch"), level, params: { pA, pB, pAB },
      prompt: T(`P(A) = ${num(pA)}, P(B) = ${num(pB)}, P(A∩B) = ${num(pAB)}. Sind A und B stochastisch unabhängig?`, `P(A) = ${num(pA)}, P(B) = ${num(pB)}, P(A∩B) = ${num(pAB)}. A e B sono stocasticamente indipendenti?`),
      ...fixedMcL([yes, no], real ? 0 : 1), hint: T("Unabhängig genau dann, wenn P(A)·P(B) = P(A∩B).", "Indipendenti se e solo se P(A)·P(B) = P(A∩B)."), solution: same(`${num(pA)} · ${num(pB)} = ${num(round(pA * pB, 4))}`),
    });
  }
  const ans = round((pA + pB - pA * pB) * 100, 4);
  return build({
    type: "g11_unabh", block: B("stoch"), level, params: { pA, pB },
    prompt: T(`A und B sind unabhängig, P(A) = ${num(pA)}, P(B) = ${num(pB)}. P(A∪B) in %?`, `A e B sono indipendenti, P(A) = ${num(pA)}, P(B) = ${num(pB)}. P(A∪B) in %?`),
    answer: ans, tolerance: 0.01, unit: "%", hint: T("P(A∪B) = P(A) + P(B) − P(A∩B), und P(A∩B) = P(A)·P(B).", "P(A∪B) = P(A) + P(B) − P(A∩B), e P(A∩B) = P(A)·P(B)."), solution: same(`${num(pA)} + ${num(pB)} − ${num(round(pA * pB, 4))} = ${num(ans)} %`),
  });
});

const newton = def("g11_newton", B("diff"), T("Newton-Verfahren", "Metodo di Newton"), (level, rng) => {
  const x0 = pick(rng, [2, 4, 5]); const c = x0 * ri(rng, 1, 6) + (level === 1 ? 0 : ri(rng, 1, 4));
  const x1 = x0 - (x0 * x0 - c) / (2 * x0);
  const steps = level === 3 ? 2 : 1;
  const x2 = x1 - (x1 * x1 - c) / (2 * x1);
  return build({
    type: "g11_newton", block: B("diff"), level, params: { x0, c, steps },
    prompt: T(`Näherung für √${c}: Newton-Verfahren für f(x) = x² − ${c}, Startwert x₀ = ${x0}. Berechne x${steps === 1 ? "₁" : "₂"} (auf 3 Dezimalen).`, `Approssimazione di √${c}: metodo di Newton per f(x) = x² − ${c}, valore iniziale x₀ = ${x0}. Calcola x${steps === 1 ? "₁" : "₂"} (3 decimali).`),
    answer: steps === 1 ? x1 : x2, tolerance: 0.0015, hint: T("xₙ₊₁ = xₙ − f(xₙ)/f'(xₙ) mit f'(x) = 2x.", "xₙ₊₁ = xₙ − f(xₙ)/f'(xₙ) con f'(x) = 2x."),
    solution: same(`x₁ = ${x0} − (${x0 * x0} − ${c})/${2 * x0} = ${num(round(x1, 4))}${steps === 2 ? `;  x₂ = ${num(round(x2, 4))}` : ""}`),
  });
});

export const GRADE11_DEFS: ExerciseDef<ExerciseLevel>[] = [grenz, abl, tangente, extrem, wende, monoton, asympt, symm, trafo, bedingt, unabh, newton];
