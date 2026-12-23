// Matematica Gymnasium classi 6–8 (LehrplanPLUS Bayern, G9). La 5ª è in ../math5.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { GRADE6_DEFS } from "./grade6.ts";
import { GRADE7_DEFS } from "./grade7.ts";
import { GRADE8_DEFS } from "./grade8.ts";

export { GRADE6_DEFS, GRADE7_DEFS, GRADE8_DEFS };

/** Esercizi per classe Gymnasium 6–8; per le altre classi nessuno (usa il registro di quella classe). */
export function gym68DefsForGrade(grade: number): ExerciseDef<ExerciseLevel>[] | null {
  if (grade === 6) return GRADE6_DEFS;
  if (grade === 7) return GRADE7_DEFS;
  if (grade === 8) return GRADE8_DEFS;
  return null;
}
export const isGym68 = (grade: number) => grade >= 6 && grade <= 8;
export const findGym68Def = (grade: number, type: string) => gym68DefsForGrade(grade)?.find((d) => d.type === type);
