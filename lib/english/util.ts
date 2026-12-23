// Helper comuni ai generatori di English (Gymnasium 5–8, LehrplanPLUS Bayern).
// Tutto è deterministico dal seed. Contenuto in inglese, consegne in DE/IT/EN.
// Le risposte sono sempre a scelta multipla su liste curate: nessuna traduzione libera.
import { choiceEx, def, pick, ri, same, t, shuffleArr, type ExerciseDef, type ExerciseLevel, type GenExercise, type L, type Rng } from "../gym68/util.ts";

export { choiceEx, def, pick, ri, same, t, shuffleArr };
export type { ExerciseDef, ExerciseLevel, GenExercise, L, Rng };
export type Lv = 1 | 2 | 3;

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const uniq = <T,>(a: T[]) => [...new Set(a)];
/** n elementi distinti scelti a caso. */
export function sample<T>(rng: Rng, arr: readonly T[], n: number): T[] { return shuffleArr([...arr], rng).slice(0, n); }
/** Numero di opzioni per livello: 3 al livello 1, 4 dopo. */
export const optCount = (level: Lv) => (level === 1 ? 3 : 4);

interface McO {
  type: string; block: string; level: Lv; params: Record<string, number | string | number[]>;
  prompt: L; hint: L; solution: L[];
  /** testo inglese che il pulsante 🔊 legge ad alta voce */
  tts?: string;
  /** il testo letto svela la risposta: 🔊 solo dopo aver risposto */
  spoils?: boolean;
}

const withTts = (ex: GenExercise, o: McO): GenExercise => (o.tts ? { ...ex, ttsEn: o.tts, ...(o.spoils ? { ttsAfterAnswer: true } : {}) } : ex);

/** Scelta multipla con opzioni inglesi (uguali in tutte le lingue). */
export function mcEn(o: McO & { correct: string; wrong: string[] }, rng: Rng): GenExercise {
  const ex = choiceEx({ ...o, correct: o.correct, wrong: o.wrong.map((text) => ({ text })) }, rng, optCount(o.level));
  return withTts(ex, o);
}

/** Scelta multipla con opzioni localizzate (es. traduzioni in tedesco/italiano). */
export function mcL(o: McO & { correct: L; wrong: L[] }, rng: Rng): GenExercise {
  const seen = new Set([o.correct.de]);
  const wrong = o.wrong.filter((w) => !seen.has(w.de) && seen.add(w.de)).slice(0, optCount(o.level) - 1);
  const items = shuffleArr([{ l: o.correct, ok: true }, ...wrong.map((l) => ({ l, ok: false }))], rng);
  const ex: GenExercise = {
    type: o.type, block: o.block, level: o.level, params: o.params, prompt: o.prompt,
    optionsL: items.map((i) => i.l), answer: items.findIndex((i) => i.ok),
    traps: [], defaultTag: "generic", hint: o.hint, solution: o.solution,
  };
  return withTts(ex, o);
}

/** Consegna nelle tre lingue con il testo inglese incorporato. */
export const ask = (de: string, it: string, en: string, text: string): L => t(`${de}\n${text}`, `${it}\n${text}`, `${en}\n${text}`);
