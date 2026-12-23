import { generateAtLevel, type ExerciseLevel, type GenExercise } from "./math5/exercise-types.ts";
import { ALL_DEFS } from "./math5/gen/index.ts";
import { seededRng } from "./math5/math.ts";
import { isPrimaryGrade } from "./grade1/index.ts";
import { gym68DefsForGrade } from "./gym68/index.ts";
import { primaryDefs } from "./primary/index.ts";
import { hsuDefs } from "./hsu/index.ts";
import { isUpperGrade, upperDefsForGrade } from "./gym9/index.ts";
import { englishDefs, isEnglishGrade } from "./english/index.ts";

export type Subject = "math" | "hsu" | "english";

export interface Picked { ex: GenExercise; seed: number; level: ExerciseLevel }

/**
 * Picks a random exercise the UI can show and the server can grade: no visuals
 * (not ported yet), no interactive types, no Boss. `random` is injectable for tests.
 */
export function pickExercise(level: ExerciseLevel, random: () => number = Math.random, grade = 5, subject: Subject = "math", canListen = true): Picked {
  const lvl = Math.min(Math.max(level, 1), 3) as ExerciseLevel;
  if (subject === "english" && isEnglishGrade(grade)) {
    // senza sintesi vocale gli esercizi di ascolto non si possono fare: si saltano
    const defs = englishDefs(grade).filter((d) => canListen || !d.type.includes("_listen_"));
    const def = defs[Math.floor(random() * defs.length)];
    const seed = Math.floor(random() * 2 ** 31);
    const ex = generateAtLevel(def, lvl, seededRng(seed));
    return { ex, seed, level: ex.level };
  }
  const defs = subject === "hsu" && isPrimaryGrade(grade) ? hsuDefs(grade)
    : isPrimaryGrade(grade) ? primaryDefs(grade)
    : isUpperGrade(grade) ? upperDefsForGrade(grade)
    : gym68DefsForGrade(grade) ?? ALL_DEFS.filter((d) => !d.boss);
  for (let i = 0; i < 200; i++) {
    const def = defs[Math.floor(random() * defs.length)];
    const seed = Math.floor(random() * 2 ** 31);
    const ex = generateAtLevel(def, lvl, seededRng(seed));
    if (!ex.visual && !ex.interaction && !ex.boss) return { ex, seed, level: ex.level };
  }
  throw new Error("no eligible exercise");
}
