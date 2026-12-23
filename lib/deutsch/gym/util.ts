// Motore comune degli esercizi di Deutsch (Gymnasium 5–8, LehrplanPLUS Bayern).
// Tutto è deterministico dal seed: stesso (tipo, livello, seed) = stesso esercizio,
// così il server può rigenerarlo e valutarlo. Le risposte sono SEMPRE a scelta multipla
// (indice dell'opzione) e vengono da liste/testi curati o da regole formali: niente domande aperte.
// Le consegne sono in DE/IT/EN, il materiale linguistico (frasi, parole, testi) resta tedesco.
import type { ExerciseDef, ExerciseLevel, GenExercise } from "../../math5/exercise-types.ts";
import type { L } from "../../math5/i18n.ts";
import { shuffleArr, type Rng } from "../../math5/math.ts";

export type { ExerciseDef, ExerciseLevel, GenExercise, L, Rng };
export type Lv = 1 | 2 | 3;

export const tr = (de: string, it: string, en: string): L => ({ de, it, en });
export const ri = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
export const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** Ultimo a/o/u/au della parola con la dieresi (Hand → Händ). */
export function umlautLast(s: string): string {
  const m = [...s.matchAll(/[aouAOU]/g)].pop();
  if (!m || m.index === undefined) return s;
  const i = m.index;
  const next = s[i + 1] ?? "";
  const prev = s[i - 1] ?? "";
  if (m[0] === "u" && prev === "a") return s.slice(0, i - 1) + "äu" + s.slice(i + 1); // au → äu
  if (/[aeiouäöü]/i.test(next) || /[aeiouäöü]/i.test(prev)) return s; // Doppel-/Mehrfachvokal: keine Umlautung
  return s.slice(0, i) + ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" } as Record<string, string>)[m[0]] + s.slice(i + 1);
}

export interface ChoiceSpec {
  type: string; block: string; level: Lv;
  prompt: L; correct: string; wrong: string[]; hint: L;
  params?: Record<string, number | string | number[]>;
  solution?: L[];
}

/** Scelta multipla: la risposta giusta più fino a 3 distrattori distinti. */
export function choice(o: ChoiceSpec, rng: Rng, count = 4): GenExercise {
  const wrong = [...new Set(o.wrong)].filter((w) => w !== o.correct && w.trim() !== "");
  if (wrong.length < 1) throw new Error(`${o.type}: nessun distrattore per «${o.correct}»`);
  const picked = shuffleArr(wrong, rng).slice(0, count - 1);
  const options = shuffleArr([o.correct, ...picked], rng);
  return {
    type: o.type, block: o.block, level: o.level, params: o.params ?? {}, prompt: o.prompt,
    options, answer: options.indexOf(o.correct), traps: [], defaultTag: "generic", hint: o.hint,
    solution: o.solution ?? [tr(`Richtig ist: «${o.correct}».`, `La risposta giusta è: «${o.correct}».`, `The correct answer is: «${o.correct}».`)],
  };
}

export function def(type: string, block: string, name: L, generate: (level: Lv, rng: Rng) => GenExercise): ExerciseDef<ExerciseLevel> {
  return { type, block, name, generate: generate as ExerciseDef<ExerciseLevel>["generate"] };
}

/** Consegna + materiale tedesco (frase, testo). */
export const withStem = (ins: L, stem?: string): L =>
  stem ? { de: `${ins.de}\n\n${stem}`, it: `${ins.it}\n\n${stem}`, en: `${ins.en}\n\n${stem}` } : ins;

// ---------------------------------------------------------------- banche a scelta multipla

export interface Item { lvl: Lv; stem?: string; correct: string; wrong: string[] }

/**
 * Righe compatte «livello|[testo=>]giusta|sbagliata|sbagliata|…».
 * Esempio: "2|Mehrzahl von «Hand»=>Hände|Hende|Hänfe".
 */
export function items(lines: string[]): Item[] {
  return lines.map((line) => {
    const [l, ...rest] = line.split("|");
    const lvl = Number(l) as Lv;
    if (![1, 2, 3].includes(lvl) || rest.length < 2) throw new Error(`riga non valida: ${line}`);
    const [first, ...wrong] = rest;
    const k = first.indexOf("=>");
    return k >= 0
      ? { lvl, stem: first.slice(0, k), correct: first.slice(k + 2), wrong }
      : { lvl, correct: first, wrong };
  });
}

const poolFor = <T extends { lvl: Lv }>(all: T[], level: Lv): T[] => {
  const p = all.filter((i) => i.lvl === level);
  return p.length ? p : all;
};

/** Esercizio da una banca di item curati; il livello sceglie gli item (lvl). */
export function bankDef(type: string, block: string, name: L, ins: L, hint: L, all: Item[], filter?: (i: Item) => boolean): ExerciseDef<ExerciseLevel> {
  const src = filter ? all.filter(filter) : all;
  return def(type, block, name, (level, rng) => {
    const pool = poolFor(src, level);
    const idx = Math.floor(rng() * pool.length);
    const it = pool[idx];
    return choice({ type, block, level, prompt: withStem(ins, it.stem), correct: it.correct, wrong: it.wrong, hint, params: { item: src.indexOf(it) } }, rng);
  });
}

/** Controllo di coerenza dei dati curati (usato dai test). */
export function checkItems(all: Item[]): string | null {
  for (const i of all) {
    if (i.wrong.includes(i.correct)) return `giusta tra le sbagliate: ${i.correct}`;
    if (new Set(i.wrong).size !== i.wrong.length) return `sbagliate duplicate: ${i.correct}`;
    if (i.wrong.some((w) => !w.trim()) || !i.correct.trim()) return `testo vuoto: ${i.correct}`;
  }
  return null;
}

// ---------------------------------------------------------------- testi con domande

export interface TextQ { lvl: Lv; q: string; correct: string; wrong: string[] }
export interface TextItem { title: string; text: string; qs: TextQ[] }

/** Comprensione di un breve testo: una domanda con quattro risposte, tutte verificabili nel testo. */
export function textDef(type: string, block: string, name: L, texts: TextItem[]): ExerciseDef<ExerciseLevel> {
  const ins = tr("Lies den Text und beantworte die Frage.", "Leggi il testo e rispondi alla domanda.", "Read the text and answer the question.");
  const hint = tr("Lies noch einmal genau: Die Antwort steht im Text.", "Rileggi con attenzione: la risposta è nel testo.", "Read again carefully: the answer is in the text.");
  return def(type, block, name, (level, rng) => {
    const flat = texts.flatMap((tx, ti) => tx.qs.map((q, qi) => ({ tx, q, ti, qi })));
    const pool = poolFor(flat.map((f) => ({ ...f, lvl: f.q.lvl })), level);
    const f = pool[Math.floor(rng() * pool.length)];
    const stem = `«${f.tx.title}»\n${f.tx.text}\n\n❓ ${f.q.q}`;
    return choice({ type, block, level, prompt: withStem(ins, stem), correct: f.q.correct, wrong: f.q.wrong, hint, params: { text: f.ti, q: f.qi } }, rng);
  });
}

// ---------------------------------------------------------------- classificazioni (etichette)

export interface LabelItem { lvl: Lv; stem: string; label: string }

/** Righe «livello|testo|etichetta». */
export function labels(lines: string[]): LabelItem[] {
  return lines.map((line) => {
    const [l, stem, label] = line.split("|");
    const lvl = Number(l) as Lv;
    if (![1, 2, 3].includes(lvl) || !stem || !label) throw new Error(`riga non valida: ${line}`);
    return { lvl, stem, label };
  });
}

/**
 * Classificazione: la frase (testo tedesco) va assegnata a una categoria. Le opzioni sono la categoria
 * giusta più altre categorie del `pool` di quel livello (le categorie di un pool si escludono a vicenda).
 */
export function labelDef(
  type: string, block: string, name: L, ins: L, hint: L, all: LabelItem[],
  pool: Record<Lv, string[]> | string[],
): ExerciseDef<ExerciseLevel> {
  return def(type, block, name, (level, rng) => {
    const src = poolFor(all, level);
    const it = src[Math.floor(rng() * src.length)];
    const opts = Array.isArray(pool) ? pool : pool[level];
    return choice({
      type, block, level, prompt: withStem(ins, it.stem), correct: it.label,
      wrong: opts.filter((o) => o !== it.label), hint, params: { item: all.indexOf(it) },
    }, rng);
  });
}

export function checkLabels(all: LabelItem[], pool: Record<Lv, string[]> | string[]): string | null {
  for (const i of all) {
    const p = Array.isArray(pool) ? pool : pool[i.lvl];
    if (!p.includes(i.label)) return `etichetta fuori pool (lvl ${i.lvl}): ${i.label} – ${i.stem}`;
  }
  return null;
}

/** Riusa una banca per una classe più alta: il livello L prende gli item che nell'originale hanno livello m[L]. */
export function remap<T extends { lvl: Lv }>(all: T[], m: Record<Lv, Lv>): T[] {
  return ([1, 2, 3] as Lv[]).flatMap((l) => all.filter((i) => i.lvl === m[l]).map((i) => ({ ...i, lvl: l })));
}
