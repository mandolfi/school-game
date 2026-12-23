import { type ExerciseLevel, type GenExercise, generateAtLevel } from "./math5/exercise-types.ts";
import { seededRng } from "./math5/math.ts";
import { defsFor, type Subject } from "./topics.ts";

export interface Picked { ex: GenExercise; seed: number; level: ExerciseLevel }

/**
 * Picks a random exercise the UI can show and the server can grade: no visuals
 * (not ported yet), no interactive types, no Boss. `random` is injectable for tests.
 */
export function pickExercise(level: ExerciseLevel, random: () => number = Math.random, grade = 5, subject: Subject = "math", canListen = true, type?: string): Picked {
  const lvl = Math.min(Math.max(level, 1), 3) as ExerciseLevel;
  // senza sintesi vocale gli esercizi di ascolto (English) non si possono fare: si saltano
  const all = defsFor(grade, subject).filter((d) => canListen || !d.type.includes("_listen_"));
  // Con un argomento scelto si esercita solo quello (se non esiste nella classe: tutti).
  const only = type ? all.filter((d) => d.type === type) : [];
  const defs = only.length ? only : all;
  for (let i = 0; i < 200; i++) {
    const def = defs[Math.floor(random() * defs.length)];
    const seed = Math.floor(random() * 2 ** 31);
    const ex = generateAtLevel(def, lvl, seededRng(seed));
    if (!ex.visual && !ex.interaction && !ex.boss) return { ex, seed, level: ex.level };
  }
  throw new Error("no eligible exercise");
}
