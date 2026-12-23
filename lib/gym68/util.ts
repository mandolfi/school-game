// Helper comuni ai generatori di matematica Gymnasium 6–8 (LehrplanPLUS Bayern).
// Tutto è deterministico dal seed: stesso (tipo, livello, seed) = stesso esercizio,
// così il server può rigenerare e valutare. I numeri nei testi usano il formato tedesco.
import { formatDecimalDE, gcd, shuffleArr, type ErrorTag, type Rng } from "../math5/math.ts";
import type { ExerciseDef, ExerciseLevel, GenExercise } from "../math5/exercise-types.ts";
import type { L } from "../math5/i18n.ts";
import { t } from "../math5/types.ts";

export { t, gcd, shuffleArr };
export type { ExerciseDef, ExerciseLevel, GenExercise, L, Rng, ErrorTag };

export const ri = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
export const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
/** Numero in formato tedesco (virgola decimale), senza decimali inutili. */
export const d = (n: number, maxFrac = 4) => formatDecimalDE(round(n), maxFrac);
/** Arrotonda via errori di virgola mobile (es. 0.1+0.2). */
export const round = (n: number, places = 6) => Math.round(n * 10 ** places) / 10 ** places;
/** Numero con segno esplicito per i termini: +3 / −3. */
export const sgn = (n: number) => (n < 0 ? `−${Math.abs(n)}` : `+${n}`);
/** Come d() ma col meno tipografico, per i testi. */
export const m = (n: number) => d(n).replace("-", "−");
/** Frazione come testo. */
export const frac = (a: number, b: number) => `${a}/${b}`;
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

/** Una sola stringa uguale in tutte le lingue (formule). */
export const same = (s: string): L => t(s, s, s);

/** Meno tipografico nei numeri negativi (non tocca i trattini di parole come «3-mal»). */
const fixL = (l: L): L => {
  const f = (x: string) => x.replace(/(^|[\s(=|;])-(?=[\dx])/g, "$1−");
  return { de: f(l.de), it: f(l.it), en: f(l.en) };
};

interface Common {
  type: string; block: string; level: ExerciseLevel;
  params: Record<string, number | string | number[]>;
  prompt: L; hint: L; solution: L[];
  traps?: { value: number; tag: ErrorTag }[];
  defaultTag?: ErrorTag;
}

/** Esercizio a risposta numerica (input da tastiera). */
export function numEx(o: Common & { answer: number; unit?: string; tolerance?: number }): GenExercise {
  const answer = round(o.answer);
  return {
    type: o.type, block: o.block, level: o.level, params: o.params, prompt: fixL(o.prompt),
    answer, unit: o.unit, tolerance: o.tolerance ?? (Number.isInteger(answer) ? 0 : 1e-6),
    traps: (o.traps ?? []).filter((x) => Math.abs(x.value - answer) > 1e-6),
    defaultTag: o.defaultTag ?? "generic", hint: fixL(o.hint), solution: o.solution.map(fixL),
  };
}

/** Esercizio a scelta multipla: la risposta giusta più distrattori (anche con tag diagnostico). */
export function choiceEx(
  o: Common & { correct: string; wrong: { text: string; tag?: ErrorTag }[] },
  rng: Rng,
  count = 4,
): GenExercise {
  const seen = new Set([o.correct]);
  const wrong = o.wrong.filter((w) => !seen.has(w.text) && seen.add(w.text)).slice(0, count - 1);
  const items = shuffleArr([{ text: o.correct, tag: null as ErrorTag | null }, ...wrong.map((w) => ({ text: w.text, tag: w.tag ?? ("generic" as ErrorTag) }))], rng);
  return {
    type: o.type, block: o.block, level: o.level, params: o.params, prompt: fixL(o.prompt),
    options: items.map((i) => i.text), answer: items.findIndex((i) => i.tag === null),
    traps: items.flatMap((i, idx) => (i.tag && i.tag !== "generic" ? [{ value: idx, tag: i.tag as ErrorTag }] : [])),
    defaultTag: o.defaultTag ?? "generic", hint: fixL(o.hint), solution: o.solution.map(fixL),
  };
}

/** Costruisce una def con nome in 3 lingue. */
export function def(type: string, block: string, name: L, generate: (level: 1 | 2 | 3, rng: Rng) => GenExercise): ExerciseDef<ExerciseLevel> {
  return { type, block, name, generate: generate as ExerciseDef<ExerciseLevel>["generate"] };
}

/** Frazione ridotta ai minimi termini, sempre con denominatore positivo. */
export function reduce(n: number, den: number): [number, number] {
  const g = gcd(Math.abs(n), Math.abs(den)) || 1;
  const s = den < 0 ? -1 : 1;
  return [(s * n) / g, (s * den) / g];
}
/** Testo di una frazione ridotta (intero se il denominatore è 1). */
export const fracText = (n: number, den: number) => {
  const [a, b] = reduce(n, den);
  return b === 1 ? String(a) : `${a}/${b}`;
};
