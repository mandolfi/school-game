import { t } from "../math5/types.ts";
import type { L } from "../math5/i18n.ts";
import type { Subject } from "../topics.ts";
import type { Chapter, Step } from "./types.ts";

/** «tedesco|italiano» → testo localizzato. */
export const T = (s: string): L => { const [de, it] = s.split("|"); return t(de, it ?? de, de); };

export type Draft = Omit<Step, "subject">;
/** Tappa con lezione breve: titolo, tipi, missione, regole (tutto «de|it»). */
export const step = (id: string, title: string, types: string, mission: string, ...remember: string[]): Draft =>
  ({ id, title: T(title), types: types.split(" "), mission: T(mission), remember: remember.map(T) });

/** Capitoli di una materia; ogni capitolo finisce con la sfida (trofeo) su tutti i suoi argomenti. */
export function chapters(subject: Subject, prefix: string, list: [title: string, steps: Draft[]][]): Chapter[] {
  return list.map(([title, steps], i) => ({
    title: T(title),
    steps: [
      ...steps.map((s) => ({ ...s, subject, id: `${prefix}.${s.id}` })),
      {
        id: `${prefix}.trophy${i + 1}`, subject, trophy: true, types: [...new Set(steps.flatMap((s) => s.types))],
        title: T("Kapitel-Prüfung 🏆|Sfida di fine capitolo 🏆"),
      },
    ],
  }));
}
