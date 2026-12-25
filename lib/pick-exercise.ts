import { type ExerciseLevel, type GenExercise, generateAtLevel } from "./math5/exercise-types.ts";
import { seededRng } from "./math5/math.ts";
import { defsFor, type Subject } from "./topics.ts";

export interface Picked { ex: GenExercise; seed: number; level: ExerciseLevel }

export interface PickOpts {
  /** tipi ammessi (percorso: solo tappe aperte) */
  types?: readonly string[];
  /** esercizi appena visti (chiave exerciseKey): non si ripropongono */
  seen?: ReadonlySet<string>;
  /** tipo appena fatto: se possibile se ne sceglie un altro */
  lastType?: string;
}

/** Identità di un esercizio per non ripeterlo: stesso tipo, stessa domanda, stessi dati. */
export const exerciseKey = (ex: GenExercise) => `${ex.type}|${ex.prompt.de}|${JSON.stringify(ex.params)}|${JSON.stringify(ex.pic ?? null)}`;

/**
 * Picks a random exercise the UI can show and the server can grade: no visuals
 * (not ported yet), no Boss. `random` is injectable for tests.
 */
export function pickExercise(level: ExerciseLevel, random: () => number = Math.random, grade = 5, subject: Subject = "math", canListen = true, type?: string, opts: PickOpts = {}): Picked {
  const lvl = Math.min(Math.max(level, 1), 3) as ExerciseLevel;
  // senza sintesi vocale gli esercizi di ascolto (English) non si possono fare: si saltano
  let all = defsFor(grade, subject).filter((d) => canListen || !d.type.includes("_listen_"));
  if (opts.types) {
    const open = all.filter((d) => opts.types!.includes(d.type));
    if (open.length) all = open;
  }
  // Con un argomento scelto si esercita solo quello (se non esiste nella classe: tutti).
  const only = type ? all.filter((d) => d.type === type) : [];
  let defs = only.length ? only : all;
  const others = defs.filter((d) => d.type !== opts.lastType);
  if (others.length) defs = others;
  let fallback: Picked | undefined;
  for (let i = 0; i < 200; i++) {
    const def = defs[Math.floor(random() * defs.length)];
    const seed = Math.floor(random() * 2 ** 31);
    const ex = generateAtLevel(def, lvl, seededRng(seed));
    if (ex.visual || ex.boss) continue;
    const picked = { ex, seed, level: ex.level };
    if (!opts.seen?.has(exerciseKey(ex))) return picked;
    fallback ??= picked; // serbatoio esaurito: meglio ripetere che fermarsi
  }
  if (fallback) return fallback;
  throw new Error("no eligible exercise");
}
