// Risposta giusta (e una sbagliata) per qualunque esercizio, attività comprese.
import { SEP } from "../lib/activities/check.ts";
import type { GenExercise } from "../lib/math5/exercise-types.ts";

export function answerFor(ex: GenExercise): { answer: number; response?: string } {
  const ix = ex.interaction;
  if (!ix) return { answer: ex.answer };
  let r: string;
  switch (ix.kind) {
    case "order": r = ix.correctOrder.join(SEP); break;
    case "match": r = ix.left.map((l) => `${l.id}=${ix.pairs[l.id]}`).join(SEP); break;
    case "line": r = String(ix.target); break;
    case "table": r = ix.blanks.map((b) => String(b.answer).replace(".", ",")).join(SEP); break;
    case "fill": r = ix.blanks.map((b) => b.answer).join(SEP); break;
    case "clock": r = `${ix.h}:${ix.m}`; break;
    case "grid": r = `${ix.x}:${ix.y}`; break;
    case "compose": {
      // zaino 0/1: indici che sommano al bersaglio
      let sums = new Map<number, number[]>([[0, []]]);
      ix.tokens.forEach((t, i) => { for (const [s, used] of [...sums]) if (!sums.has(s + t.value)) sums.set(s + t.value, [...used, i]); });
      r = (sums.get(ix.target) ?? []).join(SEP);
      break;
    }
    case "memory": {
      const byPair = new Map<number, number[]>();
      ix.cards.forEach((c, i) => byPair.set(c.pair, [...(byPair.get(c.pair) ?? []), i]));
      r = [...byPair.values()].map((p) => p.join("=")).join(SEP);
      break;
    }
    case "trace": r = ["95", "5"].join(SEP); break;
  }
  return { answer: 0, response: r };
}

export const wrongFor = (ex: GenExercise): { answer: number; response?: string } =>
  ex.interaction ? { answer: 0, response: "x" } : { answer: (ex.answer + 1) % (ex.options?.length ?? 1e9) };
