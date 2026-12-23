// Matematica Gymnasium classe 10 (LehrplanPLUS Bayern, G9): exponentielles Wachstum, Logarithmus,
// Bogenmaß e Sinus-/Kosinusfunktion, ganzrationale Funktionen, Raumgeometrie, zusammengesetzte Zufallsexperimente.
import { build, def, fixedMc, mc, num, pick, poly, ri, riNz, round, same, sup, T, type ExerciseDef, type ExerciseLevel } from "./util.ts";

const B = (s: string) => `g10.${s}`;

const expWachs = def("g10_expwachs", B("exp"), T("Exponentielles Wachstum", "Crescita esponenziale"), (level, rng) => {
  if (level === 1) {
    const K0 = pick(rng, [1, 2, 3, 5, 10, 50, 100]); const n = ri(rng, 2, 6);
    return build({
      type: "g10_expwachs", block: B("exp"), level, params: { K0, n },
      prompt: T(`Eine Bakterienkultur verdoppelt sich jede Stunde. Am Anfang sind es ${K0}. Wie viele sind es nach ${n} Stunden?`, `Una coltura di batteri raddoppia ogni ora. All'inizio sono ${K0}. Quanti sono dopo ${n} ore?`),
      answer: K0 * 2 ** n, hint: T("Nach jeder Stunde mal 2: K(n) = K₀ · 2ⁿ", "Ogni ora per 2: K(n) = K₀ · 2ⁿ"), solution: same(`${K0} · 2${sup(n)} = ${K0 * 2 ** n}`),
    });
  }
  if (level === 2) {
    const K0 = pick(rng, [100, 200, 500, 1000, 2000]); const p = pick(rng, [10, 20, 50]); const n = ri(rng, 2, 3);
    const q = 1 + p / 100;
    return build({
      type: "g10_expwachs", block: B("exp"), level, params: { K0, p, n },
      prompt: T(`${K0} € werden ${n} Jahre lang mit ${p} % Zinsen pro Jahr angelegt (Zinseszins). Kontostand am Ende?`, `${K0} € vengono investiti per ${n} anni con interesse composto del ${p} % all'anno. Saldo finale?`),
      answer: K0 * q ** n, tolerance: 0.01, unit: "€", hint: T("Wachstumsfaktor q = 1 + p/100, dann K₀ · qⁿ.", "Fattore q = 1 + p/100, poi K₀ · qⁿ."), solution: same(`${K0} · ${num(q)}${sup(n)} = ${num(round(K0 * q ** n, 2))} €`),
    });
  }
  if (rng() < 0.5) {
    const m0 = pick(rng, [400, 640, 800, 960, 1600]); const T2 = pick(rng, [2, 3, 5]); const k = ri(rng, 2, 4);
    return build({
      type: "g10_expwachs", block: B("exp"), level, params: { m0, T2, k },
      prompt: T(`Ein Stoff hat die Halbwertszeit ${T2} Tage. Am Anfang sind es ${m0} mg. Wie viel ist nach ${k * T2} Tagen noch da?`, `Una sostanza ha un tempo di dimezzamento di ${T2} giorni. All'inizio ci sono ${m0} mg. Quanto ne resta dopo ${k * T2} giorni?`),
      answer: m0 / 2 ** k, unit: "mg", hint: T("Pro Halbwertszeit halbiert sich die Menge.", "Per ogni tempo di dimezzamento la quantità si dimezza."), solution: same(`${m0} / 2${sup(k)} = ${num(m0 / 2 ** k)} mg`),
    });
  }
  const K0 = pick(rng, [500, 1000, 2500]); const n = ri(rng, 2, 3);
  return build({
    type: "g10_expwachs", block: B("exp"), level, params: { K0, n },
    prompt: T(`Ein Wert von ${K0} € sinkt jedes Jahr um 20 %. Wert nach ${n} Jahren?`, `Un valore di ${K0} € diminuisce ogni anno del 20 %. Valore dopo ${n} anni?`),
    answer: K0 * 0.8 ** n, tolerance: 0.01, unit: "€", hint: T("Abnahme um 20 % heißt q = 0,8.", "Diminuzione del 20 % significa q = 0,8."), solution: same(`${K0} · 0,8${sup(n)} = ${num(round(K0 * 0.8 ** n, 2))} €`),
  });
});

const expQ = def("g10_expq", B("exp"), T("Wachstumsfaktor", "Fattore di crescita"), (level, rng) => {
  const q = pick(rng, level === 1 ? [2, 3, 0.5, 1.5, 4] : [1.5, 2, 3, 0.5, 0.8, 1.2, 1.1, 0.9]);
  if (level === 1) {
    const K0 = ri(rng, 2, 10) * 4;
    return build({
      type: "g10_expq", block: B("exp"), level, params: { K0, q },
      prompt: T(`Eine Größe wächst exponentiell: von ${K0} auf ${num(K0 * q)} in einem Schritt. Wachstumsfaktor q?`, `Una grandezza cresce in modo esponenziale: da ${K0} a ${num(K0 * q)} in un passo. Fattore q?`),
      answer: q, tolerance: 1e-9, hint: T("q = neuer Wert : alter Wert", "q = valore nuovo : valore vecchio"), solution: same(`q = ${num(K0 * q)} : ${K0} = ${num(q)}`),
    });
  }
  if (level === 2) {
    const K0 = pick(rng, [100, 200, 400, 1000]);
    return build({
      type: "g10_expq", block: B("exp"), level, params: { K0, q },
      prompt: T(`Ein Wert steigt von ${K0} auf ${num(K0 * q)}. Um wie viel Prozent hat er sich verändert? (Abnahme als negative Zahl)`, `Un valore passa da ${K0} a ${num(K0 * q)}. Di quanto è cambiato in percentuale? (diminuzione come numero negativo)`),
      answer: round((q - 1) * 100, 6), tolerance: 1e-6, unit: "%", hint: T("p = (q − 1) · 100", "p = (q − 1) · 100"), solution: same(`q = ${num(q)} → p = ${num(round((q - 1) * 100, 6))} %`),
    });
  }
  const K0 = pick(rng, [100, 200, 400, 1000]);
  return build({
    type: "g10_expq", block: B("exp"), level, params: { K0, q },
    prompt: T(`Exponentielles Wachstum: K(0) = ${K0}, K(2) = ${num(round(K0 * q * q, 4))}. Wie groß ist der Wachstumsfaktor q pro Schritt (q > 0)?`, `Crescita esponenziale: K(0) = ${K0}, K(2) = ${num(round(K0 * q * q, 4))}. Quanto vale il fattore q per passo (q > 0)?`),
    answer: q, tolerance: 1e-6, hint: T("K(2) = K(0) · q², also q = √(K(2)/K(0)).", "K(2) = K(0) · q², quindi q = √(K(2)/K(0))."), solution: same(`q = √(${num(round(K0 * q * q, 4))}/${K0}) = ${num(q)}`),
  });
});

const logEval = def("g10_log", B("exp"), T("Logarithmus", "Logaritmo"), (level, rng) => {
  if (level === 1) {
    const b = pick(rng, [2, 3, 5, 10]); const k = ri(rng, 1, b === 10 ? 4 : b === 2 ? 7 : 4);
    return build({
      type: "g10_log", block: B("exp"), level, params: { b, k },
      prompt: same(`log${b === 10 ? "₁₀" : String.fromCharCode(0x2080 + b)} ${b ** k} = ?`), answer: k,
      hint: T(`Frage: ${b} hoch wie viel ergibt ${b ** k}?`, `Domanda: ${b} elevato a quanto fa ${b ** k}?`), solution: same(`${b}${sup(k)} = ${b ** k}, also ${k}`),
    });
  }
  if (level === 2) {
    const b = pick(rng, [2, 3, 5, 10]); const k = ri(rng, 1, 3);
    if (rng() < 0.5) {
      return build({
        type: "g10_log", block: B("exp"), level, params: { b, k },
        prompt: same(`log${b === 10 ? "₁₀" : String.fromCharCode(0x2080 + b)} (1/${b ** k}) = ?`), answer: -k,
        hint: T("1/bᵏ = b⁻ᵏ", "1/bᵏ = b⁻ᵏ"), solution: same(`1/${b ** k} = ${b}${sup(-k)} → ${-k}`),
      });
    }
    const x = ri(rng, 2, 6);
    return build({
      type: "g10_log", block: B("exp"), level, params: { b: x, k },
      prompt: same(`${x}^x = ${x ** k}.  x = ?`), answer: k, hint: T("Exponentenvergleich oder Logarithmus.", "Confronto degli esponenti o logaritmo."), solution: same(`x = log_${x}(${x ** k}) = ${k}`),
    });
  }
  if (rng() < 0.5) {
    const a = ri(rng, 2, 9); const b = pick(rng, [2, 3, 5]); const k = ri(rng, 2, 4);
    return build({
      type: "g10_log", block: B("exp"), level, params: { a, b, k },
      prompt: same(`${a} · ${b}^x = ${a * b ** k}.  x = ?`), answer: k,
      hint: T("Erst durch den Faktor vor der Potenz teilen, dann logarithmieren.", "Prima dividi per il fattore davanti alla potenza, poi il logaritmo."), solution: same(`${b}^x = ${b ** k} → x = ${k}`),
    });
  }
  const x = ri(rng, 2, 6); const k = ri(rng, 2, 4);
  return build({
    type: "g10_log", block: B("exp"), level, params: { x, k },
    prompt: same(`log_x ${x ** k} = ${k}.  Basis x = ?`), answer: x,
    hint: T("Definition: log_x(y) = k bedeutet x^k = y.", "Definizione: log_x(y) = k significa x^k = y."), solution: same(`x${sup(k)} = ${x ** k} → x = ${x}`),
  });
});

const LG2 = 0.301, LG3 = 0.4771;
const logLaw = def("g10_loggesetz", B("exp"), T("Logarithmengesetze", "Leggi dei logaritmi"), (level, rng) => {
  if (level === 1) {
    const b = pick(rng, [2, 3, 10]); const i = ri(rng, 1, 3); const j = ri(rng, 1, 3); const sub = rng() < 0.5;
    const [i2, j2] = sub ? [Math.max(i, j) + 1, Math.min(i, j)] : [i, j];
    const sym = b === 10 ? "₁₀" : String.fromCharCode(0x2080 + b);
    return build({
      type: "g10_loggesetz", block: B("exp"), level, params: { b, i: i2, j: j2 },
      prompt: same(`log${sym} ${b ** i2} ${sub ? "−" : "+"} log${sym} ${b ** j2} = ?`), answer: sub ? i2 - j2 : i2 + j2,
      hint: T("Beide Logarithmen einzeln bestimmen – oder log(u·v) bzw. log(u/v) nutzen.", "Calcola i due logaritmi – oppure usa log(u·v) o log(u/v)."), solution: same(`${i2} ${sub ? "−" : "+"} ${j2} = ${sub ? i2 - j2 : i2 + j2}`),
    });
  }
  if (level === 2) {
    const b = pick(rng, [2, 3]); const k = ri(rng, 1, 3); const n = ri(rng, 2, 4);
    const sym = String.fromCharCode(0x2080 + b);
    return build({
      type: "g10_loggesetz", block: B("exp"), level, params: { b, k, n },
      prompt: same(`${n} · log${sym} ${b ** k} = ?`), answer: n * k, hint: T("n · log(u) = log(uⁿ)", "n · log(u) = log(uⁿ)"), solution: same(`${n} · ${k} = ${n * k}`),
    });
  }
  const forms = [
    { de: "lg 6", f: LG2 + LG3, e: "lg 2 + lg 3" }, { de: "lg 12", f: 2 * LG2 + LG3, e: "2·lg 2 + lg 3" },
    { de: "lg 18", f: LG2 + 2 * LG3, e: "lg 2 + 2·lg 3" }, { de: "lg 8", f: 3 * LG2, e: "3·lg 2" },
    { de: "lg 9", f: 2 * LG3, e: "2·lg 3" }, { de: "lg 5", f: 1 - LG2, e: "1 − lg 2" }, { de: "lg 1,5", f: LG3 - LG2, e: "lg 3 − lg 2" },
  ];
  const f = pick(rng, forms);
  return build({
    type: "g10_loggesetz", block: B("exp"), level, params: { f: f.de },
    prompt: T(`Gegeben: lg 2 ≈ 0,301 und lg 3 ≈ 0,477. Berechne ${f.de} (auf 3 Dezimalen).`, `Dati: lg 2 ≈ 0,301 e lg 3 ≈ 0,477. Calcola ${f.de} (3 decimali).`),
    answer: f.f, tolerance: 0.003, hint: T("Zerlege das Argument in Faktoren aus 2 und 3 (und 10) und nutze die Logarithmengesetze.", "Scomponi l'argomento in fattori 2, 3 (e 10) e usa le leggi dei logaritmi."), solution: same(`${f.de} = ${f.e} ≈ ${num(round(f.f, 3))}`),
  });
});

const BOGEN: [number, string][] = [[30, "π/6"], [45, "π/4"], [60, "π/3"], [90, "π/2"], [120, "2π/3"], [135, "3π/4"], [150, "5π/6"], [180, "π"], [225, "5π/4"], [270, "3π/2"], [300, "5π/3"], [360, "2π"]];
const bogen = def("g10_bogen", B("trigfkt"), T("Gradmaß und Bogenmaß", "Gradi e radianti"), (level, rng) => {
  if (level === 1) {
    const [deg, rad] = pick(rng, BOGEN);
    const { options, answer } = mc(rad, BOGEN.filter(([, r]) => r !== rad).map(([, r]) => r).sort(() => rng() - 0.5).slice(0, 3), rng);
    return build({
      type: "g10_bogen", block: B("trigfkt"), level, params: { deg }, prompt: same(`${deg}° im Bogenmaß = ?`), options, answer,
      hint: T("180° entsprechen π.", "180° corrispondono a π."), solution: same(`${deg}° = ${deg}/180 · π = ${rad}`),
    });
  }
  if (level === 2) {
    const [deg, rad] = pick(rng, BOGEN);
    return build({
      type: "g10_bogen", block: B("trigfkt"), level, params: { deg }, prompt: same(`${rad} im Gradmaß = ? °`), answer: deg, unit: "°",
      hint: T("π entspricht 180°.", "π corrisponde a 180°."), solution: same(`${rad} = ${deg}°`),
    });
  }
  const r = pick(rng, [3, 6, 9, 12]); const al = pick(rng, [30, 60, 90, 120, 150, 180, 270]);
  return build({
    type: "g10_bogen", block: B("trigfkt"), level, params: { r, al },
    prompt: T(`Ein Kreisbogen hat den Radius ${r} cm und den Mittelpunktswinkel ${al}°. Seine Länge ist b = ? · π (cm).`, `Un arco ha raggio ${r} cm e angolo al centro ${al}°. La sua lunghezza è b = ? · π (cm).`),
    answer: (r * al) / 180, tolerance: 1e-6, unit: "· π cm", hint: T("b = r · φ mit φ im Bogenmaß; φ = α/180° · π.", "b = r · φ con φ in radianti; φ = α/180° · π."), solution: same(`b = ${r} · ${al}/180 · π = ${num((r * al) / 180)}π`),
  });
});

const SPEC: [string, number, string][] = [["sin 30°", 30, "1/2"], ["sin 45°", 45, "√2/2"], ["sin 60°", 60, "√3/2"], ["sin 90°", 90, "1"], ["sin 0°", 0, "0"], ["cos 0°", 0, "1"], ["cos 30°", 30, "√3/2"], ["cos 45°", 45, "√2/2"], ["cos 60°", 60, "1/2"], ["cos 90°", 90, "0"]];
const sinFkt = def("g10_sinfkt", B("trigfkt"), T("Sinus und Kosinus", "Seno e coseno"), (level, rng) => {
  if (level === 1) {
    const [name, , val] = pick(rng, SPEC);
    const { options, answer } = mc(val, ["0", "1/2", "√2/2", "√3/2", "1"].filter((v) => v !== val).sort(() => rng() - 0.5).slice(0, 3), rng);
    return build({
      type: "g10_sinfkt", block: B("trigfkt"), level, params: { name }, prompt: same(`${name} = ?`), options, answer,
      hint: T("Merke die Werte für 0°, 30°, 45°, 60°, 90°: sin: 0, ½, √2/2, √3/2, 1 (cos rückwärts).", "Ricorda i valori per 0°, 30°, 45°, 60°, 90°: sin: 0, ½, √2/2, √3/2, 1 (cos al contrario)."), solution: same(`${name} = ${val}`),
    });
  }
  const a = riNz(rng, -4, 5); const d = ri(rng, -3, 4);
  if (level === 2) {
    const kind = ri(rng, 0, 2);
    const f = `f(x) = ${num(a)} · sin x${d === 0 ? "" : d > 0 ? ` + ${d}` : ` − ${-d}`}`;
    const [de, it, ans] = kind === 0 ? ["größter Funktionswert", "valore massimo", Math.abs(a) + d] : kind === 1 ? ["kleinster Funktionswert", "valore minimo", -Math.abs(a) + d] : ["Amplitude", "ampiezza", Math.abs(a)];
    return build({
      type: "g10_sinfkt", block: B("trigfkt"), level, params: { a, d, kind },
      prompt: T(`${f}.  ${de}?`, `${f}.  ${it}?`), answer: ans as number, hint: T("sin x liegt zwischen −1 und 1. Mit a strecken (Betrag!), mit d verschieben.", "sin x sta tra −1 e 1. Allunga con a (valore assoluto!), trasla con d."), solution: same(`${ans}`),
    });
  }
  const b = pick(rng, [2, 4, 0.5, 1, 3]);
  return build({
    type: "g10_sinfkt", block: B("trigfkt"), level, params: { a, b },
    prompt: T(`f(x) = ${num(a)} · sin(${num(b)}x).  Die kleinste Periode ist p = ? · π.`, `f(x) = ${num(a)} · sin(${num(b)}x).  Il periodo minimo è p = ? · π.`),
    answer: 2 / b, tolerance: 0.01, unit: "· π", hint: T("Periode von sin(bx) ist 2π/b.", "Il periodo di sin(bx) è 2π/b."), solution: same(`p = 2π/${num(b)} = ${num(round(2 / b, 4))}π`),
  });
});

const polyVal = def("g10_polyval", B("poly"), T("Funktionswert", "Valore della funzione"), (level, rng) => {
  const deg = level + 1;
  const coefs = Array.from({ length: deg + 1 }, (_, i) => (i === 0 ? riNz(rng, -3, 3) : ri(rng, -4, 4)));
  const x0 = level === 1 ? ri(rng, 0, 4) : ri(rng, -3, 3);
  const val = coefs.reduce((acc, c) => acc * x0 + c, 0);
  return build({
    type: "g10_polyval", block: B("poly"), level, params: { coefs, x0 },
    prompt: same(`f(x) = ${poly(coefs)}.  f(${num(x0)}) = ?`), answer: val,
    hint: T("Setze x ein – bei negativem x Klammern verwenden!", "Sostituisci x – con x negativo usa le parentesi!"), solution: same(`f(${num(x0)}) = ${val}`),
  });
});

const polyNull = def("g10_polynull", B("poly"), T("Nullstellen", "Zeri"), (level, rng) => {
  if (level === 1) {
    const r = [ri(rng, -6, 6), ri(rng, -6, 6), ri(rng, -6, 6)].sort((x, y) => x - y);
    const fac = r.map((v) => (v === 0 ? "x" : `(x ${v > 0 ? "−" : "+"} ${Math.abs(v)})`)).join(" · ");
    return build({
      type: "g10_polynull", block: B("poly"), level, params: { r },
      prompt: same(`f(x) = ${fac}.  Größte Nullstelle?`), answer: r[2], hint: T("Ein Produkt ist 0, wenn ein Faktor 0 ist.", "Un prodotto è 0 se un fattore è 0."), solution: same(`x = ${r.join(", ")}`),
    });
  }
  if (level === 2) {
    let p = ri(rng, -5, 5), q = ri(rng, -5, 5); if (p === q) q = p + 1;
    const co = [1, -(p + q), p * q, 0];
    return build({
      type: "g10_polynull", block: B("poly"), level, params: { p, q },
      prompt: same(`f(x) = ${poly(co)}.  Größte Nullstelle?`), answer: Math.max(0, p, q),
      hint: T("x ausklammern: x · (x² + … ) = 0, dann die quadratische Gleichung lösen.", "Raccogli x: x · (x² + …) = 0, poi risolvi l'equazione quadratica."), solution: same(`x(x ${p > 0 ? "−" : "+"} ${Math.abs(p)})(x ${q > 0 ? "−" : "+"} ${Math.abs(q)}) → ${[0, p, q].sort((a, b) => a - b).join(", ")}`),
    });
  }
  let p = ri(rng, 1, 5), q = ri(rng, 1, 5); if (p === q) q = p + 1;
  return build({
    type: "g10_polynull", block: B("poly"), level, params: { p, q },
    prompt: same(`f(x) = ${poly([1, 0, -(p * p + q * q), 0, p * p * q * q])}.  Größte Nullstelle?`), answer: Math.max(p, q),
    hint: T("Substitution z = x²: z² − (…)z + (…) = 0. Dann x = ±√z.", "Sostituzione z = x²: z² − (…)z + (…) = 0. Poi x = ±√z."), solution: same(`z = ${p * p} oder z = ${q * q} → x = ±${p}, ±${q}`),
  });
});

const polyVerh = def("g10_polyverh", B("poly"), T("Verhalten für große x", "Comportamento per x grandi"), (level, rng) => {
  const n = ri(rng, 2, 5); const a = riNz(rng, -4, 4);
  const co = [a, ...Array.from({ length: n }, () => ri(rng, -5, 5))];
  const inf = (s: number) => (s > 0 ? "+∞" : "−∞");
  const right = Math.sign(a); const left = n % 2 === 0 ? Math.sign(a) : -Math.sign(a);
  const f = `f(x) = ${poly(co)}`;
  if (level < 3) {
    const askLeft = level === 2;
    const { options, answer } = fixedMc(["+∞", "−∞", "0"], (askLeft ? left : right) > 0 ? 0 : 1);
    return {
      ...build({
        type: "g10_polyverh", block: B("poly"), level, params: { n, a, left: askLeft ? 1 : 0 },
        prompt: T(`${f}.  Wohin geht f(x) für x → ${askLeft ? "−∞" : "+∞"}?`, `${f}.  Dove va f(x) per x → ${askLeft ? "−∞" : "+∞"}?`), options, answer,
        hint: T("Nur der Term mit der höchsten Potenz zählt. Gerader Grad: beide Seiten gleich, ungerader: verschieden.", "Conta solo il termine di grado più alto. Grado pari: stessi segni ai due lati, dispari: opposti."), solution: same(inf(askLeft ? left : right)),
      }),
    };
  }
  const combos = [[1, 1], [-1, -1], [-1, 1], [1, -1]] as const;
  const labels = combos.map(([l, r]) => `x → −∞: ${inf(l)},  x → +∞: ${inf(r)}`);
  const ci = combos.findIndex(([l, r]) => l === left && r === right);
  return build({
    type: "g10_polyverh", block: B("poly"), level, params: { n, a },
    prompt: T(`${f}.  Welche Aussage stimmt?`, `${f}.  Quale affermazione è corretta?`), options: labels, answer: ci,
    hint: T("Grad und Vorzeichen des höchsten Koeffizienten bestimmen das Verhalten.", "Grado e segno del coefficiente di grado più alto determinano il comportamento."), solution: same(labels[ci]),
  });
});

const koerper = def("g10_koerper", B("raum"), T("Körper", "Solidi"), (level, rng) => {
  if (level === 1) {
    const a = ri(rng, 2, 9); let h = ri(rng, 2, 12); if ((a * a * h) % 3 !== 0) h = Math.ceil(h / 3) * 3;
    return build({
      type: "g10_koerper", block: B("raum"), level, params: { a, h },
      prompt: T(`Quadratische Pyramide: Grundkante a = ${a} cm, Höhe h = ${h} cm. Volumen?`, `Piramide a base quadrata: lato a = ${a} cm, altezza h = ${h} cm. Volume?`),
      answer: (a * a * h) / 3, unit: "cm³", hint: T("V = ⅓ · G · h mit G = a²", "V = ⅓ · G · h con G = a²"), solution: same(`V = ⅓ · ${a * a} · ${h} = ${(a * a * h) / 3} cm³`),
    });
  }
  if (level === 2) {
    const r = ri(rng, 2, 9); let h = ri(rng, 2, 12); if ((r * r * h) % 3 !== 0) h = Math.ceil(h / 3) * 3;
    return build({
      type: "g10_koerper", block: B("raum"), level, params: { r, h },
      prompt: T(`Kegel: r = ${r} cm, h = ${h} cm. Volumen V = ? · π (cm³)`, `Cono: r = ${r} cm, h = ${h} cm. Volume V = ? · π (cm³)`),
      answer: (r * r * h) / 3, unit: "· π cm³", hint: T("V = ⅓ · π · r² · h", "V = ⅓ · π · r² · h"), solution: same(`V = ⅓ · ${r * r} · ${h} · π = ${(r * r * h) / 3}π`),
    });
  }
  const mode = ri(rng, 0, 2);
  if (mode === 0) {
    const r = pick(rng, [3, 6]);
    return build({
      type: "g10_koerper", block: B("raum"), level, params: { r, mode },
      prompt: T(`Kugel mit Radius r = ${r} cm. Volumen V = ? · π (cm³)`, `Sfera di raggio r = ${r} cm. Volume V = ? · π (cm³)`), answer: (4 * r ** 3) / 3, unit: "· π cm³",
      hint: T("V = 4/3 · π · r³", "V = 4/3 · π · r³"), solution: same(`V = 4/3 · ${r ** 3} · π = ${(4 * r ** 3) / 3}π`),
    });
  }
  if (mode === 1) {
    const r = ri(rng, 2, 10);
    return build({
      type: "g10_koerper", block: B("raum"), level, params: { r, mode },
      prompt: T(`Kugel mit Radius r = ${r} cm. Oberfläche O = ? · π (cm²)`, `Sfera di raggio r = ${r} cm. Superficie O = ? · π (cm²)`), answer: 4 * r * r, unit: "· π cm²",
      hint: T("O = 4 · π · r²", "O = 4 · π · r²"), solution: same(`O = 4 · ${r * r} · π = ${4 * r * r}π`),
    });
  }
  const [r, h, s] = pick(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]]);
  return build({
    type: "g10_koerper", block: B("raum"), level, params: { r, h, s },
    prompt: T(`Kegel: r = ${r} cm, h = ${h} cm. Mantelfläche M = ? · π (cm²)`, `Cono: r = ${r} cm, h = ${h} cm. Superficie laterale M = ? · π (cm²)`), answer: r * s, unit: "· π cm²",
    hint: T("Erst die Mantellinie s = √(r² + h²), dann M = π · r · s.", "Prima l'apotema s = √(r² + h²), poi M = π · r · s."), solution: same(`s = ${s}, M = π · ${r} · ${s} = ${r * s}π`),
  });
});

const baum = def("g10_baum", B("zufall"), T("Baumdiagramm", "Diagramma ad albero"), (level, rng) => {
  if (level === 1) {
    const n = pick(rng, [5, 10]); const r = n === 5 ? ri(rng, 1, 4) : ri(rng, 1, 9);
    const p = ((r / n) ** 2) * 100;
    return build({
      type: "g10_baum", block: B("zufall"), level, params: { n, r },
      prompt: T(`Urne mit ${n} Kugeln, davon ${r} rot. Zweimal ziehen MIT Zurücklegen. P(zweimal rot) in %?`, `Urna con ${n} palline, di cui ${r} rosse. Due estrazioni CON reinserimento. P(due rosse) in %?`),
      answer: p, tolerance: 0.05, unit: "%", hint: T("Pfadregel: Wahrscheinlichkeiten entlang des Pfades multiplizieren.", "Regola del cammino: moltiplica le probabilità lungo il percorso."), solution: same(`${r}/${n} · ${r}/${n} = ${num(round(p, 2))} %`),
    });
  }
  const n = ri(rng, 4, 10); const r = ri(rng, 2, n - 1);
  if (level === 2) {
    const p = ((r * (r - 1)) / (n * (n - 1))) * 100;
    return build({
      type: "g10_baum", block: B("zufall"), level, params: { n, r },
      prompt: T(`Urne mit ${n} Kugeln, davon ${r} rot. Zweimal ziehen OHNE Zurücklegen. P(zweimal rot) in %? (auf 0,1 gerundet)`, `Urna con ${n} palline, di cui ${r} rosse. Due estrazioni SENZA reinserimento. P(due rosse) in %? (arrotonda a 0,1)`),
      answer: p, tolerance: 0.06, unit: "%", hint: T("Beim zweiten Zug sind eine Kugel und eine rote weniger in der Urne.", "Alla seconda estrazione c'è una pallina in meno e una rossa in meno."), solution: same(`${r}/${n} · ${r - 1}/${n - 1} = ${num(round(p, 1))} %`),
    });
  }
  const p = ((2 * r * (n - r)) / (n * (n - 1))) * 100;
  return build({
    type: "g10_baum", block: B("zufall"), level, params: { n, r },
    prompt: T(`Urne mit ${n} Kugeln, davon ${r} rot. Zweimal ziehen OHNE Zurücklegen. P(genau eine rote) in %? (auf 0,1 gerundet)`, `Urna con ${n} palline, di cui ${r} rosse. Due estrazioni SENZA reinserimento. P(esattamente una rossa) in %? (arrotonda a 0,1)`),
    answer: p, tolerance: 0.06, unit: "%", hint: T("Zwei Pfade: rot-nicht rot und nicht rot-rot. Summenregel!", "Due percorsi: rossa-non rossa e non rossa-rossa. Regola della somma!"), solution: same(`2 · ${r}/${n} · ${n - r}/${n - 1} = ${num(round(p, 1))} %`),
  });
});

const mind1 = def("g10_mind1", B("zufall"), T("Mindestens einmal", "Almeno una volta"), (level, rng) => {
  if (level < 3) {
    const [p, pt, sp] = level === 1 ? [0.5, "Münze: Zahl", "moneta: testa"] : [1 / 6, "Würfel: 6", "dado: 6"];
    const n = level === 1 ? ri(rng, 2, 5) : ri(rng, 2, 4);
    const ans = (1 - (1 - p) ** n) * 100;
    return build({
      type: "g10_mind1", block: B("zufall"), level, params: { n, p },
      prompt: T(`${n}-mal werfen (${pt}). P(mindestens einmal) in %? (auf 0,1 gerundet)`, `${n} lanci (${sp}). P(almeno una volta) in %? (arrotonda a 0,1)`),
      answer: ans, tolerance: 0.06, unit: "%", hint: T("Gegenereignis: kein einziges Mal. P = 1 − (1 − p)ⁿ", "Evento contrario: mai. P = 1 − (1 − p)ⁿ"), solution: same(`1 − ${num(round(1 - p, 4))}${sup(n)} = ${num(round(ans, 1))} %`),
    });
  }
  const p = pick(rng, [0.5, 1 / 6, 0.1, 0.2]); const target = pick(rng, [75, 90, 95, 99]);
  let n = 1; while ((1 - (1 - p) ** n) * 100 < target) n++;
  return build({
    type: "g10_mind1", block: B("zufall"), level, params: { p, target },
    prompt: T(`Ein Ereignis tritt mit p = ${num(round(p, 4))} ein. Wie oft muss man es mindestens versuchen, damit es mit mindestens ${target} % mindestens einmal eintritt?`, `Un evento accade con p = ${num(round(p, 4))}. Quante prove servono almeno perché accada almeno una volta con probabilità ≥ ${target} %?`),
    answer: n, hint: T("1 − (1 − p)ⁿ ≥ Ziel – ausprobieren oder mit Logarithmus lösen.", "1 − (1 − p)ⁿ ≥ obiettivo – prova o risolvi con il logaritmo."), solution: same(`n = ${n}`),
  });
});

export const GRADE10_DEFS: ExerciseDef<ExerciseLevel>[] = [expWachs, expQ, logEval, logLaw, bogen, sinFkt, polyVal, polyNull, polyVerh, koerper, baum, mind1];
