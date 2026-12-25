import type { Db } from "../db.ts";
import { FamilyError, familyIdOf } from "../family.ts";
import type { Subject } from "../topics.ts";
import { allSteps, EMPTY_PARAMS, hasPath, PATHS, stepStatuses, type PathParams, type StepStatus } from "./index.ts";

/** Si supera una tappa con almeno PASS_CORRECT giuste tra le ultime PASS_WINDOW. */
export const PASS_WINDOW = 10;
export const PASS_CORRECT = 8;

export interface Scope { childId: string; familyId: string }

export async function getPathParams(db: Db, scope: Scope): Promise<PathParams> {
  const row = (await db.query<{ params: PathParams }>(
    "SELECT params FROM mt_child_path WHERE child_id = $1 AND family_id = $2", [scope.childId, scope.familyId]))[0];
  return row ? { ...EMPTY_PARAMS, ...row.params } : EMPTY_PARAMS;
}

async function passedSteps(db: Db, childId: string): Promise<Set<string>> {
  const rows = await db.query<{ step_id: string }>("SELECT step_id FROM mt_path_progress WHERE child_id = $1", [childId]);
  return new Set(rows.map((r) => r.step_id));
}

/** Tappe di tutte le materie con il loro stato, per il bambino. */
export async function childPath(db: Db, scope: Scope, grade: number) {
  const params = await getPathParams(db, scope);
  const passed = await passedSteps(db, scope.childId);
  const subjects = Object.entries(PATHS[grade] ?? {}).map(([subject, chapters]) => {
    const steps = chapters!.flatMap((c) => c.steps);
    const { status, current } = stepStatuses(steps, passed, params);
    return {
      subject: subject as Subject, current, classAt: params.classAt[subject as Subject] ?? null,
      chapters: chapters!.map((c) => ({ title: c.title, steps: c.steps.map((s) => ({ ...s, status: status.get(s.id) as StepStatus })) })),
    };
  });
  const openTypes = [...new Set(subjects.flatMap((s) => s.chapters.flatMap((c) =>
    c.steps.filter((x) => x.status === "open" || x.status === "passed").flatMap((x) => x.types))))];
  return { subjects, openTypes };
}

/** Si può guadagnare XP con questo tipo? (e, se dentro una tappa, è un ripasso?) */
export async function pathAccess(db: Db, scope: Scope, grade: number, type: string, stepId?: string) {
  if (!hasPath(grade)) return { open: true, review: false, stepId: null };
  const path = await childPath(db, scope, grade);
  if (stepId) {
    const s = path.subjects.flatMap((x) => x.chapters.flatMap((c) => c.steps)).find((x) => x.id === stepId);
    const ok = !!s && s.types.includes(type) && (s.status === "open" || s.status === "passed");
    return { open: ok, review: ok && s!.status === "passed", stepId: ok ? stepId : null };
  }
  const focus = await db.query("SELECT 1 FROM mt_focus WHERE child_id = $1 AND exercise_type = $2", [scope.childId, type]);
  return { open: path.openTypes.includes(type) || focus.length > 0, review: false, stepId: null };
}

/** Dopo una risposta in una tappa: quante giuste nella finestra, e se la tappa è superata. */
export async function recordStepResult(db: Db, scope: Scope, stepId: string) {
  const last = await db.query<{ correct: boolean }>(
    "SELECT correct FROM mt_attempts WHERE child_id = $1 AND step_id = $2 ORDER BY created_at DESC LIMIT $3",
    [scope.childId, stepId, PASS_WINDOW]);
  const correct = last.filter((r) => r.correct).length;
  let justPassed = false;
  if (correct >= PASS_CORRECT) {
    const ins = await db.query(
      "INSERT INTO mt_path_progress (child_id, step_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING step_id",
      [scope.childId, stepId]);
    justPassed = ins.length > 0;
  }
  return { id: stepId, correct, total: last.length, need: PASS_CORRECT, justPassed };
}

/** Il genitore segna dove è arrivata la classe o esclude/riammette una tappa. */
export async function updatePath(
  db: Db, userId: string, childId: string,
  patch: { subject?: string; classAt?: string | null; stepId?: string; skipped?: boolean },
): Promise<void> {
  const familyId = await familyIdOf(db, userId);
  if (!familyId) throw new FamilyError("not_a_member");
  const child = (await db.query<{ grade: number }>(
    "SELECT grade FROM mt_children WHERE id = $1 AND family_id = $2 AND archived_at IS NULL", [childId, familyId]))[0];
  if (!child) throw new FamilyError("not_found");
  const steps = allSteps(child.grade);
  const params = await getPathParams(db, { childId, familyId });
  const next: PathParams = { classAt: { ...params.classAt }, skipped: [...params.skipped] };
  if (patch.stepId !== undefined) {
    if (!steps.some((s) => s.id === patch.stepId)) throw new FamilyError("invalid_input");
    next.skipped = next.skipped.filter((id) => id !== patch.stepId);
    if (patch.skipped) next.skipped.push(patch.stepId);
  } else {
    const subject = patch.subject as Subject;
    if (!PATHS[child.grade]?.[subject]) throw new FamilyError("invalid_input");
    if (patch.classAt === null) delete next.classAt[subject];
    else if (steps.some((s) => s.id === patch.classAt && s.subject === subject)) next.classAt[subject] = patch.classAt!;
    else throw new FamilyError("invalid_input");
  }
  await db.query(
    `INSERT INTO mt_child_path (child_id, family_id, params) VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (child_id) DO UPDATE SET params = EXCLUDED.params, updated_at = now()`,
    [childId, familyId, JSON.stringify(next)]);
}
