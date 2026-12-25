// Argomenti (tipi di esercizio) disponibili per classe e materia: scelta dal bambino,
// «Rinforza» dei genitori e controllo lato server usano la stessa lista.
import { generateAtLevel, type ExerciseDef, type ExerciseLevel } from "./math5/exercise-types.ts";
import { ALL_DEFS } from "./math5/gen/index.ts";
import { seededRng } from "./math5/math.ts";
import type { L } from "./math5/i18n.ts";
import { isPrimaryGrade } from "./grade1/index.ts";
import { gym68DefsForGrade } from "./gym68/index.ts";
import { primaryDefs } from "./primary/index.ts";
import { hsuDefs } from "./hsu/index.ts";
import { isUpperGrade, upperDefsForGrade } from "./gym9/index.ts";
import { subjectDefs, subjectsForGrade, type SubjectId } from "./subjects/index.ts";
import { ACT1 } from "./activities/grade1.ts";
import { ACT5 } from "./activities/grade5.ts";

export type Subject = SubjectId | "hsu";
type Def = ExerciseDef<ExerciseLevel>;

/** Generatori della classe e materia (stessa scelta dell'allenamento libero). */
export function defsFor(grade: number, subject: Subject = "math"): Def[] {
  const acts: Partial<Record<Subject, Def[]>> = grade === 1 ? ACT1 : grade === 5 ? ACT5 : {};
  return [...baseDefs(grade, subject), ...(acts[subject] ?? [])];
}

function baseDefs(grade: number, subject: Subject): Def[] {
  const other = subject === "math" || subject === "hsu" ? [] : subjectDefs(subject, grade);
  if (other.length) return other;
  return subject === "hsu" && isPrimaryGrade(grade) ? hsuDefs(grade)
    : isPrimaryGrade(grade) ? primaryDefs(grade)
    : isUpperGrade(grade) ? upperDefsForGrade(grade)
    : gym68DefsForGrade(grade) ?? ALL_DEFS.filter((d) => !d.boss);
}

/** Un esercizio si può mostrare solo senza grafici e Boss. */
const usable = (def: Def): boolean => {
  for (const lv of [1, 2, 3] as ExerciseLevel[]) {
    for (let s = 1; s <= 4; s++) {
      const ex = generateAtLevel(def, lv, seededRng(s * 7919));
      if (!ex.visual && !ex.boss) return true;
    }
  }
  return false;
};

export interface Topic { type: string; name: L; subject: Subject }

const cache = new Map<string, Topic[]>();

/** Argomenti che il bambino può scegliere. */
export function topicsFor(grade: number, subject: Subject = "math"): Topic[] {
  const key = `${grade}:${subject}`;
  let list = cache.get(key);
  if (!list) {
    list = defsFor(grade, subject).filter(usable).map((d) => ({ type: d.type, name: d.name, subject }));
    cache.set(key, list);
  }
  return list;
}

/** L'argomento (di qualunque materia) della classe, oppure undefined. */
export function findTopic(grade: number, type: string): Topic | undefined {
  const subjects: Subject[] = [...subjectsForGrade(grade), ...(isPrimaryGrade(grade) ? ["hsu" as const] : [])];
  for (const s of subjects) {
    const t = topicsFor(grade, s).find((x) => x.type === type);
    if (t) return t;
  }
  return undefined;
}

/** Materie di una classe, HSU compresa per le elementari. */
export const allSubjects = (grade: number): Subject[] =>
  [...subjectsForGrade(grade), ...(isPrimaryGrade(grade) ? ["hsu" as const] : [])];

const defCache = new Map<number, Map<string, Def>>();

/** Il generatore di un tipo, solo se è della classe del bambino. */
export function findAnyDef(grade: number, type: string): Def | undefined {
  let map = defCache.get(grade);
  if (!map) {
    map = new Map(allSubjects(grade).flatMap((s) => defsFor(grade, s)).map((d) => [d.type, d]));
    defCache.set(grade, map);
  }
  return map.get(type);
}
