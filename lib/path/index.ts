// Percorso (CR-13): classi 1 e 5. Stato delle tappe calcolato da superate + scelte dei genitori.
import type { Subject } from "../topics.ts";
import { PATH1 } from "./grade1.ts";
import { PATH5 } from "./grade5.ts";
import type { Step, SubjectPath } from "./types.ts";

export const PATHS: Record<number, SubjectPath> = { 1: PATH1, 5: PATH5 };
export const hasPath = (grade: number) => grade in PATHS;
export const stepsOf = (grade: number, subject: Subject): Step[] => PATHS[grade]?.[subject]?.flatMap((c) => c.steps) ?? [];
export const allSteps = (grade: number): Step[] => Object.values(PATHS[grade] ?? {}).flatMap((chs) => chs!.flatMap((c) => c.steps));

/** Scelte del genitore: dove è arrivata la classe (per materia) e tappe escluse. */
export interface PathParams { classAt: Partial<Record<Subject, string>>; skipped: string[] }
export const EMPTY_PARAMS: PathParams = { classAt: {}, skipped: [] };

export type StepStatus = "passed" | "open" | "locked" | "skipped";

/**
 * Stato di ogni tappa di una materia. Sono aperte tutte quelle fino a «in classe siamo qui»,
 * poi una alla volta: la successiva si apre superando quella prima.
 */
export function stepStatuses(steps: Step[], passed: ReadonlySet<string>, params: PathParams): { status: Map<string, StepStatus>; current: string | null } {
  const status = new Map<string, StepStatus>();
  const at = steps.findIndex((s) => s.id === params.classAt[s.subject]);
  let unlocked = true;
  let current: string | null = null;
  steps.forEach((s, i) => {
    if (params.skipped.includes(s.id)) { status.set(s.id, "skipped"); return; }
    if (passed.has(s.id)) { status.set(s.id, "passed"); return; }
    const open = unlocked || i <= at;
    status.set(s.id, open ? "open" : "locked");
    if (open && i >= Math.max(at, 0)) current ??= s.id;
    if (i >= at) unlocked = false;
  });
  current ??= steps.find((s) => status.get(s.id) === "open")?.id ?? null;
  return { status, current };
}
