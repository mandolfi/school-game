// Deutsch Klasse 3 (LehrplanPLUS 3/4): Wortarten, Zeitformen, Wortbildung, Satzarten, Texte.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import * as K from "./kinds.ts";
import { TEXTS3 } from "./texts.ts";

export const DE3_DEFS: ExerciseDef<ExerciseLevel>[] = [
  K.schreibweise(3), K.wortart(3), K.artikel(3), K.mehrzahl(3), K.grossKlein(3), K.gegenteil(3), K.oberbegriff(3),
  K.wortfamilie(3), K.zusammen(3), K.zusammenArtikel(3), K.verbZeit(3), K.satzart(3), K.steigern(3), K.silbenTrennen(3), K.lesen(3, TEXTS3),
];
