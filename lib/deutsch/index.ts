// Registro degli esercizi di Deutsch (Grundschule 1–4, Gymnasium 5–8 in gym/). Ogni classe ha i suoi esercizi;
// il server accetta solo quelli della classe del bambino (vedi lib/study.ts).
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { DE1_DEFS } from "./grade1.ts";
import { DE2_DEFS } from "./grade2.ts";
import { DE3_DEFS } from "./grade3.ts";
import { DE4_DEFS } from "./grade4.ts";
import { gymDeutschDefs } from "./gym/index.ts";

const BY_GRADE: Record<number, ExerciseDef<ExerciseLevel>[]> = { 1: DE1_DEFS, 2: DE2_DEFS, 3: DE3_DEFS, 4: DE4_DEFS };

/** Esercizi di Deutsch della classe: Grundschule 1–4 qui, Gymnasium 5–8 in `gym/`; per le altre classi non c'è ancora contenuto. */
export const deutschDefs = (grade: number): ExerciseDef<ExerciseLevel>[] => BY_GRADE[grade] ?? gymDeutschDefs(grade);
export const findDeutschDef = (grade: number, type: string) => deutschDefs(grade).find((d) => d.type === type);
