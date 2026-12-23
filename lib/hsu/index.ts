// Registro HSU (Heimat- und Sachunterricht), Grundschule classi 1–4.
// Ogni classe ha i suoi generatori (tipi «hsuN_…»); il server rifiuta quelli di altre classi.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { HSU1_DEFS } from "./grade1.ts";
import { HSU2_DEFS } from "./grade2.ts";
import { HSU3_DEFS } from "./grade3.ts";
import { HSU4_DEFS } from "./grade4.ts";

const BY_GRADE: Record<number, ExerciseDef<ExerciseLevel>[]> = { 1: HSU1_DEFS, 2: HSU2_DEFS, 3: HSU3_DEFS, 4: HSU4_DEFS };

/** Generatori HSU della classe (1–4). */
export const hsuDefs = (grade: number): ExerciseDef<ExerciseLevel>[] => BY_GRADE[grade] ?? [];
export const findHsuDef = (grade: number, type: string) => hsuDefs(grade).find((d) => d.type === type);
