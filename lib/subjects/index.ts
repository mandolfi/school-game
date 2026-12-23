// Sachfächer des Gymnasiums neben Mathematik: Natur und Technik (5–6), Biologie (7–8), Geographie (5–8).
// Das Fach steckt im Typ-Präfix (nt5_, bio7_, geo5_ …): der Server rekonstruiert aus (Typ, Level, Seed)
// die Aufgabe und akzeptiert nur Typen der eigenen Klasse des Kindes (siehe lib/study.ts).
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { BIO7_DEFS, BIO8_DEFS } from "./bio.ts";
import { GEO5_DEFS, GEO6_DEFS, GEO7_DEFS, GEO8_DEFS } from "./geo.ts";
import { NT5_DEFS } from "./nt5.ts";
import { NT6_DEFS } from "./nt6.ts";
import { englishDefs } from "../english/index.ts";
import { deutschDefs } from "../deutsch/index.ts";

export type SubjectId = "math" | "deutsch" | "english" | "nt" | "bio" | "geo";
export type Defs = ExerciseDef<ExerciseLevel>[];

const BY_SUBJECT: Record<Exclude<SubjectId, "math" | "english">, Record<number, Defs>> = {
  nt: { 5: NT5_DEFS, 6: NT6_DEFS },
  bio: { 7: BIO7_DEFS, 8: BIO8_DEFS },
  geo: { 5: GEO5_DEFS, 6: GEO6_DEFS, 7: GEO7_DEFS, 8: GEO8_DEFS },
  // Deutsch: Grundschule 1–4 e Gymnasium 5–8 (lib/deutsch, prefisso de1_ … de8_)
  deutsch: { 1: deutschDefs(1), 2: deutschDefs(2), 3: deutschDefs(3), 4: deutschDefs(4), 5: deutschDefs(5), 6: deutschDefs(6), 7: deutschDefs(7), 8: deutschDefs(8) },
};

/** Anzeigename-Schlüssel der Fächer (Texte in lib/i18n/messages.ts). */
export const SUBJECT_ORDER: SubjectId[] = ["math", "deutsch", "english", "nt", "bio", "geo"];

/** Aufgabentypen eines Sachfachs für eine Klasse; leer, wenn es das Fach in der Klasse nicht gibt. */
export function subjectDefs(subject: Exclude<SubjectId, "math">, grade: number): Defs {
  if (subject === "english") return englishDefs(grade); // English 5–8 (lib/english, prefisso eng5_ …)
  return BY_SUBJECT[subject][grade] ?? [];
}

/** Fächer, die ein Kind der Klasse wählen kann (Mathematik immer). */
export function subjectsForGrade(grade: number): SubjectId[] {
  return SUBJECT_ORDER.filter((s) => s === "math" || subjectDefs(s, grade).length > 0);
}

/** Sachfach-Typ der Klasse suchen; undefined = kein Sachfach-Typ dieser Klasse (dann gilt Mathematik). */
export function findSubjectDef(grade: number, type: string): ExerciseDef<ExerciseLevel> | undefined {
  for (const s of ["deutsch", "english", "nt", "bio", "geo"] as const) {
    const d = subjectDefs(s, grade).find((x) => x.type === type);
    if (d) return d;
  }
  return undefined;
}

/** Fach eines Aufgabentyps anhand des Präfixes (für Anzeigen/Auswertungen). */
export function subjectOfType(type: string): SubjectId {
  if (/^eng\d/.test(type)) return "english";
  if (/^de\d/.test(type)) return "deutsch";
  if (/^nt\d/.test(type)) return "nt";
  if (/^bio\d/.test(type)) return "bio";
  if (/^geo\d/.test(type)) return "geo";
  return "math";
}
