// Registro degli esercizi della Grundschule: ogni classe (1–4) ha i suoi generatori.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { GRADE1_DEFS } from "../grade1/index.ts";
import { GRADE2_DEFS } from "../grade2/index.ts";
import { GRADE3_DEFS } from "../grade3/index.ts";
import { GRADE4_DEFS } from "../grade4/index.ts";

const BY_GRADE: Record<number, ExerciseDef<ExerciseLevel>[]> = { 1: GRADE1_DEFS, 2: GRADE2_DEFS, 3: GRADE3_DEFS, 4: GRADE4_DEFS };

/** Generatori della classe (1–4). */
export const primaryDefs = (grade: number): ExerciseDef<ExerciseLevel>[] => BY_GRADE[grade] ?? [];
export const findPrimaryDef = (grade: number, type: string) => primaryDefs(grade).find((d) => d.type === type);
