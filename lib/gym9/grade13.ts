// Matematica Gymnasium classe 13 (ultimo anno, LehrplanPLUS Bayern G9): analytische Geometrie
// (Vektoren, Geraden, Ebenen, Kugeln), uneigentliche Integrale e stetige Zufallsvariablen (livello avanzato).
// ATTENZIONE: la ripartizione ufficiale tra 12ª e 13ª è ancora in aggiornamento (G9): da ricontrollare.
import { build, def, fixedMcL, num, pick, ri, riNz, round, same, sup, T, vec, type ExerciseDef, type ExerciseLevel, type L, type Rng } from "./util.ts";

const B = (s: string) => `g13.${s}`;
export type V3 = [number, number, number];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const isZero = (a: V3) => a[0] === 0 && a[1] === 0 && a[2] === 0;

/** Quadrupli pitagorici (a, b, c, d): a² + b² + c² = d². */
const QUADS: V3[] = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [6, 6, 7], [3, 4, 12], [2, 10, 11]];
const lenOf = (v: V3) => Math.sqrt(dot(v, v));
/** Vettore con lunghezza intera: quadrupla permutata, con segni casuali. */
function niceVec(rng: Rng): V3 {
  const q = [...pick(rng, QUADS)];
  for (let i = 2; i > 0; i--) { const j = ri(rng, 0, i); [q[i], q[j]] = [q[j], q[i]]; }
  return q.map((c) => (rng() < 0.5 ? -c : c)) as V3;
}
/** Equazione di piano leggibile: «2x₁ − x₃» (niente termini nulli, niente coefficiente 1). */
export function planeLhs(n: V3): string {
  let out = "";
  n.forEach((c, i) => {
    if (c === 0) return;
    const body = `${Math.abs(c) === 1 ? "" : Math.abs(c)}x${"₁₂₃"[i]}`;
    out += out === "" ? (c < 0 ? "−" : "") + body : ` ${c < 0 ? "−" : "+"} ${body}`;
  });
  return out;
}
const randVec = (rng: Rng, m = 4): V3 => [ri(rng, -m, m), ri(rng, -m, m), ri(rng, -m, m)];

const betrag = def("g13_betrag", B("vektor"), T("Länge eines Vektors", "Lunghezza di un vettore"), (level, rng) => {
  if (level === 1) {
    const v = niceVec(rng);
    return build({
      type: "g13_betrag", block: B("vektor"), level, params: { v },
      prompt: same(`|v| = ?   mit v = ${vec(v)}`), answer: lenOf(v), tolerance: 1e-9,
      hint: T("|v| = √(x² + y² + z²)", "|v| = √(x² + y² + z²)"), solution: same(`√(${v.map((c) => c * c).join(" + ")}) = ${lenOf(v)}`),
    });
  }
  if (level === 2) {
    const d = niceVec(rng); const A = randVec(rng, 5); const Bp = add(A, d);
    return build({
      type: "g13_betrag", block: B("vektor"), level, params: { A, B: Bp },
      prompt: T(`Abstand der Punkte A${vec(A)} und B${vec(Bp)}?`, `Distanza tra i punti A${vec(A)} e B${vec(Bp)}?`), answer: lenOf(d), tolerance: 1e-9,
      hint: T("Verbindungsvektor AB = B − A, dann seine Länge.", "Vettore AB = B − A, poi la sua lunghezza."), solution: same(`AB = ${vec(d)}, |AB| = ${lenOf(d)}`),
    });
  }
  const [a, b, k] = (() => { const q = pick(rng, QUADS); return [q[0], q[1], q[2]] as V3; })();
  return build({
    type: "g13_betrag", block: B("vektor"), level, params: { a, b, k },
    prompt: same(`|(x | ${a} | ${b})| = ${Math.sqrt(k * k + a * a + b * b)}.  x = ? (x > 0)`), answer: k,
    hint: T("Quadrieren: x² + a² + b² = Länge².", "Eleva al quadrato: x² + a² + b² = lunghezza²."), solution: same(`x² = ${k * k + a * a + b * b} − ${a * a} − ${b * b} = ${k * k} → x = ${k}`),
  });
});

const CURATED: [V3, V3, number][] = [
  [[1, 0, 0], [1, 1, 0], 45], [[1, 1, 0], [0, 1, 1], 60], [[1, 0, 0], [0, 1, 0], 90], [[1, 1, 0], [1, -1, 0], 90],
  [[1, 1, 1], [1, -1, 0], 90], [[1, 1, 0], [-1, 0, 1], 120], [[1, 0, 0], [-1, 0, 0], 180], [[1, 0, 0], [1, 0, 0], 0],
];
const skalar = def("g13_skalar", B("vektor"), T("Skalarprodukt", "Prodotto scalare"), (level, rng) => {
  if (level === 1) {
    const a = randVec(rng, 5), b = randVec(rng, 5);
    return build({
      type: "g13_skalar", block: B("vektor"), level, params: { a, b },
      prompt: same(`${vec(a)} · ${vec(b)} = ?`), answer: dot(a, b),
      hint: T("Komponenten multiplizieren und addieren.", "Moltiplica le componenti e somma."), solution: same(`${a.map((x, i) => `${x}·${b[i]}`).join(" + ")} = ${dot(a, b)}`),
    });
  }
  if (level === 2) {
    let a: V3 = [0, 0, 0], b: V3 = [0, 0, 0], k = 0;
    for (let i = 0; i < 500; i++) {
      b = [ri(rng, -4, 4), ri(rng, -4, 4), riNz(rng, -3, 3)]; const a1 = ri(rng, -5, 5), a2 = ri(rng, -5, 5);
      const need = -(a1 * b[0] + a2 * b[1]);
      if (need % b[2] === 0) { k = need / b[2]; a = [a1, a2, k]; break; }
    }
    return build({
      type: "g13_skalar", block: B("vektor"), level, params: { a, b },
      prompt: same(`Für welches k sind (${num(a[0])} | ${num(a[1])} | k) und ${vec(b)} orthogonal?`), answer: k,
      hint: T("Orthogonal ⇔ Skalarprodukt = 0.", "Ortogonali ⇔ prodotto scalare = 0."), solution: same(`${a[0] * b[0] + a[1] * b[1]} + k·${b[2]} = 0 → k = ${k}`),
    });
  }
  const [a0, b0, deg] = pick(rng, CURATED); const m1 = ri(rng, 1, 3), m2 = ri(rng, 1, 3); const sh = ri(rng, 0, 2);
  const perm = (v: V3): V3 => (sh === 0 ? v : sh === 1 ? [v[2], v[0], v[1]] : [v[1], v[2], v[0]]);
  const a = scale(perm(a0), m1), b = scale(perm(b0), m2);
  return build({
    type: "g13_skalar", block: B("vektor"), level, params: { a, b, deg },
    prompt: T(`Winkel zwischen ${vec(a)} und ${vec(b)} (in Grad)?`, `Angolo tra ${vec(a)} e ${vec(b)} (in gradi)?`), answer: deg, tolerance: 0.5, unit: "°",
    hint: T("cos φ = (a·b) / (|a|·|b|)", "cos φ = (a·b) / (|a|·|b|)"), solution: same(`cos φ = ${dot(a, b)}/(${num(round(lenOf(a), 3))}·${num(round(lenOf(b), 3))}) → φ = ${deg}°`),
  });
});

const gerade = def("g13_gerade", B("gerade"), T("Geraden", "Rette"), (level, rng) => {
  const A = randVec(rng, 4); const v = randVec(rng, 3); if (isZero(v)) v[0] = 1;
  const t = riNz(rng, -3, 3); const P = add(A, scale(v, t));
  const g = `g: x = ${vec(A)} + t·${vec(v)}`;
  if (level === 1) {
    return build({
      type: "g13_gerade", block: B("gerade"), level, params: { A, v, t },
      prompt: T(`${g}. Für welches t ergibt sich der Punkt P${vec(P)}?`, `${g}. Per quale t si ottiene il punto P${vec(P)}?`), answer: t,
      hint: T("Komponente suchen, in der v ≠ 0 ist: P = A + t·v.", "Cerca una componente con v ≠ 0: P = A + t·v."), solution: same(`t = ${t}`),
    });
  }
  const v3 = riNz(rng, -3, 3); const v2: V3 = [v[0], v[1], v3]; const t0 = ri(rng, -3, 3);
  const A2: V3 = [A[0], A[1], -t0 * v3];
  const S = add(A2, scale(v2, t0));
  if (level === 2) {
    return build({
      type: "g13_gerade", block: B("gerade"), level, params: { A: A2, v: v2 },
      prompt: T(`g: x = ${vec(A2)} + t·${vec(v2)}. Die Gerade schneidet die x₁x₂-Ebene (x₃ = 0). Wie groß ist die x₁-Koordinate des Schnittpunkts?`, `g: x = ${vec(A2)} + t·${vec(v2)}. La retta interseca il piano x₁x₂ (x₃ = 0). Qual è la coordinata x₁ del punto?`), answer: S[0],
      hint: T("x₃ = 0 setzen, t bestimmen, dann x₁ berechnen.", "Poni x₃ = 0, trova t, poi calcola x₁."), solution: same(`t = ${t0}, S = ${vec(S)}`),
    });
  }
  // livello 3: distanza di un punto da una retta con direzione di lunghezza intera? → posizione di due rette
  return lageEx(level, rng);
});

/** Posizione reciproca di due rette (calcolo esatto con interi). */
export function lagePos(A: V3, v: V3, Bp: V3, w: V3): "identisch" | "parallel" | "schneidend" | "windschief" {
  const c = cross(v, w);
  if (isZero(c)) return isZero(cross(sub(Bp, A), v)) ? "identisch" : "parallel";
  return dot(sub(Bp, A), c) === 0 ? "schneidend" : "windschief";
}
const LAGE: Record<string, L> = {
  identisch: T("identisch", "coincidenti"), parallel: T("parallel (nicht identisch)", "parallele (distinte)"),
  schneidend: T("sie schneiden sich", "incidenti"), windschief: T("windschief", "sghembe"),
};
function lageEx(level: ExerciseLevel, rng: Rng) {
  const kinds = ["identisch", "parallel", "schneidend", "windschief"] as const;
  const kind = pick(rng, kinds);
  let A = randVec(rng, 3), v = randVec(rng, 2), w = randVec(rng, 2), Bp: V3 = [0, 0, 0];
  for (let i = 0; i < 500; i++) {
    A = randVec(rng, 3); v = randVec(rng, 2); w = randVec(rng, 2);
    if (isZero(v) || isZero(w)) continue;
    const c = cross(v, w);
    if (kind === "identisch" || kind === "parallel") {
      w = scale(v, riNz(rng, -2, 2));
      Bp = kind === "identisch" ? add(A, scale(v, ri(rng, -2, 2))) : add(A, randVec(rng, 2));
    } else {
      if (isZero(c)) continue;
      const P = randVec(rng, 3);
      A = sub(P, scale(v, ri(rng, -2, 2))); Bp = sub(P, scale(w, ri(rng, -2, 2)));
      if (kind === "windschief") Bp = add(Bp, c);
    }
    if (lagePos(A, v, Bp, w) === kind) break;
  }
  const real = lagePos(A, v, Bp, w);
  const text = T(`g: x = ${vec(A)} + s·${vec(v)},  h: x = ${vec(Bp)} + t·${vec(w)}. Lage von g und h?`, `g: x = ${vec(A)} + s·${vec(v)},  h: x = ${vec(Bp)} + t·${vec(w)}. Posizione di g e h?`);
  return build({
    type: "g13_gerade", block: B("gerade"), level, params: { A, v, Bp, w, kind: real },
    prompt: text, ...fixedMcL(kinds.map((k) => LAGE[k]), kinds.indexOf(real)),
    hint: T("1) Richtungsvektoren parallel? 2) Ja: liegt B auf g? Nein: Gleichungssystem A + s·v = B + t·w lösen.", "1) Vettori direzione paralleli? 2) Sì: B sta su g? No: risolvi il sistema A + s·v = B + t·w."), solution: LAGE[real],
  });
}

const ebene = def("g13_ebene", B("ebene"), T("Ebenen", "Piani"), (level, rng) => {
  if (level === 1) {
    const n = randVec(rng, 3); if (isZero(n)) n[0] = 1; const P = randVec(rng, 4);
    return build({
      type: "g13_ebene", block: B("ebene"), level, params: { n, P },
      prompt: same(`E: ${planeLhs(n)} = d  enthält P${vec(P)}.  d = ?`), answer: dot(n, P),
      hint: T("P in die Gleichung einsetzen.", "Sostituisci P nell'equazione."), solution: same(`d = ${dot(n, P)}`),
    });
  }
  if (level === 2) {
    const u = randVec(rng, 3), w = randVec(rng, 3); const n = cross(u, w); const comp = ri(rng, 0, 2);
    if (isZero(n)) return ebene.generate(2, rng);
    return build({
      type: "g13_ebene", block: B("ebene"), level, params: { u, w, comp },
      prompt: T(`Die Ebene wird von ${vec(u)} und ${vec(w)} aufgespannt. Der Normalenvektor u × w hat die ${comp + 1}. Komponente = ?`, `Il piano è generato da ${vec(u)} e ${vec(w)}. Il vettore normale u × w ha la componente ${comp + 1} = ?`), answer: n[comp],
      hint: T("Kreuzprodukt: (u₂w₃ − u₃w₂ | u₃w₁ − u₁w₃ | u₁w₂ − u₂w₁).", "Prodotto vettoriale: (u₂w₃ − u₃w₂ | u₃w₁ − u₁w₃ | u₁w₂ − u₂w₁)."), solution: same(`u × w = ${vec(n)}`),
    });
  }
  const n = niceVec(rng); const P = randVec(rng, 4); const k = riNz(rng, -3, 3); const nl = lenOf(n);
  const d = dot(n, P) - k * nl;
  return build({
    type: "g13_ebene", block: B("ebene"), level, params: { n, P, d },
    prompt: T(`E: ${planeLhs(n)} = ${num(d)}. Abstand des Punktes P${vec(P)} von E?`, `E: ${planeLhs(n)} = ${num(d)}. Distanza del punto P${vec(P)} da E?`), answer: Math.abs(k), tolerance: 1e-9,
    hint: T("Abstand = |n·P − d| / |n|", "Distanza = |n·P − d| / |n|"), solution: same(`|${dot(n, P)} − ${d}| / ${nl} = ${Math.abs(k)}`),
  });
});

const schnitt = def("g13_schnitt", B("ebene"), T("Gerade und Ebene", "Retta e piano"), (level, rng) => {
  let A = randVec(rng, 3), v = randVec(rng, 3), n = randVec(rng, 3); let t0 = ri(rng, -3, 3);
  for (let i = 0; i < 200 && (dot(n, v) === 0 || isZero(n)); i++) { v = randVec(rng, 3); n = randVec(rng, 3); }
  const S = add(A, scale(v, t0)); const d = dot(n, S);
  const plane = `E: ${planeLhs(n)} = ${num(d)}`;
  const line = `g: x = ${vec(A)} + t·${vec(v)}`;
  if (level === 1) {
    return build({
      type: "g13_schnitt", block: B("ebene"), level, params: { A, v, n, d },
      prompt: T(`${line}, ${plane}. Für welches t schneidet g die Ebene E?`, `${line}, ${plane}. Per quale t g interseca il piano E?`), answer: t0,
      hint: T("Punkt der Geraden in E einsetzen und nach t lösen.", "Sostituisci il punto della retta in E e risolvi in t."), solution: same(`t = (${d} − ${dot(n, A)})/${dot(n, v)} = ${t0}`),
    });
  }
  if (level === 2) {
    return build({
      type: "g13_schnitt", block: B("ebene"), level, params: { A, v, n, d },
      prompt: T(`${line}, ${plane}. x₁-Koordinate des Schnittpunkts?`, `${line}, ${plane}. Coordinata x₁ del punto di intersezione?`), answer: S[0],
      hint: T("Erst t bestimmen, dann in g einsetzen.", "Prima trova t, poi sostituisci in g."), solution: same(`t = ${t0}, S = ${vec(S)}`),
    });
  }
  // livello 3: parallela / contenuta / incidente
  const kind = ri(rng, 0, 2);
  let v3 = v;
  if (kind > 0) { const w = cross(n, randVec(rng, 3)); v3 = isZero(w) ? cross(n, [1, 0, 0]) : w; if (isZero(v3)) v3 = cross(n, [0, 1, 0]); }
  const A3 = kind === 2 ? S : kind === 1 ? add(S, n) : A;
  const nv = dot(n, v3); const nA = dot(n, A3);
  const real = nv !== 0 ? 0 : nA === d ? 2 : 1;
  const labels: L[] = [T("genau ein Schnittpunkt", "un solo punto di intersezione"), T("parallel, ohne gemeinsamen Punkt", "parallela, senza punti comuni"), T("g liegt in E", "g giace in E")];
  const line3 = `g: x = ${vec(A3)} + t·${vec(v3)}`;
  return build({
    type: "g13_schnitt", block: B("ebene"), level, params: { A: A3, v: v3, n, d },
    prompt: T(`${line3}, ${plane}. Lage von g zu E?`, `${line3}, ${plane}. Posizione di g rispetto a E?`), ...fixedMcL(labels, real),
    hint: T("n·v = 0? Dann parallel oder g liegt in E (Punkt A prüfen). Sonst genau ein Schnittpunkt.", "n·v = 0? Allora parallela o contenuta (controlla il punto A). Altrimenti un solo punto."), solution: labels[real],
  });
});

const kugel = def("g13_kugel", B("kugel"), T("Kugeln", "Sfere"), (level, rng) => {
  if (level === 1) {
    const M = randVec(rng, 5); const r = ri(rng, 1, 9);
    const part = (c: number, name: string) => (c === 0 ? `${name}²` : `(${name} ${c > 0 ? "−" : "+"} ${Math.abs(c)})²`);
    return build({
      type: "g13_kugel", block: B("kugel"), level, params: { M, r },
      prompt: same(`K: ${part(M[0], "x₁")} + ${part(M[1], "x₂")} + ${part(M[2], "x₃")} = ${r * r}.  Radius r = ?`), answer: r,
      hint: T("Kugelgleichung: (x−m)² = r² – r ist die Wurzel der rechten Seite.", "Equazione della sfera: (x−m)² = r² – r è la radice del membro destro."), solution: same(`r = √${r * r} = ${r}`),
    });
  }
  if (level === 2) {
    const M = randVec(rng, 4); const d = niceVec(rng); const P = add(M, d);
    return build({
      type: "g13_kugel", block: B("kugel"), level, params: { M, P },
      prompt: T(`Eine Kugel hat den Mittelpunkt M${vec(M)} und geht durch P${vec(P)}. Radius?`, `Una sfera ha centro M${vec(M)} e passa per P${vec(P)}. Raggio?`), answer: lenOf(d), tolerance: 1e-9,
      hint: T("r = |MP|", "r = |MP|"), solution: same(`MP = ${vec(d)}, r = ${lenOf(d)}`),
    });
  }
  const n = niceVec(rng); const M = randVec(rng, 4); const k = ri(rng, 1, 5) * (rng() < 0.5 ? -1 : 1); const nl = lenOf(n);
  const d = dot(n, M) - k * nl;
  return build({
    type: "g13_kugel", block: B("kugel"), level, params: { n, M, d },
    prompt: T(`Die Kugel um M${vec(M)} berührt die Ebene E: ${planeLhs(n)} = ${num(d)}. Radius?`, `La sfera di centro M${vec(M)} è tangente al piano E: ${planeLhs(n)} = ${num(d)}. Raggio?`), answer: Math.abs(k), tolerance: 1e-9,
    hint: T("Berührt die Ebene ⇒ r = Abstand des Mittelpunkts von E.", "Tangente al piano ⇒ r = distanza del centro da E."), solution: same(`r = |${dot(n, M)} − ${d}| / ${nl} = ${Math.abs(k)}`),
  });
});

const uneigentlich = def("g13_uneigentl", B("analysis"), T("Uneigentliche Integrale", "Integrali impropri"), (level, rng) => {
  if (level === 1) {
    const c = ri(rng, 1, 9); const a = pick(rng, [1, 2, 4, 5]);
    return build({
      type: "g13_uneigentl", block: B("analysis"), level, params: { c, a },
      prompt: same(`∫ von ${a} bis ∞ (${c * a} / x²) dx = ?`), answer: c,
      hint: T("Stammfunktion −c/x; Grenzwert für b → ∞ ist 0.", "Primitiva −c/x; il limite per b → ∞ è 0."), solution: same(`[−${c * a}/x] von ${a} bis ∞ = 0 + ${c * a}/${a} = ${c}`),
    });
  }
  if (level === 2) {
    const n = pick(rng, [3, 4]); const a = pick(rng, [1, 2]); const m = ri(rng, 1, 4);
    const c = m * (n - 1) * a ** (n - 1);
    return build({
      type: "g13_uneigentl", block: B("analysis"), level, params: { n, a, c },
      prompt: same(`∫ von ${a} bis ∞ (${c} / x${sup(n)}) dx = ?`), answer: m,
      hint: T("Stammfunktion von c·x⁻ⁿ ist c·x^(1−n)/(1−n).", "Primitiva di c·x⁻ⁿ è c·x^(1−n)/(1−n)."), solution: same(`${c}/(${n - 1}·${a}${sup(n - 1)}) = ${m}`),
    });
  }
  const p = pick(rng, [0.5, 1, 1.5, 2, 3]);
  const conv = p > 1;
  const labels = fixedMcL([T("konvergiert", "converge"), T("divergiert", "diverge")], conv ? 0 : 1);
  return build({
    type: "g13_uneigentl", block: B("analysis"), level, params: { p },
    prompt: same(`∫ von 1 bis ∞ (1 / x^${num(p)}) dx`.replace("^1 ", " ")), ...labels,
    hint: T("Konvergenz für p > 1, Divergenz für p ≤ 1.", "Converge per p > 1, diverge per p ≤ 1."), solution: conv ? T("konvergiert", "converge") : T("divergiert", "diverge"),
  });
});

const dichte = def("g13_dichte", B("stoch"), T("Stetige Zufallsvariablen", "Variabili aleatorie continue"), (level, rng) => {
  if (level === 1) {
    const a = ri(rng, 0, 5); const b = a + ri(rng, 4, 12); const c = ri(rng, a, b - 1); const e = ri(rng, c + 1, b);
    return build({
      type: "g13_dichte", block: B("stoch"), level, params: { a, b, c, e },
      prompt: T(`X ist gleichverteilt auf [${a}; ${b}]. P(${c} ≤ X ≤ ${e}) in %? (auf 0,1 gerundet)`, `X è uniforme su [${a}; ${b}]. P(${c} ≤ X ≤ ${e}) in %? (arrotonda a 0,1)`), answer: ((e - c) / (b - a)) * 100, tolerance: 0.06, unit: "%",
      hint: T("Bei Gleichverteilung: Länge des Teilintervalls / Länge des Intervalls.", "Per la distribuzione uniforme: lunghezza del sottointervallo / lunghezza dell'intervallo."), solution: same(`${e - c}/${b - a} = ${num(round(((e - c) / (b - a)) * 100, 1))} %`),
    });
  }
  if (level === 2) {
    if (rng() < 0.5) {
      const a = ri(rng, 0, 10); const b = a + 2 * ri(rng, 1, 8);
      return build({
        type: "g13_dichte", block: B("stoch"), level, params: { a, b },
        prompt: T(`X ist gleichverteilt auf [${a}; ${b}]. Erwartungswert E(X)?`, `X è uniforme su [${a}; ${b}]. Valore atteso E(X)?`), answer: (a + b) / 2,
        hint: T("Mitte des Intervalls.", "Il punto medio dell'intervallo."), solution: same(`(${a} + ${b})/2 = ${(a + b) / 2}`),
      });
    }
    const b = 3 * ri(rng, 1, 4);
    return build({
      type: "g13_dichte", block: B("stoch"), level, params: { b },
      prompt: T(`X hat die Dichte f(x) = 2x/${b * b} auf [0; ${b}] (sonst 0). Erwartungswert E(X) = ∫ x·f(x) dx = ?`, `X ha densità f(x) = 2x/${b * b} su [0; ${b}] (altrove 0). Valore atteso E(X) = ∫ x·f(x) dx = ?`), answer: (2 * b) / 3,
      hint: T("∫ von 0 bis b (2x²/b²) dx = 2b/3", "∫ da 0 a b (2x²/b²) dx = 2b/3"), solution: same(`E(X) = 2·${b}/3 = ${(2 * b) / 3}`),
    });
  }
  if (rng() < 0.5) {
    const b = pick(rng, [2, 4, 5]);
    return build({
      type: "g13_dichte", block: B("stoch"), level, params: { b },
      prompt: T(`f(x) = k·x ist auf [0; ${b}] eine Dichtefunktion (sonst 0). k = ? (als Dezimalzahl)`, `f(x) = k·x è una densità su [0; ${b}] (altrove 0). k = ? (come decimale)`), answer: 2 / (b * b), tolerance: 1e-6,
      hint: T("Das Integral über den Träger muss 1 sein: k·b²/2 = 1.", "L'integrale sul supporto deve essere 1: k·b²/2 = 1."), solution: same(`k = 2/${b * b} = ${num(2 / (b * b))}`),
    });
  }
  const b = pick(rng, [1, 2, 4]);
  return build({
    type: "g13_dichte", block: B("stoch"), level, params: { b },
    prompt: T(`f(x) = k·x² ist auf [0; ${b}] eine Dichtefunktion (sonst 0). k = ? (als Dezimalzahl)`, `f(x) = k·x² è una densità su [0; ${b}] (altrove 0). k = ? (come decimale)`), answer: 3 / b ** 3, tolerance: 1e-5,
    hint: T("k·b³/3 = 1", "k·b³/3 = 1"), solution: same(`k = 3/${b ** 3} = ${num(3 / b ** 3)}`),
  });
});

export const GRADE13_DEFS: ExerciseDef<ExerciseLevel>[] = [betrag, skalar, gerade, ebene, schnitt, kugel, uneigentlich, dichte];

