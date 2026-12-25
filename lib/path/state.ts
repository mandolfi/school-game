import type { Db } from "../db.ts";
import { dayKey, defaultStepsFor } from "../economy.ts";
import { FamilyError, familyIdOf } from "../family.ts";
import { familyClock, getRule } from "../rules.ts";
import type { Subject } from "../topics.ts";
import { allSteps, EMPTY_PARAMS, hasPath, PATHS, stepStatuses, type PathParams, type StepStatus } from "./index.ts";

/** Si supera una tappa con almeno PASS_CORRECT giuste tra le ultime PASS_WINDOW. */
export const PASS_WINDOW = 10;
export const PASS_CORRECT = 8;

/** Ripasso: intervalli in giorni, lunghezza e soglia. */
export const REVIEW_GAPS = [3, 10, 30];
export const REVIEW_WINDOW = 5;
export const REVIEW_CORRECT = 4;
const DAY_MS = 86_400_000;
const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * DAY_MS).toISOString().slice(0, 10);

export interface Scope { childId: string; familyId: string }

export async function getPathParams(db: Db, scope: Scope): Promise<PathParams> {
  const row = (await db.query<{ params: PathParams }>(
    "SELECT params FROM mt_child_path WHERE child_id = $1 AND family_id = $2", [scope.childId, scope.familyId]))[0];
  return row ? { ...EMPTY_PARAMS, ...row.params } : EMPTY_PARAMS;
}

interface Progress { step_id: string; day: string | null; passed_at: string | Date; review_stage: number; review_due: string | null }

async function progress(db: Db, childId: string): Promise<Map<string, Progress>> {
  const rows = await db.query<Progress>(
    "SELECT step_id, day, passed_at, review_stage, review_due FROM mt_path_progress WHERE child_id = $1", [childId]);
  return new Map(rows.map((r) => [r.step_id, r]));
}

/** È ora di ripassarla? Le righe senza data di ripasso contano i giorni da quando è stata superata. */
function isDue(p: Progress, today: string): boolean {
  if (p.review_stage >= REVIEW_GAPS.length) return false;
  const due = p.review_due ?? addDays(dayKey(new Date(p.passed_at), "UTC", 0), REVIEW_GAPS[0]);
  return due <= today;
}

/** Tappe di tutte le materie con il loro stato, per il bambino. */
export async function childPath(db: Db, scope: Scope, grade: number, now = new Date()) {
  const params = await getPathParams(db, scope);
  const done = await progress(db, scope.childId);
  const passed = new Set(done.keys());
  const today = await familyClock(db, scope.familyId, now);
  const limit = (await getRule(db, scope.familyId, scope.childId)).newStepsPerDay ?? defaultStepsFor(grade);
  const newLeft = limit > 0 ? Math.max(0, limit - [...done.values()].filter((p) => p.day === today).length) : null;
  const subjects = Object.entries(PATHS[grade] ?? {}).map(([subject, chapters]) => {
    const steps = chapters!.flatMap((c) => c.steps);
    const { status, current } = stepStatuses(steps, passed, params);
    return {
      subject: subject as Subject, current, classAt: params.classAt[subject as Subject] ?? null,
      chapters: chapters!.map((c) => ({ title: c.title, steps: c.steps.map((s) => {
        const st = status.get(s.id) as StepStatus;
        return { ...s, status: st, due: st === "passed" && isDue(done.get(s.id)!, today) };
      }) })),
    };
  });
  const openTypes = [...new Set(subjects.flatMap((s) => s.chapters.flatMap((c) =>
    c.steps.filter((x) => x.status === "open" || x.status === "passed").flatMap((x) => x.types))))];
  return { subjects, openTypes, newLeft };
}

/** Si può guadagnare XP con questo tipo? (e, se dentro una tappa, è un ripasso?) */
export async function pathAccess(db: Db, scope: Scope, grade: number, type: string, stepId?: string, now = new Date()) {
  if (!hasPath(grade)) return { open: true, review: false, stepId: null };
  const path = await childPath(db, scope, grade, now);
  if (stepId) {
    const s = path.subjects.flatMap((x) => x.chapters.flatMap((c) => c.steps)).find((x) => x.id === stepId);
    // Finite le tappe nuove di oggi, quelle non ancora superate aspettano domani.
    const ok = !!s && s.types.includes(type) && (s.status === "passed" || (s.status === "open" && path.newLeft !== 0));
    return { open: ok, review: ok && s!.status === "passed", stepId: ok ? stepId : null };
  }
  const focus = await db.query("SELECT 1 FROM mt_focus WHERE child_id = $1 AND exercise_type = $2", [scope.childId, type]);
  return { open: path.openTypes.includes(type) || focus.length > 0, review: false, stepId: null };
}

/** Dopo una risposta in una tappa: quante giuste nella finestra, e se la tappa (o il ripasso) è superata. */
export async function recordStepResult(db: Db, scope: Scope, stepId: string, today: string) {
  const row = (await progress(db, scope.childId)).get(stepId);
  if (row && isDue(row, today)) return recordReview(db, scope, row, today);
  const last = await db.query<{ correct: boolean }>(
    "SELECT correct FROM mt_attempts WHERE child_id = $1 AND step_id = $2 ORDER BY created_at DESC LIMIT $3",
    [scope.childId, stepId, PASS_WINDOW]);
  const correct = last.filter((r) => r.correct).length;
  let justPassed = false;
  if (!row && correct >= PASS_CORRECT) {
    const ins = await db.query(
      `INSERT INTO mt_path_progress (child_id, step_id, day, review_due) VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING RETURNING step_id`,
      [scope.childId, stepId, today, addDays(today, REVIEW_GAPS[0])]);
    justPassed = ins.length > 0;
  }
  return { id: stepId, correct, total: last.length, need: PASS_CORRECT, justPassed, review: null };
}

/** Il ripasso si giudica sulle prime 5 risposte di oggi: bene → prossimo intervallo, male → domani. */
async function recordReview(db: Db, scope: Scope, row: Progress, today: string) {
  const first = await db.query<{ correct: boolean }>(
    "SELECT correct FROM mt_attempts WHERE child_id = $1 AND step_id = $2 AND day = $3 ORDER BY created_at LIMIT $4",
    [scope.childId, row.step_id, today, REVIEW_WINDOW]);
  const correct = first.filter((r) => r.correct).length;
  let review: "going" | "ok" | "retry" = "going";
  if (first.length >= REVIEW_WINDOW) {
    review = correct >= REVIEW_CORRECT ? "ok" : "retry";
    const stage = row.review_stage + (review === "ok" ? 1 : 0);
    const gap = review === "ok" ? REVIEW_GAPS[stage] ?? 0 : 1;
    await db.query("UPDATE mt_path_progress SET review_stage = $3, review_due = $4 WHERE child_id = $1 AND step_id = $2",
      [scope.childId, row.step_id, stage, addDays(today, gap)]);
  }
  return { id: row.step_id, correct, total: first.length, need: REVIEW_CORRECT, justPassed: false, review };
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
