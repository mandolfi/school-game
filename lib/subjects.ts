// Materie che il bambino può scegliere. Ogni materia dice per quali classi ha esercizi.
// Per aggiungere una materia: una riga qui + gli esercizi nel suo registro (vedi lib/pick-exercise.ts).
import type { L } from "./math5/i18n.ts";
import { t } from "./math5/types.ts";
import { deutschDefs } from "./deutsch/index.ts";

export interface Subject { id: string; emoji: string; label: L; hasContent: (grade: number) => boolean }

export const SUBJECTS: Subject[] = [
  { id: "math", emoji: "🔢", label: t("Mathe", "Matematica", "Maths"), hasContent: () => true },
  { id: "deutsch", emoji: "📖", label: t("Deutsch", "Tedesco", "German"), hasContent: (g) => deutschDefs(g).length > 0 },
];

/** Materie disponibili per la classe del bambino. */
export const subjectsFor = (grade: number) => SUBJECTS.filter((s) => s.hasContent(grade));
/** Gli esercizi di Deutsch sono sempre letti con la voce tedesca. */
export const speechLang = (subject: string, lang: "de" | "it") => (subject === "deutsch" ? "de" : lang);
