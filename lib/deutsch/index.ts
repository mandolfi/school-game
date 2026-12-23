// Registro degli esercizi di Deutsch della Grundschule (classi 1–4). Ogni classe ha i suoi esercizi;
// il server accetta solo quelli della classe del bambino (vedi lib/study.ts).
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { DE1_DEFS } from "./grade1.ts";
import { DE2_DEFS } from "./grade2.ts";
import { DE3_DEFS } from "./grade3.ts";
import { DE4_DEFS } from "./grade4.ts";

const BY_GRADE: Record<number, ExerciseDef<ExerciseLevel>[]> = { 1: DE1_DEFS, 2: DE2_DEFS, 3: DE3_DEFS, 4: DE4_DEFS };

/** Esercizi di Deutsch della classe (1–4); per le altre classi non c'è ancora contenuto. */
export const deutschDefs = (grade: number): ExerciseDef<ExerciseLevel>[] => BY_GRADE[grade] ?? [];
export const findDeutschDef = (grade: number, type: string) => deutschDefs(grade).find((d) => d.type === type);
