// Deutsch Klasse 4 (LehrplanPLUS 3/4): Wortarten, Verbformen, Satzglieder, längere Texte.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import * as K from "./kinds.ts";
import { TEXTS4 } from "./texts.ts";

export const DE4_DEFS: ExerciseDef<ExerciseLevel>[] = [
  K.schreibweise(4), K.wortart(4), K.artikel(4), K.mehrzahl(4), K.verbZeit(4), K.starkeVerben(4), K.steigern(4), K.satzart(4),
  K.subjekt(4), K.wortfamilie(4), K.zusammen(4), K.zusammenArtikel(4), K.oberbegriff(4), K.gegenteil(4), K.lesen(4, TEXTS4),
];
