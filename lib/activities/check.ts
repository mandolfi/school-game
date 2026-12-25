// Valutazione delle attività interattive: il server rigenera l'esercizio e controlla
// ciò che il bambino ha costruito (stringa `response`, formato per tipo).
import type { GenExercise } from "../math5/exercise-types.ts";
import { parseGermanNumber } from "../math5/math.ts";

/** Separatore tra gli elementi di una risposta (non compare nelle etichette). */
export const SEP = "\u001f";
/** Soglie del «ricalca»: quota di lettera coperta e quota di tratto finito fuori. */
export const TRACE_MIN_COVER = 70;
export const TRACE_MAX_OUTSIDE = 40;

export function checkResponse(ex: GenExercise, response: string): boolean {
  const ix = ex.interaction;
  if (!ix) return false;
  const parts = response.split(SEP);
  switch (ix.kind) {
    case "order": {
      // si confrontano le etichette: due elementi uguali sono intercambiabili
      const label = new Map(ix.items.map((i) => [i.id, i.label.de]));
      return parts.length === ix.correctOrder.length && new Set(parts).size === parts.length
        && parts.every((id, i) => label.get(id) !== undefined && label.get(id) === label.get(ix.correctOrder[i]));
    }
    case "match": {
      const right = new Map(ix.right.map((r) => [r.id, r.label.de]));
      const got = new Map(parts.map((p) => p.split("=") as [string, string]));
      return got.size === ix.left.length && new Set(got.values()).size === ix.left.length
        && ix.left.every((l) => right.get(got.get(l.id) ?? "") === right.get(ix.pairs[l.id]));
    }
    case "line":
      return response !== "" && Math.abs(Number(response) - ix.target) < 1e-9;
    case "table":
      return parts.length === ix.blanks.length
        && ix.blanks.every((b, i) => Math.abs(parseGermanNumber(parts[i]) - b.answer) <= (b.tolerance ?? 1e-9));
    case "fill":
      return parts.length === ix.blanks.length && ix.blanks.every((b, i) => parts[i] === b.answer);
    case "clock":
      return response === `${ix.h}:${ix.m}`;
    case "grid":
      return response === `${ix.x}:${ix.y}`;
    case "compose": {
      const used = response ? parts.map(Number) : [];
      if (new Set(used).size !== used.length || used.some((i) => !ix.tokens[i])) return false;
      return used.reduce((sum, i) => sum + ix.tokens[i].value, 0) === ix.target;
    }
    case "memory": {
      const got = parts.map((p) => p.split("=").map(Number));
      const used = new Set(got.flat());
      return got.length === ix.cards.length / 2 && used.size === ix.cards.length
        && got.every(([a, b]) => ix.cards[a] !== undefined && ix.cards[b] !== undefined && ix.cards[a].pair === ix.cards[b].pair);
    }
    case "trace": {
      const [cover, outside] = parts.map(Number);
      return cover >= TRACE_MIN_COVER && outside <= TRACE_MAX_OUTSIDE;
    }
  }
}
