// Attività per la 1ª elementare: pochissimo testo, tutto con immagini.
import type { Rng } from "../math5/math.ts";
import { PICS, type PicWord } from "../deutsch/grade1.ts";
import { act, matchIx, memoryIx, one, orderIx, pickN, ri, same, T } from "./util.ts";

const FRUITS = ["🍎", "🍓", "🍌", "⭐", "🐞", "🐟", "🎈", "🍪"];
const nums = (rng: Rng, n: number, max: number) => pickN(rng, Array.from({ length: max }, (_, i) => i + 1), n);
const HOWTO = {
  match: T("Was gehört zusammen? Tippe links, dann rechts.|Che cosa va insieme? Tocca a sinistra, poi a destra."),
  order: T("Ordne! Tippe der Reihe nach.|Metti in ordine! Tocca uno dopo l'altro."),
  memory: T("Finde die Paare!|Trova le coppie!"),
};

const mathMatch = act("g1_act_match", T("Menge und Zahl|Quantità e numero"), (level, rng) => {
  const ns = nums(rng, level === 1 ? 3 : 4, level === 1 ? 5 : 10), e = one(rng, FRUITS);
  return {
    interaction: matchIx(rng, ns.map((n) => [same(e.repeat(n)), same(String(n))])),
    prompt: HOWTO.match, hint: T("Zähle die Bilder.|Conta le figure."), solution: same(ns.join(", ")), params: { ns: ns.join(), e },
  };
});

const mathOrder = act("g1_act_order", T("Zahlen ordnen|Ordinare i numeri"), (level, rng) => {
  const ns = nums(rng, level === 1 ? 3 : level === 2 ? 4 : 5, level === 1 ? 10 : 20).sort((a, b) => a - b);
  return {
    interaction: orderIx(rng, ns.map((n) => same(String(n)))),
    prompt: T("Von klein nach groß!|Dal più piccolo al più grande!"),
    hint: T("Welche Zahl kommt beim Zählen zuerst?|Quale numero viene prima contando?"), solution: same(ns.join(" < ")), params: { ns: ns.join() },
  };
});

const mathLine = act("g1_act_line", T("Zahlenstrahl|La retta dei numeri"), (level, rng) => {
  const max = level === 1 ? 10 : 20, target = ri(rng, 1, max - 1);
  return {
    interaction: { kind: "line", min: 0, max, step: 1, target },
    prompt: T(`Wo ist die ${target}?|Dov'è il ${target}?`),
    hint: T("Zähle von der 0 los.|Parti da 0 e conta."), solution: same(String(target)), params: { target, max },
  };
});

const clock = act("g1_act_clock", T("Stell die Uhr|Metti l'orologio"), (level, rng) => {
  const h = ri(rng, 1, 12), m = level === 1 || rng() < 0.4 ? 0 : 30;
  const next = (h % 12) + 1;
  const de = m === 0 ? `${h} Uhr` : `halb ${next}`, it = m === 0 ? `le ${h} in punto` : `le ${h} e mezza`;
  return {
    interaction: { kind: "clock", h, m, step: 30 },
    prompt: T(`Stell die Uhr auf ${de}!|Metti l'orologio su: ${it}!`),
    hint: T(m === 0 ? "Der lange Zeiger steht oben.|La lancetta lunga sta in alto." : "Bei «halb» steht der lange Zeiger unten.|Con «e mezza» la lancetta lunga sta in basso."),
    solution: same(`${h}:${m === 0 ? "00" : "30"}`), params: { h, m },
  };
});

const count = act("g1_act_count", T("Leg die Menge|Componi la quantità"), (level, rng) => {
  const target = level === 1 ? ri(rng, 2, 6) : level === 2 ? ri(rng, 5, 10) : ri(rng, 10, 15);
  const e = one(rng, FRUITS);
  return {
    interaction: { kind: "compose", target, unit: "", tokens: Array.from({ length: level === 3 ? 18 : 12 }, () => ({ value: 1, label: e })) },
    prompt: T(`Nimm ${target} Stück ${e}|Prendine ${target} ${e}`), say: T(`Tippe ${target} an.|Toccane ${target}.`),
    hint: T("Zähle beim Tippen laut mit.|Conta ad alta voce mentre tocchi."), solution: same(String(target)), params: { target, e },
  };
});

const coins = act("g1_act_coins", T("Münzen legen|Componi con le monete"), (level, rng) => {
  const target = level === 1 ? ri(rng, 2, 5) : level === 2 ? ri(rng, 4, 10) : ri(rng, 6, 18);
  const values = level === 1 ? [1, 1, 1, 1, 2, 2] : level === 2 ? [1, 1, 1, 2, 2, 2, 5] : [1, 1, 1, 2, 2, 2, 5, 10];
  return {
    interaction: { kind: "compose", target, unit: "€", tokens: values.map((v) => ({ value: v, label: `${v} €` })) },
    prompt: T(`Leg ${target} €!|Metti ${target} €!`),
    hint: T("Fang mit der großen Münze an.|Comincia dalla moneta più grande."), solution: same(`${target} €`), params: { target },
  };
});

const mathMemory = act("g1_act_memory", T("Zahlen-Memory|Memory dei numeri"), (level, rng) => {
  const ns = nums(rng, level === 1 ? 3 : 4, level === 1 ? 6 : 10), e = one(rng, FRUITS);
  return {
    interaction: memoryIx(rng, ns.map((n) => [String(n), e.repeat(n)])),
    prompt: HOWTO.memory, hint: T("Merk dir, wo die Karten liegen.|Ricorda dove sono le carte."), solution: same(ns.join(", ")), params: { ns: ns.join(), e },
  };
});

const traceDigit = act("g1_act_trace", T("Zahlen nachspuren|Ricalca i numeri"), (level, rng) => {
  const glyph = String(level === 1 ? ri(rng, 0, 5) : ri(rng, 2, 9));
  return {
    interaction: { kind: "trace", glyph },
    prompt: T(`Spure die ${glyph} nach!|Ricalca il ${glyph}!`),
    hint: T("Langsam auf der grauen Linie bleiben.|Piano, resta sulla linea grigia."), solution: same(glyph), params: { glyph, v: ri(rng, 1, 9999) },
  };
});

const EASY = PICS.filter((p) => p.w.length <= 5);
const deMatch = act("de1_act_match", T("Wort und Bild verbinden|Collega parola e immagine"), (level, rng) => {
  const ws = pickN(rng, level === 1 ? EASY : PICS, level === 1 ? 3 : 4);
  return {
    interaction: matchIx(rng, ws.map((p) => [same(p.e), same(p.w)])),
    prompt: HOWTO.match, hint: T("Lies den ersten Buchstaben.|Leggi la prima lettera."), solution: same(ws.map((p) => `${p.e} ${p.w}`).join(", ")), params: { ws: ws.map((p) => p.w).join() },
  };
});

const SPELL = ["Maus", "Haus", "Hase", "Nase", "Rose", "Hose", "Kuh", "Ente", "Ball", "Auto", "Baum", "Mond", "Hund", "Eis", "Ei", "Bär", "Igel", "Uhr", "Fisch", "Katze", "Sonne", "Apfel", "Brot", "Zahn", "Löwe", "Pilz", "Biene", "Birne", "Wolke", "Socke", "Schuh"];
const word = (w: string): PicWord => PICS.find((p) => p.w === w)!;
const deOrder = act("de1_act_order", T("Wörter bauen|Costruisci la parola"), (level, rng) => {
  const p = word(one(rng, SPELL.filter((w) => (level === 1 ? w.length <= 3 || w === "Ente" : level === 2 ? w.length === 4 : w.length >= 4 && w.length <= 6))));
  return {
    interaction: orderIx(rng, p.w.split("").map(same)),
    prompt: T(`Bau das Wort: ${p.e}|Costruisci la parola: ${p.e}`), say: T(`Schreib das Wort ${p.w}.|Scrivi la parola ${p.w}.`),
    pic: { kind: "big", text: p.e }, hint: T(`Das Wort beginnt mit ${p.w[0]}.|La parola comincia con ${p.w[0]}.`), solution: same(p.w), params: { w: p.w },
  };
});

const deMemory = act("de1_act_memory", T("Wort-Memory|Memory delle parole"), (level, rng) => {
  const ws = pickN(rng, EASY, level === 1 ? 3 : 4);
  return {
    interaction: memoryIx(rng, ws.map((p) => [p.e, p.w])),
    prompt: HOWTO.memory, hint: T("Bild und Wort gehören zusammen.|Figura e parola vanno insieme."), solution: same(ws.map((p) => p.w).join(", ")), params: { ws: ws.map((p) => p.w).join() },
  };
});

const deTrace = act("de1_act_trace", T("Buchstaben nachspuren|Ricalca le lettere"), (level, rng) => {
  const glyph = one(rng, level === 1 ? ["L", "I", "T", "O", "E", "H", "F"] : level === 2 ? ["A", "M", "N", "U", "K", "V", "P", "D"] : ["B", "R", "S", "G", "a", "m", "e"]);
  return {
    interaction: { kind: "trace", glyph },
    prompt: T(`Spure das ${glyph} nach!|Ricalca la ${glyph}!`),
    hint: T("Langsam auf der grauen Linie bleiben.|Piano, resta sulla linea grigia."), solution: same(glyph), params: { glyph, v: ri(rng, 1, 9999) },
  };
});

const SENSE: [string, string][] = [["👁️", "🌈"], ["👂", "🎵"], ["👃", "🌹"], ["👅", "🍋"], ["✋", "🧊"]];
const HOMES: [string, string][] = [["🐝", "🌼"], ["🐟", "🌊"], ["🐦", "🪺"], ["🐶", "🦴"], ["🐭", "🧀"], ["🐵", "🍌"], ["🐰", "🥕"]];
const hsuMatch = act("hsu1_act_match", T("Was passt zusammen?|Cosa va insieme?"), (level, rng) => {
  const src = rng() < 0.5 ? SENSE : HOMES, ps = pickN(rng, src, level === 1 ? 3 : 4);
  return {
    interaction: matchIx(rng, ps.map(([a, b]) => [same(a), same(b)])),
    prompt: HOWTO.match, hint: T("Überlege: Was braucht wer?|Pensa: chi usa cosa?"), solution: same(ps.map((p) => p.join(" ")).join(", ")), params: { ps: ps.map((p) => p[0]).join() },
  };
});

const CYCLES = [
  ["Montag|lunedì", "Dienstag|martedì", "Mittwoch|mercoledì", "Donnerstag|giovedì", "Freitag|venerdì", "Samstag|sabato", "Sonntag|domenica"],
  ["Frühling 🌷|primavera 🌷", "Sommer ☀️|estate ☀️", "Herbst 🍂|autunno 🍂", "Winter ⛄|inverno ⛄"],
  ["Morgen 🌅|mattina 🌅", "Mittag 🌞|mezzogiorno 🌞", "Abend 🌇|sera 🌇", "Nacht 🌙|notte 🌙"],
  ["Aufstehen ⏰|alzarsi ⏰", "Frühstücken 🥣|fare colazione 🥣", "Zur Schule gehen 🎒|andare a scuola 🎒", "Mittagessen 🍝|pranzare 🍝", "Schlafen 🛏️|dormire 🛏️"],
  ["Samen 🌰|seme 🌰", "Keim 🌱|germoglio 🌱", "Pflanze 🌿|pianta 🌿", "Blüte 🌸|fiore 🌸"],
  ["Ei 🥚|uovo 🥚", "Raupe 🐛|bruco 🐛", "Puppe 🟤|crisalide 🟤", "Schmetterling 🦋|farfalla 🦋"],
  ["Hände nass machen 💧|bagnare le mani 💧", "Seife nehmen 🧼|prendere il sapone 🧼", "Abspülen 🚿|risciacquare 🚿", "Abtrocknen 🧻|asciugare 🧻"],
  ["Baby 👶|neonato 👶", "Kind 🧒|bambino 🧒", "Erwachsener 🧑|adulto 🧑", "Opa 👴|nonno 👴"],
];
const hsuOrder = act("hsu1_act_order", T("Die richtige Reihenfolge|L'ordine giusto"), (level, rng) => {
  const i = ri(rng, 0, CYCLES.length - 1), list = CYCLES[i];
  const n = Math.min(level === 1 ? 3 : 4, list.length), from = ri(rng, 0, list.length - n);
  const part = list.slice(from, from + n);
  return {
    interaction: orderIx(rng, part.map(T)),
    prompt: HOWTO.order, hint: T("Sag die Reihe laut auf.|Ripeti la serie ad alta voce."),
    solution: T(`${part.map((x) => x.split("|")[0]).join(" → ")}|${part.map((x) => x.split("|")[1]).join(" → ")}`), params: { i, from, n },
  };
});

export const ACT1 = {
  math: [mathMatch, mathOrder, mathLine, clock, count, coins, mathMemory, traceDigit],
  deutsch: [deMatch, deOrder, deMemory, deTrace],
  hsu: [hsuMatch, hsuOrder],
};
