// Matematica del Gymnasium per le classi 9–13 (G9, LehrplanPLUS Bayern).
// Stesso contratto dei generatori delle altre classi: il server rigenera l'esercizio da (tipo, livello, seed).
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { GRADE9_DEFS } from "./grade9.ts";
import { GRADE10_DEFS } from "./grade10.ts";
import { GRADE11_DEFS } from "./grade11.ts";
import { GRADE12_DEFS } from "./grade12.ts";
import { GRADE13_DEFS } from "./grade13.ts";

export { GRADE9_DEFS, GRADE10_DEFS, GRADE11_DEFS, GRADE12_DEFS, GRADE13_DEFS };

/** Dalla 9ª alla 13ª classe (Gymnasium). */
export const isUpperGrade = (grade: number) => grade >= 9 && grade <= 13;

export const UPPER_DEFS_BY_GRADE: Record<number, ExerciseDef<ExerciseLevel>[]> = {
  9: GRADE9_DEFS, 10: GRADE10_DEFS, 11: GRADE11_DEFS, 12: GRADE12_DEFS, 13: GRADE13_DEFS,
};

/** Tipi di esercizio di una classe (9–13). */
export const upperDefsForGrade = (grade: number): ExerciseDef<ExerciseLevel>[] => UPPER_DEFS_BY_GRADE[grade] ?? [];

/** Trova un tipo della classe data (il server valuta solo i tipi della classe del bambino). */
export const findUpperDef = (grade: number, type: string) => upperDefsForGrade(grade).find((d) => d.type === type);
