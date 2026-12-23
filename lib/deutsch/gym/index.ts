// Deutsch Gymnasium 5–8 (LehrplanPLUS Bayern G9): registro per classe, tipi de5_ … de8_.
// Entra nel registro generale in ../index.ts (deutschDefs): da lì lo usano pickExercise e submitAttempt.
import type { ExerciseDef, ExerciseLevel } from "../../math5/exercise-types.ts";
import { GRADE5_DEFS } from "./grade5.ts";
import { GRADE6_DEFS } from "./grade6.ts";
import { GRADE7_DEFS } from "./grade7.ts";
import { GRADE8_DEFS } from "./grade8.ts";

export { GRADE5_DEFS, GRADE6_DEFS, GRADE7_DEFS, GRADE8_DEFS };

const BY_GRADE: Record<number, ExerciseDef<ExerciseLevel>[]> = { 5: GRADE5_DEFS, 6: GRADE6_DEFS, 7: GRADE7_DEFS, 8: GRADE8_DEFS };

/** Esercizi di Deutsch del Gymnasium per la classe (5–8); per le altre classi un elenco vuoto. */
export const gymDeutschDefs = (grade: number): ExerciseDef<ExerciseLevel>[] => BY_GRADE[grade] ?? [];
