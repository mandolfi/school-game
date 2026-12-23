// English (prima lingua straniera) Gymnasium classi 5–8, LehrplanPLUS Bayern G9.
// Registro per classe: ogni bambino vede solo i contenuti della propria classe (il server lo verifica).
// Tipi con prefisso eng5_ … eng8_; 3 livelli; consegne DE/IT/EN, contenuto in inglese; risposte a scelta multipla.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { grammarDefs } from "./grammar.ts";
import { listeningDefs } from "./listening.ts";
import { readingDefs } from "./reading.ts";
import { vocabDefs } from "./vocab.ts";

export const ENGLISH_GRADES = [5, 6, 7, 8] as const;
export const isEnglishGrade = (grade: number) => grade >= 5 && grade <= 8;
export const isEnglishType = (type: string) => /^eng\d_/.test(type);

const cache = new Map<number, ExerciseDef<ExerciseLevel>[]>();
/** Generatori English della classe (vuoto fuori da 5–8). */
export function englishDefs(grade: number): ExerciseDef<ExerciseLevel>[] {
  if (!isEnglishGrade(grade)) return [];
  let d = cache.get(grade);
  if (!d) { d = [...vocabDefs(grade), ...grammarDefs(grade), ...listeningDefs(grade), ...readingDefs(grade)]; cache.set(grade, d); }
  return d;
}
export const findEnglishDef = (grade: number, type: string) => englishDefs(grade).find((x) => x.type === type);
