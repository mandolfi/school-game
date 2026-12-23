// Deutsch Klasse 2 (LehrplanPLUS 1/2): Richtig schreiben, Wortarten, Satz, kurze Texte.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import * as K from "./kinds.ts";
import { TEXTS2 } from "./texts.ts";

export const DE2_DEFS: ExerciseDef<ExerciseLevel>[] = [
  K.schreibweise(2), K.ieEi(2), K.artikel(2), K.wortart(2), K.mehrzahl(2), K.satzzeichen(2),
  K.grossKlein(2), K.silbenTrennen(2), K.gegenteil(2), K.oberbegriff(2), K.lesen(2, TEXTS2),
];
