// Baukasten für Sachfach-Aufgaben (NuT, Biologie, Geographie): Multiple Choice, Richtig/Falsch,
// Zuordnungen, Reihenfolgen und ein paar Rechenaufgaben. Alles ist deterministisch aus dem Seed:
// gleicher (Typ, Level, Seed) = gleiche Aufgabe, damit der Server sie neu erzeugen und prüfen kann.
// Inhalte sind deutsch (Fachwörter), Fragen und Hinweise zusätzlich auf Italienisch.
import type { ExerciseDef, ExerciseLevel, GenExercise } from "../math5/exercise-types.ts";
import type { L } from "../math5/i18n.ts";
import { shuffleArr, type Rng } from "../math5/math.ts";
import { t } from "../math5/types.ts";

/** Zweisprachiger Text: [Deutsch, Italienisch]. */
export type LL = readonly [de: string, it: string];
const lt = (x: LL): L => t(x[0], x[1], x[0]);

export const ri = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
export const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];

interface Ctx { type: string; block: string; level: ExerciseLevel }

const RICHTIG = t("Richtig", "Vero", "Richtig");
const FALSCH = t("Falsch", "Falso", "Falsch");
const rightIs = (a: string): LL => [`Richtig ist: ${a}.`, `La risposta giusta è: ${a}.`];

/** Anzahl der Antwortmöglichkeiten: Level 1 = 3, sonst 4. */
const optionCount = (level: ExerciseLevel) => (level === 1 ? 3 : 4);
/** Wahrscheinlichkeit einer Richtig/Falsch-Frage (leichter, daher eher auf Level 1). */
const tfChance = (level: ExerciseLevel) => (level === 1 ? 0.35 : level === 2 ? 0.15 : 0.1);

function build(c: Ctx, params: GenExercise["params"], prompt: LL, hint: LL, solution: LL): Omit<GenExercise, "options" | "optionsL" | "answer"> {
  return {
    type: c.type, block: c.block, level: c.level, params, prompt: lt(prompt), traps: [], defaultTag: "generic",
    hint: lt(hint), solution: [lt(solution)],
  };
}

/** Eine Faktenfrage: richtige Antwort `a`, sichere Falschantworten `wrongs`, optional als Richtig/Falsch. */
export function factEx(c: Ctx, params: GenExercise["params"], rng: Rng, q: LL, a: string, wrongs: readonly string[], allowTf = true): GenExercise {
  const bad = [...new Set(wrongs)].filter((w) => w !== a);
  if (bad.length === 0) throw new Error(`${c.type}: keine Falschantworten`);
  const hint = rightIs(a);
  if (allowTf && rng() < tfChance(c.level)) {
    const useRight = rng() < 0.5;
    const cand = useRight ? a : pick(rng, bad);
    return {
      ...build(c, params, [`${q[0]} Antwort: „${cand}“ – richtig oder falsch?`, `${q[1]} Risposta: «${cand}» – vero o falso?`], hint, hint),
      optionsL: [RICHTIG, FALSCH], answer: useRight ? 0 : 1,
    };
  }
  const opts = shuffleArr([a, ...shuffleArr(bad, rng).slice(0, optionCount(c.level) - 1)], rng);
  return { ...build(c, params, q, hint, hint), options: opts, answer: opts.indexOf(a) };
}

/** Faktenfrage: [Frage DE, Frage IT, richtige Antwort, Falschantworten, Mindest-Level (1–3)]. */
export type McItem = readonly [qde: string, qit: string, a: string, wrong: readonly string[], lv?: 1 | 2 | 3];

function eligible<T extends { lv?: number }>(items: readonly T[], level: ExerciseLevel): number[] {
  const idx = items.map((_, i) => i).filter((i) => (items[i].lv ?? 1) <= level);
  return idx.length ? idx : items.map((_, i) => i);
}

export function def(type: string, block: string, name: LL, generate: (level: 1 | 2 | 3, rng: Rng) => GenExercise): ExerciseDef<ExerciseLevel> {
  return { type, block, name: lt(name), generate: generate as ExerciseDef<ExerciseLevel>["generate"] };
}

/** Multiple-Choice-Thema aus einer Liste von Faktenfragen. */
export function mc(type: string, block: string, name: LL, items: readonly McItem[]): ExerciseDef<ExerciseLevel> {
  const list = items.map(([qde, qit, a, wrong, lv]) => ({ q: [qde, qit] as LL, a, wrong, lv }));
  return def(type, block, name, (level, rng) => {
    const pool = eligible(list, level);
    const i = pool[Math.floor(rng() * pool.length)];
    const it = list[i];
    return factEx({ type, block, level }, { i }, rng, it.q, it.a, it.wrong);
  });
}

/** Zuordnung: [links, rechts, links auf Italienisch (optional), Mindest-Level (optional)]. */
export type Pair = readonly [a: string, b: string, aIt?: string, lv?: 1 | 2 | 3];

export interface PairOpts {
  /** Frage zu einem linken Element (mit italienischer Übersetzung des Elements, falls vorhanden). */
  q: (a: string, aIt: string) => LL;
  /** Umgekehrte Frage (rechts → links); nur wenn jede rechte Seite genau einmal vorkommt. */
  rq?: (b: string) => LL;
}

export function pairs(type: string, block: string, name: LL, list: readonly Pair[], o: PairOpts): ExerciseDef<ExerciseLevel> {
  const items = list.map(([a, b, aIt, lv]) => ({ a, b, aIt: aIt ?? a, lv }));
  const rights = [...new Set(items.map((x) => x.b))];
  const lefts = [...new Set(items.map((x) => x.a))];
  if (o.rq && rights.length !== items.length) throw new Error(`${type}: rq verlangt eindeutige rechte Seiten`);
  return def(type, block, name, (level, rng) => {
    const pool = eligible(items, level);
    const i = pool[Math.floor(rng() * pool.length)];
    const it = items[i];
    const reverse = !!o.rq && level >= 2 && rng() < 0.4;
    if (reverse) return factEx({ type, block, level }, { i, rev: 1 }, rng, o.rq!(it.b), it.a, lefts.filter((x) => x !== it.a));
    return factEx({ type, block, level }, { i, rev: 0 }, rng, o.q(it.a, it.aIt), it.b, rights.filter((x) => x !== it.b));
  });
}

/** Reihenfolge: `items` in der richtigen Reihenfolge, `title` beschreibt, wonach geordnet wird. */
export function seq(type: string, block: string, name: LL, title: LL, items: readonly string[]): ExerciseDef<ExerciseLevel> {
  if (items.length < 4) throw new Error(`${type}: zu kurz`);
  const c = (level: ExerciseLevel) => ({ type, block, level });
  return def(type, block, name, (level, rng) => {
    if (level === 1) {
      const i = ri(rng, 0, items.length - 2);
      const a = items[i + 1];
      const wrong = items.filter((x, j) => j !== i && j !== i + 1);
      return factEx(c(level), { i, mode: 1 }, rng, [`${title[0]}: Was kommt direkt nach „${items[i]}“?`, `${title[1]}: Cosa viene subito dopo «${items[i]}»?`], a, wrong);
    }
    if (level === 2) {
      const first = rng() < 0.5;
      const a = first ? items[0] : items[items.length - 1];
      const wrong = items.filter((x) => x !== a);
      return factEx(c(level), { first: first ? 1 : 0, mode: 2 }, rng, [
        `${title[0]}: Was steht ${first ? "an erster" : "an letzter"} Stelle?`,
        `${title[1]}: Cosa c'è ${first ? "al primo" : "all'ultimo"} posto?`], a, wrong);
    }
    const len = Math.min(4, items.length);
    const start = ri(rng, 0, items.length - len);
    const part = items.slice(start, start + len);
    const text = (xs: readonly string[]) => xs.join(" → ");
    const correct = text(part);
    const wrongs = new Set<string>();
    for (let k = 0; k < 40 && wrongs.size < 5; k++) {
      const s = text(shuffleArr([...part], rng));
      if (s !== correct) wrongs.add(s);
    }
    return factEx(c(level), { start, mode: 3 }, rng, [`Welche Reihenfolge ist richtig? ${title[0]}`, `Quale ordine è giusto? ${title[1]}`], correct, [...wrongs], false);
  });
}

/** Rechenaufgabe mit Zahleneingabe (Antwort ganzzahlig oder mit wenigen Dezimalstellen). */
export function numEx(c: Ctx, params: GenExercise["params"], o: { prompt: LL; answer: number; unit?: string; hint: LL; solution: LL[] }): GenExercise {
  const answer = Math.round(o.answer * 1e6) / 1e6;
  return {
    type: c.type, block: c.block, level: c.level, params, prompt: lt(o.prompt), answer, unit: o.unit,
    tolerance: Number.isInteger(answer) ? 0 : 1e-6, traps: [], defaultTag: "generic", hint: lt(o.hint), solution: o.solution.map(lt),
  };
}
