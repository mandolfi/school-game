// Aiuti comuni per i generatori di matematica del Gymnasium, classi 9–13.
// Formule in testo semplice leggibile (², √, ·, −), numeri con la virgola (DE e IT).
import type { ExerciseDef, ExerciseLevel, GenExercise } from "../math5/exercise-types.ts";
import { shuffleArr, type Rng } from "../math5/math.ts";
import type { L } from "../math5/i18n.ts";

export type { ExerciseDef, ExerciseLevel, GenExercise, Rng, L };

/** Testo nelle lingue dell'app (de/it); «en» ripete il tedesco, l'interfaccia non lo usa. */
export const T = (de: string, it: string): L => ({ de, it, en: de });
export const same = (s: string): L => T(s, s);

export const ri = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
export const pick = <X,>(rng: Rng, arr: readonly X[]): X => arr[Math.floor(rng() * arr.length)];
export const chance = (rng: Rng, p: number) => rng() < p;
/** Intero in [min,max] diverso da zero. */
export const riNz = (rng: Rng, min: number, max: number) => { let v = 0; while (v === 0) v = ri(rng, min, max); return v; };

const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "−": "⁻" };
/** Esponente in apice: sup(3) = «³». */
export const sup = (n: number | string) => String(n).split("").map((c) => SUP[c] ?? c).join("");

/** Numero formattato alla tedesca/italiana: virgola decimale, meno tipografico. */
export function num(n: number): string {
  if (Object.is(n, -0)) n = 0;
  const s = Number.isInteger(n) ? String(n) : String(Math.round(n * 10000) / 10000);
  return s.replace("-", "−").replace(".", ",");
}
/** Come num, ma con segno esplicito per i termini («+ 3», «− 2»): restituisce [segno, valore assoluto]. */
const signed = (n: number): [string, string] => [n < 0 ? "−" : "+", num(Math.abs(n))];

/** Polinomio da coefficienti in ordine decrescente: poly([2,−3,0,5]) = «2x³ − 3x² + 5». */
export function poly(coefs: number[], v = "x"): string {
  const deg = coefs.length - 1;
  let out = "";
  coefs.forEach((c, i) => {
    if (c === 0) return;
    const e = deg - i;
    const [sg, abs] = signed(c);
    const body = e === 0 ? abs : (Math.abs(c) === 1 ? "" : abs) + v + (e > 1 ? sup(e) : "");
    out += out === "" ? (c < 0 ? "−" : "") + body : ` ${sg} ${body}`;
  });
  return out === "" ? "0" : out;
}
/** «x − 3» / «x + 2» / «x». */
export const xMinus = (p: number, v = "x") => (p === 0 ? v : p > 0 ? `${v} − ${num(p)}` : `${v} + ${num(-p)}`);
/** Vettore in colonna riga: (1 | −2 | 3). */
export const vec = (v: number[]) => `(${v.map(num).join(" | ")})`;

/** Opzioni di scelta multipla con la risposta giusta in posizione casuale. */
export function mc(correct: string, wrong: string[], rng: Rng): { options: string[]; answer: number } {
  const uniq = [correct, ...wrong.filter((w, i) => w !== correct && wrong.indexOf(w) === i)];
  const list = shuffleArr(uniq, rng);
  return { options: list, answer: list.indexOf(correct) };
}
/** Opzioni fisse (es. Ja/Nein) nell'ordine dato. */
export const fixedMc = (options: string[], correct: number) => ({ options, answer: correct });

/** Scelta multipla con opzioni a parole, localizzate: in `optionsL` e (DE) in `options`. */
export function mcL(correct: L, wrong: L[], rng: Rng): { options: string[]; optionsL: L[]; answer: number } {
  const all = [correct, ...wrong.filter((w, i) => w.de !== correct.de && wrong.findIndex((x) => x.de === w.de) === i)];
  const list = shuffleArr(all, rng);
  return { options: list.map((o) => o.de), optionsL: list, answer: list.findIndex((o) => o.de === correct.de) };
}
/** Come mcL ma con l'ordine delle opzioni fisso. */
export function fixedMcL(list: L[], correct: number) {
  return { options: list.map((o) => o.de), optionsL: list, answer: correct };
}

export interface Spec {
  type: string; block: string; level: ExerciseLevel; params: Record<string, number | string | number[]>;
  prompt: L; hint: L; solution: L;
  answer: number; tolerance?: number; unit?: string; options?: string[]; optionsL?: L[];
}
/** Meno tipografico dove un numero negativo è stato scritto con il trattino. */
const fixMinus = (l: L): L => ({ de: l.de.replace(/(^|[ (|=→,])-(?=\d)/g, "$1−"), it: l.it.replace(/(^|[ (|=→,])-(?=\d)/g, "$1−"), en: l.en.replace(/(^|[ (|=→,])-(?=\d)/g, "$1−") });
export function build(s: Spec): GenExercise {
  return {
    type: s.type, block: s.block, level: s.level, params: s.params,
    prompt: fixMinus(s.prompt), options: s.options, optionsL: s.optionsL, answer: s.answer, tolerance: s.tolerance, unit: s.unit,
    traps: [], defaultTag: "generic", hint: fixMinus(s.hint), solution: [fixMinus(s.solution)],
  };
}

export type Gen = (level: ExerciseLevel, rng: Rng) => GenExercise;
export function def(type: string, block: string, name: L, generate: Gen): ExerciseDef<ExerciseLevel> {
  return { type, block, maxLevel: 3, name, generate };
}

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const round = (x: number, dec: number) => Math.round(x * 10 ** dec) / 10 ** dec;
