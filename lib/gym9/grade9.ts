// Matematica Gymnasium classe 9 (LehrplanPLUS Bayern, G9): Quadratwurzeln, quadratische Gleichungen
// e Funktionen, Satz des Pythagoras, Strahlensatz/Ähnlichkeit, Trigonometrie, Vierfeldertafel, Potenzen.
import { build, def, mc, mcL, num, pick, poly, ri, riNz, round, same, sup, T, xMinus, type ExerciseDef, type ExerciseLevel } from "./util.ts";

const B = (s: string) => `g9.${s}`;

const wurzel = def("g9_wurzel", B("wurzeln"), T("Quadratwurzeln", "Radici quadrate"), (level, rng) => {
  if (level === 1) {
    const k = ri(rng, 2, 20);
    return build({
      type: "g9_wurzel", block: B("wurzeln"), level, params: { k },
      prompt: same(`√${k * k} = ?`), answer: k,
      hint: T("Welche Zahl mal sich selbst ergibt die Zahl unter der Wurzel?", "Quale numero per se stesso dà il numero sotto la radice?"),
      solution: same(`${k}² = ${k * k}, also √${k * k} = ${k}`),
    });
  }
  if (level === 2) {
    const s = pick(rng, [2, 3, 5, 6, 7]); const u = ri(rng, 1, 4); const v = ri(rng, 1, 4);
    const x = s * u * u; const y = s * v * v;
    return build({
      type: "g9_wurzel", block: B("wurzeln"), level, params: { x, y },
      prompt: same(`√${x} · √${y} = ?`), answer: s * u * v,
      hint: T("√a · √b = √(a·b). Dann die Wurzel ziehen.", "√a · √b = √(a·b). Poi estrai la radice."),
      solution: same(`√${x} · √${y} = √${x * y} = ${s * u * v}`),
    });
  }
  const b = pick(rng, [2, 3, 5, 6, 7]); const k = ri(rng, 2, 9); const n = k * k * b;
  return build({
    type: "g9_wurzel", block: B("wurzeln"), level, params: { n, b },
    prompt: same(`√${n} = k · √${b}.  k = ?`), answer: k,
    hint: T(`Suche eine Quadratzahl, die ${n} teilt: ${n} = ? · ${b}.`, `Cerca un quadrato che divide ${n}: ${n} = ? · ${b}.`),
    solution: same(`${n} = ${k * k} · ${b}, also √${n} = ${k}·√${b}`),
  });
});

const quadGl = def("g9_quadgl", B("quadgl"), T("Quadratische Gleichungen", "Equazioni quadratiche"), (level, rng) => {
  if (level === 1) {
    const a = pick(rng, [1, 2, 3, 4, 5]); const k = ri(rng, 2, 12);
    return build({
      type: "g9_quadgl", block: B("quadgl"), level, params: { a, k },
      prompt: T(`${a === 1 ? "" : a}x² = ${a * k * k}. Wie lautet die positive Lösung?`, `${a === 1 ? "" : a}x² = ${a * k * k}. Qual è la soluzione positiva?`),
      answer: k,
      hint: T("Zuerst durch den Faktor vor x² teilen, dann Wurzel ziehen.", "Prima dividi per il fattore davanti a x², poi estrai la radice."),
      solution: same(`x² = ${k * k}, also x = ${k} (oder −${k})`),
    });
  }
  const larger = rng() < 0.5;
  const a = level === 2 ? 1 : pick(rng, [2, 3]);
  let r1 = ri(rng, -9, 8); let r2 = ri(rng, -9, 9);
  if (r2 <= r1) r2 = r1 + ri(rng, 1, 4);
  const co = [a, -a * (r1 + r2), a * r1 * r2];
  const ans = larger ? r2 : r1;
  return build({
    type: "g9_quadgl", block: B("quadgl"), level, params: { a, r1, r2, larger: larger ? 1 : 0 },
    prompt: T(`${poly(co)} = 0. Wie lautet die ${larger ? "größere" : "kleinere"} Lösung?`, `${poly(co)} = 0. Qual è la soluzione ${larger ? "maggiore" : "minore"}?`),
    answer: ans,
    hint: a === 1
      ? T("Zwei Zahlen suchen: Summe = −p, Produkt = q (Satz von Vieta) – oder die Lösungsformel.", "Cerca due numeri: somma = −p, prodotto = q (Vieta) – oppure la formula risolutiva.")
      : T("Erst durch den Faktor vor x² teilen, dann Lösungsformel oder Vieta.", "Prima dividi per il fattore davanti a x², poi formula o Vieta."),
    solution: same(`${a === 1 ? "" : `${a}·`}(${xMinus(r1)})(${xMinus(r2)}) = 0 → x = ${r1} oder x = ${r2}`),
  });
});

const diskr = def("g9_diskr", B("quadgl"), T("Diskriminante", "Discriminante"), (level, rng) => {
  if (level < 3) {
    const a = level === 1 ? 1 : riNz(rng, -3, 4); const b = ri(rng, -8, 8); const c = ri(rng, -6, 6);
    const D = b * b - 4 * a * c;
    return build({
      type: "g9_diskr", block: B("quadgl"), level, params: { a, b, c },
      prompt: T(`${poly([a, b, c])} = 0.  D = b² − 4ac = ?`, `${poly([a, b, c])} = 0.  D = b² − 4ac = ?`), answer: D,
      hint: T("Setze a, b und c in D = b² − 4ac ein. Achtung bei Minuszeichen!", "Sostituisci a, b, c in D = b² − 4ac. Attenzione ai segni meno!"),
      solution: same(`D = (${num(b)})² − 4·(${num(a)})·(${num(c)}) = ${D}`),
    });
  }
  const kind = ri(rng, 0, 2); // 0 = nessuna, 1 = una, 2 = due soluzioni
  let a = 1, b = 0, c = 0;
  for (let i = 0; i < 100; i++) {
    a = riNz(rng, -2, 3); b = ri(rng, -6, 6); c = ri(rng, -6, 6);
    const D = b * b - 4 * a * c;
    if ((kind === 0 && D < 0) || (kind === 1 && D === 0) || (kind === 2 && D > 0)) break;
    if (i === 99) { a = 1; b = 2 * ri(rng, 1, 4); c = (b * b) / 4; } // ripiego: D = 0
  }
  const D = b * b - 4 * a * c;
  const right = D < 0 ? 0 : D === 0 ? 1 : 2;
  const labels = [T("keine Lösung", "nessuna soluzione"), T("genau eine Lösung", "una sola soluzione"), T("zwei Lösungen", "due soluzioni")];
  const m = mcL(labels[right], labels.filter((_, i) => i !== right), rng);
  return build({
    type: "g9_diskr", block: B("quadgl"), level, params: { a, b, c },
    prompt: T(`Wie viele Lösungen hat ${poly([a, b, c])} = 0?`, `Quante soluzioni ha ${poly([a, b, c])} = 0?`),
    ...m,
    hint: T("Berechne D = b² − 4ac: D < 0 keine, D = 0 eine, D > 0 zwei Lösungen.", "Calcola D = b² − 4ac: D < 0 nessuna, D = 0 una, D > 0 due soluzioni."),
    solution: same(`D = ${D}`),
  });
});

const scheitel = def("g9_scheitel", B("quadfkt"), T("Scheitelpunkt", "Vertice della parabola"), (level, rng) => {
  if (level === 1) {
    const d = ri(rng, -6, 6); const e = ri(rng, -8, 8); const askX = rng() < 0.5;
    return build({
      type: "g9_scheitel", block: B("quadfkt"), level, params: { d, e, askX: askX ? 1 : 0 },
      prompt: T(`f(x) = (${xMinus(d)})² ${e < 0 ? "−" : "+"} ${Math.abs(e)}.  ${askX ? "x" : "y"}-Koordinate des Scheitelpunkts?`, `f(x) = (${xMinus(d)})² ${e < 0 ? "−" : "+"} ${Math.abs(e)}.  Coordinata ${askX ? "x" : "y"} del vertice?`),
      answer: askX ? d : e,
      hint: T("Scheitelform f(x) = (x − d)² + e: der Scheitelpunkt ist S(d | e).", "Forma del vertice f(x) = (x − d)² + e: il vertice è S(d | e)."),
      solution: same(`S(${d} | ${e})`),
    });
  }
  if (level === 2) {
    const h = ri(rng, -5, 5); const b = -2 * h; const c = ri(rng, -9, 9);
    const ys = c - h * h;
    return build({
      type: "g9_scheitel", block: B("quadfkt"), level, params: { b, c },
      prompt: T(`f(x) = ${poly([1, b, c])}.  y-Koordinate des Scheitelpunkts?`, `f(x) = ${poly([1, b, c])}.  Coordinata y del vertice?`), answer: ys,
      hint: T("Quadratische Ergänzung: x_S = −b/2, dann x_S in f einsetzen.", "Completamento del quadrato: x_V = −b/2, poi sostituisci in f."),
      solution: same(`x_S = ${h}, f(${h}) = ${ys}`),
    });
  }
  const a = pick(rng, [-2, -1, 1, 2]); const xs = ri(rng, -4, 4); const ys = ri(rng, -9, 9);
  const b = -2 * a * xs; const c = ys + a * xs * xs;
  return build({
    type: "g9_scheitel", block: B("quadfkt"), level, params: { a, b, c },
    prompt: T(`f(x) = ${poly([a, b, c])}.  Welchen Wert hat der ${a > 0 ? "kleinste" : "größte"} Funktionswert?`, `f(x) = ${poly([a, b, c])}.  Qual è il valore ${a > 0 ? "minimo" : "massimo"} della funzione?`),
    answer: ys,
    hint: T("Der Extremwert liegt im Scheitelpunkt: x_S = −b/(2a).", "L'estremo è nel vertice: x_V = −b/(2a)."),
    solution: same(`x_S = ${xs}, f(${xs}) = ${ys}`),
  });
});

const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
const pyth = def("g9_pyth", B("pythagoras"), T("Satz des Pythagoras", "Teorema di Pitagora"), (level, rng) => {
  if (level < 3) {
    const [a0, b0, c0] = pick(rng, level === 1 ? TRIPLES.slice(0, 2) : TRIPLES);
    const s = level === 1 ? ri(rng, 1, 3) : ri(rng, 1, 4);
    const [a, b, c] = [a0 * s, b0 * s, c0 * s];
    const findHyp = level === 1 || rng() < 0.4;
    if (findHyp) {
      return build({
        type: "g9_pyth", block: B("pythagoras"), level, params: { a, b },
        prompt: T(`Rechtwinkliges Dreieck: Katheten a = ${a} cm und b = ${b} cm. Hypotenuse c?`, `Triangolo rettangolo: cateti a = ${a} cm e b = ${b} cm. Ipotenusa c?`),
        answer: c, unit: "cm",
        hint: T("c² = a² + b²", "c² = a² + b²"), solution: same(`c² = ${a}² + ${b}² = ${a * a + b * b}, c = ${c}`),
      });
    }
    return build({
      type: "g9_pyth", block: B("pythagoras"), level, params: { a, c },
      prompt: T(`Rechtwinkliges Dreieck: Hypotenuse c = ${c} cm, eine Kathete a = ${a} cm. Andere Kathete b?`, `Triangolo rettangolo: ipotenusa c = ${c} cm, un cateto a = ${a} cm. Altro cateto b?`),
      answer: b, unit: "cm",
      hint: T("b² = c² − a²", "b² = c² − a²"), solution: same(`b² = ${c}² − ${a}² = ${c * c - a * a}, b = ${b}`),
    });
  }
  let a = 0, b = 0, c2 = 0;
  do { a = ri(rng, 2, 12); b = ri(rng, 2, 12); c2 = a * a + b * b; } while (Number.isInteger(Math.sqrt(c2)));
  const c = Math.sqrt(c2);
  return build({
    type: "g9_pyth", block: B("pythagoras"), level, params: { a, b },
    prompt: T(`Ein Rechteck ist ${a} cm lang und ${b} cm breit. Wie lang ist die Diagonale? (auf 0,1 cm gerundet)`, `Un rettangolo è lungo ${a} cm e largo ${b} cm. Quanto è lunga la diagonale? (arrotonda a 0,1 cm)`),
    answer: c, tolerance: 0.05, unit: "cm",
    hint: T("Die Diagonale ist die Hypotenuse. Wurzel mit dem Taschenrechner.", "La diagonale è l'ipotenusa. Radice con la calcolatrice."),
    solution: same(`d = √(${a}² + ${b}²) = √${c2} ≈ ${num(round(c, 1))} cm`),
  });
});

const strahl = def("g9_strahl", B("aehnlich"), T("Strahlensatz", "Teorema di Talete (fascio di rette)"), (level, rng) => {
  // SA = q·u, SA' = p·u, AB = q·w  →  A'B' = p·w
  const [p, q] = level === 1 ? [pick(rng, [2, 3]), 1] : pick(rng, [[3, 2], [5, 2], [5, 3], [4, 3], [7, 2], [5, 4]] as [number, number][]);
  const u = ri(rng, 1, 3); const w = ri(rng, 1, 4);
  const SA = q * u, SAp = p * u, AB = q * w, ApBp = p * w;
  if (level < 3) {
    return build({
      type: "g9_strahl", block: B("aehnlich"), level, params: { SA, SAp, AB },
      prompt: T(`Zwei Strahlen von S, AB ∥ A'B'. SA = ${SA} cm, SA' = ${SAp} cm, AB = ${AB} cm. Wie lang ist A'B'?`, `Due semirette da S, AB ∥ A'B'. SA = ${SA} cm, SA' = ${SAp} cm, AB = ${AB} cm. Quanto è lungo A'B'?`),
      answer: ApBp, unit: "cm",
      hint: T("SA'/SA = A'B'/AB", "SA'/SA = A'B'/AB"), solution: same(`A'B' = AB · SA'/SA = ${AB} · ${SAp}/${SA} = ${ApBp} cm`),
    });
  }
  const AAp = SAp - SA;
  return build({
    type: "g9_strahl", block: B("aehnlich"), level, params: { SA, AAp, AB },
    prompt: T(`Zwei Strahlen von S, AB ∥ A'B'. SA = ${SA} cm, AA' = ${AAp} cm, AB = ${AB} cm. Wie lang ist A'B'?`, `Due semirette da S, AB ∥ A'B'. SA = ${SA} cm, AA' = ${AAp} cm, AB = ${AB} cm. Quanto è lungo A'B'?`),
    answer: ApBp, unit: "cm",
    hint: T("Erst SA' = SA + AA' berechnen, dann SA'/SA = A'B'/AB.", "Prima SA' = SA + AA', poi SA'/SA = A'B'/AB."),
    solution: same(`SA' = ${SA} + ${AAp} = ${SAp}; A'B' = ${AB} · ${SAp}/${SA} = ${ApBp} cm`),
  });
});

const aehnl = def("g9_aehnl", B("aehnlich"), T("Ähnlichkeit und Maßstab", "Similitudine e scala"), (level, rng) => {
  if (level === 1) {
    const k = ri(rng, 2, 5); const l = ri(rng, 2, 9);
    return build({
      type: "g9_aehnl", block: B("aehnlich"), level, params: { k, l },
      prompt: T(`Zwei ähnliche Figuren, Streckungsfaktor k = ${k}. Eine Seite der kleinen Figur ist ${l} cm. Die entsprechende Seite der großen Figur?`, `Due figure simili, fattore di scala k = ${k}. Un lato della figura piccola è ${l} cm. Il lato corrispondente della grande?`),
      answer: k * l, unit: "cm", hint: T("Längen mal k.", "Lunghezze per k."), solution: same(`${l} · ${k} = ${k * l} cm`),
    });
  }
  if (level === 2) {
    const k = ri(rng, 2, 6); const A = ri(rng, 2, 15);
    return build({
      type: "g9_aehnl", block: B("aehnlich"), level, params: { k, A },
      prompt: T(`Ähnliche Figuren, alle Längen werden mit k = ${k} vergrößert. Die kleine Figur hat den Flächeninhalt ${A} cm². Flächeninhalt der großen Figur?`, `Figure simili, tutte le lunghezze moltiplicate per k = ${k}. La figura piccola ha area ${A} cm². Area della grande?`),
      answer: A * k * k, unit: "cm²", hint: T("Flächen wachsen mit k².", "Le aree crescono con k²."), solution: same(`${A} · ${k}² = ${A * k * k} cm²`),
    });
  }
  const [p, q] = pick(rng, [[3, 2], [5, 3], [5, 2], [4, 3], [7, 3]] as [number, number][]);
  const m = ri(rng, 1, 3); const n = ri(rng, 1, 3);
  const A1 = q * q * m, A2 = p * p * m, a1 = q * n;
  return build({
    type: "g9_aehnl", block: B("aehnlich"), level, params: { A1, A2, a1 },
    prompt: T(`Zwei ähnliche Dreiecke haben die Flächeninhalte ${A1} cm² und ${A2} cm². Im kleineren ist eine Seite ${a1} cm lang. Wie lang ist die entsprechende Seite im größeren?`, `Due triangoli simili hanno aree ${A1} cm² e ${A2} cm². Nel più piccolo un lato misura ${a1} cm. Quanto misura il lato corrispondente nel più grande?`),
    answer: p * n, unit: "cm",
    hint: T("Flächenverhältnis = k². Also k = √(A₂/A₁).", "Rapporto delle aree = k². Quindi k = √(A₂/A₁)."),
    solution: same(`k = √(${A2}/${A1}) = ${p}/${q}; Seite = ${a1} · ${p}/${q} = ${p * n} cm`),
  });
});

const trig = def("g9_trig", B("trig"), T("Trigonometrie", "Trigonometria"), (level, rng) => {
  if (level === 1) {
    const [a, b, c] = pick(rng, TRIPLES.slice(0, 3));
    const fn = pick(rng, ["sin", "cos", "tan"] as const);
    const val = { sin: `${a}/${c}`, cos: `${b}/${c}`, tan: `${a}/${b}` }[fn];
    const wrong = [`${b}/${c}`, `${a}/${c}`, `${a}/${b}`, `${b}/${a}`, `${c}/${a}`].filter((x) => x !== val);
    const { options, answer } = mc(val, wrong.slice(0, 3), rng);
    return build({
      type: "g9_trig", block: B("trig"), level, params: { a, b, c, fn },
      prompt: T(`Rechtwinkliges Dreieck, Katheten ${a} und ${b}, Hypotenuse ${c}. α liegt der Kathete ${a} gegenüber. ${fn} α = ?`, `Triangolo rettangolo, cateti ${a} e ${b}, ipotenusa ${c}. α è opposto al cateto ${a}. ${fn} α = ?`),
      options, answer,
      hint: T("sin = Gegenkathete/Hypotenuse, cos = Ankathete/Hypotenuse, tan = Gegenkathete/Ankathete.", "sin = cateto opposto/ipotenusa, cos = cateto adiacente/ipotenusa, tan = opposto/adiacente."),
      solution: same(`${fn} α = ${val}`),
    });
  }
  if (level === 2) {
    const c = 2 * ri(rng, 2, 10); const v = rng() < 0.5;
    if (v) {
      return build({
        type: "g9_trig", block: B("trig"), level, params: { c },
        prompt: T(`Rechtwinkliges Dreieck, Hypotenuse c = ${c} cm, α = 30°. Wie lang ist die Gegenkathete von α? (sin 30° = 0,5)`, `Triangolo rettangolo, ipotenusa c = ${c} cm, α = 30°. Quanto è lungo il cateto opposto ad α? (sin 30° = 0,5)`),
        answer: c / 2, unit: "cm", hint: T("Gegenkathete = c · sin α", "Cateto opposto = c · sin α"), solution: same(`a = ${c} · 0,5 = ${c / 2} cm`),
      });
    }
    const b = ri(rng, 2, 15);
    return build({
      type: "g9_trig", block: B("trig"), level, params: { b },
      prompt: T(`Rechtwinkliges Dreieck mit α = 45°. Die Ankathete von α ist ${b} cm lang. Wie lang ist die Gegenkathete? (tan 45° = 1)`, `Triangolo rettangolo con α = 45°. Il cateto adiacente ad α è lungo ${b} cm. Quanto è lungo il cateto opposto? (tan 45° = 1)`),
      answer: b, unit: "cm", hint: T("Gegenkathete = Ankathete · tan α", "Opposto = adiacente · tan α"), solution: same(`a = ${b} · 1 = ${b} cm`),
    });
  }
  const mode = ri(rng, 0, 3);
  const al = ri(rng, 20, 70); const rad = (al * Math.PI) / 180;
  if (mode === 3) {
    const c = ri(rng, 8, 20); const a = round(c * Math.sin(rad), 2);
    const ang = (Math.asin(a / c) * 180) / Math.PI;
    return build({
      type: "g9_trig", block: B("trig"), level, params: { a: num(a), c },
      prompt: T(`Rechtwinkliges Dreieck: Gegenkathete a = ${num(a)} cm, Hypotenuse c = ${c} cm. Wie groß ist α? (in Grad, auf 0,1° gerundet)`, `Triangolo rettangolo: cateto opposto a = ${num(a)} cm, ipotenusa c = ${c} cm. Quanto vale α? (in gradi, arrotonda a 0,1°)`),
      answer: ang, tolerance: 0.06, unit: "°", hint: T("sin α = a/c, dann sin⁻¹ am Taschenrechner.", "sin α = a/c, poi sin⁻¹ con la calcolatrice."),
      solution: same(`α = sin⁻¹(${num(a)}/${c}) ≈ ${num(round(ang, 1))}°`),
    });
  }
  const c = ri(rng, 6, 20);
  const fns = [
    { n: "sin", v: c * Math.sin(rad), t: T("die Gegenkathete", "il cateto opposto"), g: "a = c · sin α" },
    { n: "cos", v: c * Math.cos(rad), t: T("die Ankathete", "il cateto adiacente"), g: "b = c · cos α" },
    { n: "tan", v: c * Math.tan(rad), t: T("die Gegenkathete", "il cateto opposto"), g: "a = b · tan α" },
  ];
  const f = fns[mode];
  const given = f.n === "tan" ? T("Ankathete b", "cateto adiacente b") : T("Hypotenuse c", "ipotenusa c");
  return build({
    type: "g9_trig", block: B("trig"), level, params: { al, c, fn: f.n },
    prompt: T(`Rechtwinkliges Dreieck: α = ${al}°, ${given.de} = ${c} cm. Wie lang ist ${f.t.de}? (auf 0,1 cm gerundet)`, `Triangolo rettangolo: α = ${al}°, ${given.it} = ${c} cm. Quanto è lungo ${f.t.it}? (arrotonda a 0,1 cm)`),
    answer: f.v, tolerance: 0.06, unit: "cm", hint: T(`${f.g} – Taschenrechner auf DEG stellen.`, `${f.g} – calcolatrice in modalità DEG.`),
    solution: same(`${f.g} ≈ ${num(round(f.v, 1))} cm`),
  });
});

const vier = def("g9_vierfeld", B("wahrsch"), T("Vierfeldertafel", "Tabella a quattro campi"), (level, rng) => {
  const N = level < 3 ? 100 : pick(rng, [20, 25, 40, 50, 200]);
  let nA = 0, nB = 0, nAB = 0;
  do { nA = ri(rng, Math.round(N * 0.3), Math.round(N * 0.7)); nB = ri(rng, Math.round(N * 0.3), Math.round(N * 0.7)); nAB = ri(rng, Math.max(0, nA + nB - N), Math.min(nA, nB)); } while (nAB === 0 || nAB === Math.min(nA, nB));
  const ctx = T(`Von ${N} Jugendlichen spielen ${nA} Fußball, ${nB} Basketball und ${nAB} beides.`, `Su ${N} ragazzi, ${nA} giocano a calcio, ${nB} a basket e ${nAB} a entrambi.`);
  if (level === 1) {
    const only = rng() < 0.5; const ans = only ? nA - nAB : nB - nAB;
    return build({
      type: "g9_vierfeld", block: B("wahrsch"), level, params: { N, nA, nB, nAB },
      prompt: T(`${ctx.de} Wie viele spielen nur ${only ? "Fußball" : "Basketball"}?`, `${ctx.it} Quanti giocano solo a ${only ? "calcio" : "basket"}?`),
      answer: ans, hint: T("Von allen in der Sportart die abziehen, die beides spielen.", "Togli da chi fa lo sport quelli che li fanno entrambi."),
      solution: same(`${only ? nA : nB} − ${nAB} = ${ans}`),
    });
  }
  if (level === 2) {
    const ans = N - (nA + nB - nAB);
    return build({
      type: "g9_vierfeld", block: B("wahrsch"), level, params: { N, nA, nB, nAB },
      prompt: T(`${ctx.de} Wie viele spielen keins von beiden?`, `${ctx.it} Quanti non giocano a nessuno dei due?`),
      answer: ans, hint: T("Mindestens eins: A + B − beides. Der Rest spielt keins.", "Almeno uno: A + B − entrambi. Gli altri non giocano."),
      solution: same(`${N} − (${nA} + ${nB} − ${nAB}) = ${ans}`),
    });
  }
  const exactlyOne = nA + nB - 2 * nAB;
  return build({
    type: "g9_vierfeld", block: B("wahrsch"), level, params: { N, nA, nB, nAB },
    prompt: T(`${ctx.de} Mit welcher Wahrscheinlichkeit (in %) spielt eine zufällig gewählte Person genau eine der beiden Sportarten?`, `${ctx.it} Con quale probabilità (in %) una persona scelta a caso pratica esattamente uno dei due sport?`),
    answer: (exactlyOne / N) * 100, tolerance: 0.05, unit: "%",
    hint: T("Genau eine = (nur A) + (nur B). Dann durch die Gesamtzahl teilen.", "Esattamente uno = (solo A) + (solo B). Poi dividi per il totale."),
    solution: same(`(${nA - nAB} + ${nB - nAB})/${N} = ${exactlyOne}/${N} = ${num((exactlyOne / N) * 100)} %`),
  });
});

const potenz = def("g9_potenz", B("potenzen"), T("Potenzen", "Potenze"), (level, rng) => {
  if (level === 1) {
    const a = pick(rng, [2, 3, 5, 10]); const m = ri(rng, 2, 8); const n = ri(rng, 2, 6);
    const k = ri(rng, 0, 2);
    const [txt, ans] = k === 0 ? [`${a}${sup(m)} · ${a}${sup(n)} = ${a}^?`, m + n]
      : k === 1 ? [`(${a}${sup(m)})${sup(n)} = ${a}^?`, m * n]
      : [`${a}${sup(m + n)} : ${a}${sup(n)} = ${a}^?`, m];
    return build({
      type: "g9_potenz", block: B("potenzen"), level, params: { a, m, n, k },
      prompt: same(String(txt)), answer: ans,
      hint: T("Potenzgesetze: gleiche Basis → Exponenten addieren (Produkt), subtrahieren (Quotient), multiplizieren (Potenz einer Potenz).", "Leggi delle potenze: stessa base → somma (prodotto), differenza (quoziente), prodotto (potenza di potenza) degli esponenti."),
      solution: same(`Exponent: ${ans}`),
    });
  }
  if (level === 2) {
    const [a, n] = pick(rng, [[2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [3, 1], [3, 2], [3, 3], [4, 1], [4, 2], [5, 1], [5, 2], [10, 1], [10, 2], [10, 3]] as [number, number][]);
    return build({
      type: "g9_potenz", block: B("potenzen"), level, params: { a, n },
      prompt: same(`${a}${sup(-n)} = ?  (als Dezimalzahl)`), answer: a ** -n, tolerance: 1e-9,
      hint: T("a⁻ⁿ = 1/aⁿ", "a⁻ⁿ = 1/aⁿ"), solution: same(`${a}${sup(-n)} = 1/${a ** n} = ${num(a ** -n)}`),
    });
  }
  const r = pick(rng, [2, 3, 4, 5]); const n = pick(rng, [2, 3, 4]);
  let m = ri(rng, 1, 5); if (m === n) m = n + 1;
  const base = r ** n;
  if (base > 700 || r ** m > 2000) return potenz.generate(3, rng);
  return build({
    type: "g9_potenz", block: B("potenzen"), level, params: { base, m, n },
    prompt: same(`${base}^(${m}/${n}) = ?`), answer: r ** m,
    hint: T(`a^(m/n) = (n-te Wurzel aus a)^m. Zuerst die ${n}. Wurzel aus ${base}.`, `a^(m/n) = (radice n-esima di a)^m. Prima la radice ${n}-esima di ${base}.`),
    solution: same(`${base}^(1/${n}) = ${r}, dann ${r}${sup(m)} = ${r ** m}`),
  });
});

export const GRADE9_DEFS: ExerciseDef<ExerciseLevel>[] = [wurzel, quadGl, diskr, scheitel, pyth, strahl, aehnl, trig, vier, potenz];
