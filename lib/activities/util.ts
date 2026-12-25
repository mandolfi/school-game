// Attività interattive (CR-15): stesso contratto degli altri generatori, quindi il server
// rigenera da (tipo, livello, seed) e valuta la risposta costruita (lib/activities/check.ts).
import type { ExerciseDef, ExerciseLevel, GenExercise, Interaction, Pic, TapItem } from "../math5/exercise-types.ts";
import type { L } from "../math5/i18n.ts";
import { shuffleArr, type Rng } from "../math5/math.ts";
import { t } from "../math5/types.ts";

export const ri = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
export const pickN = <T,>(rng: Rng, arr: readonly T[], n: number): T[] => shuffleArr([...arr], rng).slice(0, n);
export const one = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
export const same = (s: string): L => t(s, s, s);
/** «tedesco|italiano» → testo localizzato. */
export const T = (s: string): L => { const [de, it, en] = s.split("|"); return t(de, it ?? de, en ?? de); };

export interface Act {
  interaction: Interaction; prompt: L; say?: L; pic?: Pic; hint: L; solution: L;
  params: Record<string, number | string>;
}

function answerOf(ix: Interaction): number {
  switch (ix.kind) {
    case "order": return ix.items.length;
    case "match": return ix.left.length;
    case "line": return ix.target;
    case "table": case "fill": return ix.blanks.length;
    case "clock": return ix.h * 100 + ix.m;
    case "compose": return ix.target;
    case "memory": return ix.cards.length / 2;
    case "trace": return 1;
    case "grid": return ix.x * 100 + ix.y;
  }
}

export function act(type: string, name: L, gen: (level: 1 | 2 | 3, rng: Rng) => Act): ExerciseDef<ExerciseLevel> {
  const block = type.split("_")[0];
  return {
    type, block, name, maxLevel: 3,
    generate(level, rng): GenExercise {
      const l = Math.min(Math.max(level, 1), 3) as 1 | 2 | 3;
      const a = gen(l, rng);
      return {
        type, block, level: l, params: a.params, prompt: a.prompt, say: a.say ?? a.prompt, pic: a.pic,
        interaction: a.interaction, answer: answerOf(a.interaction), traps: [], defaultTag: "generic",
        hint: a.hint, solution: [a.solution],
      };
    },
  };
}

/** Abbinamento da coppie [sinistra, destra]; destra mescolata. */
export function matchIx(rng: Rng, pairs: readonly (readonly [L, L])[]): Interaction {
  const left: TapItem[] = pairs.map(([l], i) => ({ id: `l${i}`, label: l }));
  const right: TapItem[] = shuffleArr(pairs.map(([, r], i) => ({ id: `r${i}`, label: r })), rng);
  return { kind: "match", left, right, pairs: Object.fromEntries(pairs.map((_, i) => [`l${i}`, `r${i}`])) };
}

/** Ordinamento: `sorted` è l'ordine giusto, gli elementi vengono mescolati (mai già in ordine). */
export function orderIx(rng: Rng, sorted: readonly L[]): Interaction {
  const items: TapItem[] = sorted.map((label, i) => ({ id: `o${i}`, label }));
  let shuffled = shuffleArr([...items], rng);
  if (shuffled.every((x, i) => x === items[i])) shuffled = [...items.slice(1), items[0]];
  return { kind: "order", items: shuffled, correctOrder: items.map((i) => i.id) };
}

/** Memory: ogni coppia [a, b] diventa due carte mescolate. */
export function memoryIx(rng: Rng, pairs: readonly (readonly [string, string])[]): Interaction {
  return { kind: "memory", cards: shuffleArr(pairs.flatMap(([a, b], pair) => [{ pair, face: a }, { pair, face: b }]), rng) };
}
