// Strumenti comuni per gli esercizi di Deutsch della Grundschule (classi 1–4).
// Le risposte vengono SEMPRE da liste curate (parole, frasi, testi scritti a mano) e mai da regole
// inventate: ogni esercizio ha una sola risposta giusta. Contenuto in tedesco, istruzioni DE/IT/EN.
// Il testo da leggere ad alta voce (`say`) è sempre in tedesco: l'app lo legge con la voce tedesca.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import type { L } from "../math5/i18n.ts";
import { shuffleArr, type Rng } from "../math5/math.ts";
import { t } from "../math5/types.ts";
import { def, pickOne, same, type Lv, type Spec } from "../primary/util.ts";

export { pickOne, same, shuffleArr };
export type { Lv, Spec, Rng, L };
export const T = t;

export const ri = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));

/** Esercizio di Deutsch: stesso contratto della matematica, blocco `de<classe>`. */
export function deDef(grade: number, name: string, nameIt: string, kind: string, gen: (level: Lv, rng: Rng) => Spec): ExerciseDef<ExerciseLevel> {
  return def(`de${grade}_${kind}`, `de${grade}`, t(name, nameIt, name), gen);
}

/** `n` elementi diversi, scelti a caso, che non sono in `not`. */
export function sample<T>(rng: Rng, arr: readonly T[], n: number, not: readonly T[] = []): T[] {
  return shuffleArr(arr.filter((x) => !not.includes(x)), rng).slice(0, n);
}

/** La risposta giusta più alcune sbagliate, in ordine casuale: restituisce opzioni e indice giusto. */
export function mix(rng: Rng, correct: string, wrongs: readonly string[], count: number) {
  const w = [...new Set(wrongs)].filter((x) => x !== correct);
  if (w.length < count - 1) throw new Error(`troppe poche risposte sbagliate per «${correct}»`);
  const list = shuffleArr([correct, ...shuffleArr(w, rng).slice(0, count - 1)], rng);
  return { options: list, answer: list.indexOf(correct) };
}

/** Frase da leggere: stesso testo tedesco in tutte le lingue (la voce è tedesca). */
export const sayDe = (s: string): L => same(s);

/** Lettura del testo + domanda (classi 2–4): un testo breve e domande con una sola risposta. */
export interface Reading { text: string; qs: { q: string; qIt: string; right: string; wrong: [string, string, string?] }[] }
export function readingSpec(rng: Rng, level: Lv, pool: readonly Reading[]): Spec {
  const r = pickOne(rng, pool);
  const q = pickOne(rng, r.qs);
  const o = mix(rng, q.right, q.wrong.filter((x): x is string => !!x), level === 1 ? 3 : 3);
  return {
    prompt: t(q.q, q.qIt, q.q), say: sayDe(`${r.text} ${q.q}`),
    pic: { kind: "big", text: r.text }, ...o,
    hint: t("Lies den Text noch einmal. Die Antwort steht dort.", "Rileggi il testo: la risposta è scritta lì.", "Read the text again. The answer is in it."),
    solution: same(q.right), params: { text: r.text, q: q.q },
  };
}
