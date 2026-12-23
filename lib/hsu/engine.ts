// Motore degli esercizi HSU (Heimat- und Sachunterricht) della Grundschule.
// Ogni esercizio è generato da (tipo, livello, seed): le risposte sono sempre a tocco
// (scelta multipla), quindi il server rigenera l'esercizio e lo valuta da solo.
// I testi sono scritti come «tedesco|italiano» (l'inglese, se manca, ripete il tedesco: l'app usa DE/IT).
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import type { L } from "../math5/i18n.ts";
import { shuffleArr, type Rng } from "../math5/math.ts";
import { t } from "../math5/types.ts";
import { def, pickOne, ri, type Lv, type Spec } from "../primary/util.ts";

/** «Hund|cane|dog» → testo nelle 3 lingue (en = de se omesso). */
export const T = (s: string): L => {
  const [de, it, en] = s.split("|");
  return t(de, it, en || de);
};
/** Parte tedesca di un testo «de|it|en». */
export const deOf = (s: string) => s.split("|")[0];

const nOpts = (level: Lv) => (level === 1 ? 3 : 4);
const ok = (a: string) => T(`Richtig: ${deOf(a)}|Giusto: ${a.split("|")[1]}`);

// ---------- Domande a scelta con risposte scritte a mano ----------
/** [livello, immagine (emoji o ""), domanda, risposta giusta, risposte sbagliate, aiuto] — tutto «de|it». */
export type Q = readonly [lv: Lv, pic: string, q: string, a: string, wrong: readonly string[], hint: string];

export function bank(type: string, block: string, name: string, items: readonly Q[]): ExerciseDef<ExerciseLevel> {
  return def(type, block, T(name), (level, rng): Spec => {
    // Se al livello ci sono poche domande, si aggiungono quelle del livello successivo (per avere varietà).
    let pool = items.filter((i) => i[0] <= level);
    for (let extra = 1; pool.length < 6 && extra < 3; extra++) pool = items.filter((i) => i[0] <= level + extra);
    const k = Math.floor(rng() * pool.length);
    const [, pic, q, a, wrong, hint] = pool[k];
    const n = Math.min(nOpts(level), 1 + wrong.length);
    const list = shuffleArr([a, ...shuffleArr([...wrong], rng).slice(0, n - 1)], rng);
    return {
      prompt: T(q), pic: pic ? { kind: "big", text: pic } : undefined,
      optionsL: list.map(T), answer: list.indexOf(a),
      hint: T(hint), solution: ok(a), params: { item: items.indexOf(pool[k]) },
    };
  });
}

// ---------- Immagine → nome (e nome → immagine) ----------
/** [emoji, nome «de|it», livello?] */
export type Pic = readonly [emoji: string, name: string, lv?: Lv];

export function picName(type: string, block: string, name: string, prompt: string, items: readonly Pic[], hint: string): ExerciseDef<ExerciseLevel> {
  return def(type, block, T(name), (level, rng): Spec => {
    const pool = items.filter((i) => (i[2] ?? 1) <= level);
    const [emoji, nm] = pickOne(rng, pool);
    const wrong = shuffleArr([...new Set(items.filter((i) => i[1] !== nm).map((i) => i[1]))], rng).slice(0, nOpts(level) - 1);
    const list = shuffleArr([nm, ...wrong], rng);
    return {
      prompt: T(prompt), pic: { kind: "big", text: emoji },
      optionsL: list.map(T), answer: list.indexOf(nm),
      hint: T(hint), solution: ok(nm), params: { emoji },
    };
  });
}

export function namePic(type: string, block: string, name: string, items: readonly Pic[], hint: string): ExerciseDef<ExerciseLevel> {
  return def(type, block, T(name), (level, rng): Spec => {
    const pool = items.filter((i) => (i[2] ?? 1) <= level);
    const [emoji, nm] = pickOne(rng, pool);
    const wrong = shuffleArr(items.filter((i) => i[0] !== emoji).map((i) => i[0]), rng).slice(0, nOpts(level) - 1);
    const list = shuffleArr([emoji, ...wrong], rng);
    const q = t(`Wo ist: ${deOf(nm)}?`, `Dov'è: ${nm.split("|")[1]}?`, `Where is: ${deOf(nm)}?`);
    return {
      prompt: q, say: q, options: list, answer: list.indexOf(emoji),
      hint: T(hint), solution: T(`${emoji} = ${deOf(nm)}|${emoji} = ${nm.split("|")[1]}`), params: { emoji },
    };
  });
}

// ---------- Gruppi: «Welches gehört zu …?» e «Was passt nicht?» ----------
export interface Group {
  /** nome «de|it» */ name: string;
  /** domanda «Was lebt im Wasser?|…» */ ask: string;
  /** gruppo più ampio: l'intruso viene sempre da un altro «super» (evita ambiguità, es. Obst/Gemüse) */ sup?: string;
  items: readonly Pic[];
  hint: string;
}
const label = (p: Pic) => T(p[0] ? `${p[0]} ${p[1].split("|")[0]}|${p[0]} ${p[1].split("|")[1]}` : p[1]);

export function groupAsk(type: string, block: string, name: string, groups: readonly Group[]): ExerciseDef<ExerciseLevel> {
  return def(type, block, T(name), (level, rng): Spec => {
    const g = pickOne(rng, groups);
    const good = pickOne(rng, g.items.filter((i) => (i[2] ?? 1) <= level));
    const others = groups.filter((o) => o !== g && (o.sup ?? o.name) !== (g.sup ?? g.name));
    const wrong: Pic[] = [];
    for (const o of shuffleArr([...others], rng)) { if (wrong.length < nOpts(level) - 1) wrong.push(pickOne(rng, o.items.filter((i) => (i[2] ?? 1) <= level))); }
    const list = shuffleArr([good, ...wrong], rng);
    const q = T(g.ask);
    return {
      prompt: q, say: q, optionsL: list.map(label), answer: list.indexOf(good),
      hint: T(g.hint), solution: T(`${good[1].split("|")[0]}: ${deOf(g.name)}|${good[1].split("|")[1]}: ${g.name.split("|")[1]}`),
      params: { group: groups.indexOf(g), item: good[0] },
    };
  });
}

export function oddOne(type: string, block: string, name: string, groups: readonly Group[]): ExerciseDef<ExerciseLevel> {
  return def(type, block, T(name), (level, rng): Spec => {
    const g = pickOne(rng, groups);
    const others = groups.filter((o) => (o.sup ?? o.name) !== (g.sup ?? g.name));
    const o = pickOne(rng, others);
    const odd = pickOne(rng, o.items.filter((i) => (i[2] ?? 1) <= level));
    const same3 = shuffleArr([...g.items.filter((i) => (i[2] ?? 1) <= level)], rng).slice(0, nOpts(level) - 1);
    const list = shuffleArr([odd, ...same3], rng);
    const q = T("Was passt nicht dazu?|Cosa non c'entra?");
    return {
      prompt: q, say: q, optionsL: list.map(label), answer: list.indexOf(odd),
      hint: T(`Die anderen gehören alle zu: ${deOf(g.name)}.|Gli altri sono tutti: ${g.name.split("|")[1]}.`),
      solution: T(`${odd[1].split("|")[0]} passt nicht.|${odd[1].split("|")[1]} non c'entra.`),
      params: { group: groups.indexOf(g), odd: odd[0] },
    };
  });
}

// ---------- Successioni: giorni, mesi, stagioni ----------
/** Elenco ciclico (cyclic) o lineare di voci «de|it». Livello 1: «dopo», 2: «prima/dopo», 3: «in mezzo». */
export function cycle(type: string, block: string, name: string, list: readonly string[], cyclic: boolean, hint: string): ExerciseDef<ExerciseLevel> {
  const n = list.length;
  return def(type, block, T(name), (level, rng): Spec => {
    const kind = level === 1 ? "after" : level === 2 ? (rng() < 0.5 ? "after" : "before") : "between";
    const lo = kind === "before" || kind === "between" ? (cyclic ? 0 : 1) : 0;
    const hi = kind === "after" || kind === "between" ? (cyclic ? n - 1 : n - 2) : n - 1;
    const i = ri(rng, lo, hi);
    const at = (k: number) => list[((k % n) + n) % n];
    const ans = kind === "after" ? at(i + 1) : kind === "before" ? at(i - 1) : at(i);
    const text = kind === "after" ? `${deOf(at(i))} ➡️ ❓` : kind === "before" ? `❓ ➡️ ${deOf(at(i))}` : `${deOf(at(i - 1))} ➡️ ❓ ➡️ ${deOf(at(i + 1))}`;
    const q = kind === "after" ? T("Was kommt danach?|Cosa viene dopo?") : kind === "before" ? T("Was kommt davor?|Cosa viene prima?") : T("Was fehlt?|Cosa manca?");
    const sayText = kind === "after" ? `Was kommt nach ${deOf(at(i))}?|Cosa viene dopo ${at(i).split("|")[1]}?`
      : kind === "before" ? `Was kommt vor ${deOf(at(i))}?|Cosa viene prima di ${at(i).split("|")[1]}?`
      : `Was fehlt zwischen ${deOf(at(i - 1))} und ${deOf(at(i + 1))}?|Cosa manca tra ${at(i - 1).split("|")[1]} e ${at(i + 1).split("|")[1]}?`;
    const wrong = shuffleArr(list.filter((x) => x !== ans), rng).slice(0, nOpts(level) - 1);
    const opts = shuffleArr([ans, ...wrong], rng);
    return {
      prompt: q, say: T(sayText), pic: { kind: "big", text: text }, optionsL: opts.map(T), answer: opts.indexOf(ans),
      hint: T(hint), solution: ok(ans), params: { i, kind },
    };
  });
}

/** «Was war/kommt zuerst?» fra voci in ordine cronologico. Livelli 1–2: 2 voci, livello 3: 3 voci. */
export function firstOf(type: string, block: string, name: string, prompt: string, list: readonly string[], hint: string): ExerciseDef<ExerciseLevel> {
  return def(type, block, T(name), (level, rng): Spec => {
    const k = level === 3 ? 3 : 2;
    const idx = shuffleArr(list.map((_, i) => i), rng).slice(0, k);
    const first = Math.min(...idx);
    const opts = idx.map((i) => list[i]);
    const q = T(prompt);
    return {
      prompt: q, say: q, optionsL: opts.map(T), answer: idx.indexOf(first),
      hint: T(hint), solution: ok(list[first]), params: { idx: idx.join(","), first },
    };
  });
}

