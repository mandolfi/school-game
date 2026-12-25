// Deutsch Klasse 1: il bambino non sa ancora leggere, quindi si ascolta e si tocca.
// La voce legge la parola, le immagini sono emoji senza ambiguità (una sola parola comune per immagine).
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { deDef, mix, pickOne, ri, sample, same, sayDe, shuffleArr, T } from "./util.ts";

/** Parola con immagine. `syl` = sillabe, `lead` = lettera iniziale quando il suono coincide con la lettera (altrimenti manca). */
export interface PicWord { e: string; w: string; syl: number; lead?: string }
export const PICS: PicWord[] = [
  { e: "🐭", w: "Maus", syl: 1, lead: "M" }, { e: "🏠", w: "Haus", syl: 1, lead: "H" }, { e: "🐰", w: "Hase", syl: 2, lead: "H" },
  { e: "👃", w: "Nase", syl: 2, lead: "N" }, { e: "🌹", w: "Rose", syl: 2, lead: "R" }, { e: "👖", w: "Hose", syl: 2, lead: "H" },
  { e: "👟", w: "Schuh", syl: 1 }, { e: "🐄", w: "Kuh", syl: 1, lead: "K" }, { e: "🐟", w: "Fisch", syl: 1, lead: "F" },
  { e: "🐱", w: "Katze", syl: 2, lead: "K" }, { e: "🌳", w: "Baum", syl: 1, lead: "B" }, { e: "🌞", w: "Sonne", syl: 2, lead: "S" },
  { e: "🍎", w: "Apfel", syl: 2, lead: "A" }, { e: "🍌", w: "Banane", syl: 3, lead: "B" }, { e: "🚗", w: "Auto", syl: 2 },
  { e: "🐶", w: "Hund", syl: 1, lead: "H" }, { e: "🌙", w: "Mond", syl: 1, lead: "M" }, { e: "🔔", w: "Glocke", syl: 2, lead: "G" },
  { e: "🧦", w: "Socke", syl: 2, lead: "S" }, { e: "🥚", w: "Ei", syl: 1 }, { e: "🍞", w: "Brot", syl: 1, lead: "B" },
  { e: "🐘", w: "Elefant", syl: 3, lead: "E" }, { e: "🕒", w: "Uhr", syl: 1, lead: "U" }, { e: "🦷", w: "Zahn", syl: 1, lead: "Z" },
  { e: "🍦", w: "Eis", syl: 1 }, { e: "🦔", w: "Igel", syl: 2, lead: "I" }, { e: "🍅", w: "Tomate", syl: 3, lead: "T" },
  { e: "🦒", w: "Giraffe", syl: 3, lead: "G" }, { e: "🐊", w: "Krokodil", syl: 3, lead: "K" }, { e: "🦋", w: "Schmetterling", syl: 3 },
  { e: "🍫", w: "Schokolade", syl: 4 }, { e: "🚲", w: "Fahrrad", syl: 2, lead: "F" }, { e: "🐻", w: "Bär", syl: 1, lead: "B" },
  { e: "🦁", w: "Löwe", syl: 2, lead: "L" }, { e: "🍋", w: "Zitrone", syl: 3, lead: "Z" }, { e: "🍄", w: "Pilz", syl: 1, lead: "P" },
  { e: "☁️", w: "Wolke", syl: 2, lead: "W" }, { e: "🥁", w: "Trommel", syl: 2, lead: "T" }, { e: "🐸", w: "Frosch", syl: 1, lead: "F" },
  { e: "🦆", w: "Ente", syl: 2, lead: "E" }, { e: "🐝", w: "Biene", syl: 2, lead: "B" }, { e: "🍓", w: "Erdbeere", syl: 3, lead: "E" },
  { e: "🍐", w: "Birne", syl: 2, lead: "B" }, { e: "⚽", w: "Ball", syl: 1, lead: "B" }, { e: "🎈", w: "Ballon", syl: 2, lead: "B" },
];
const byW = (w: string) => PICS.find((p) => p.w === w)!;
const WITH_LEAD = PICS.filter((p) => p.lead);
const LETTERS = ["A", "B", "D", "E", "F", "G", "H", "I", "K", "L", "M", "N", "P", "R", "S", "T", "U", "W", "Z"];

const anlaut = deDef(1, "Anfangsbuchstabe", "Lettera iniziale", "anlaut", (level, rng) => {
  const p = pickOne(rng, WITH_LEAD);
  const o = mix(rng, p.lead!, LETTERS.filter((l) => l !== p.lead), level === 1 ? 3 : 4);
  return {
    prompt: T("Welcher Anfangsbuchstabe?", "Quale lettera iniziale?", "Which first letter?"),
    say: sayDe(`${p.w}. Mit welchem Buchstaben fängt ${p.w} an?`),
    pic: { kind: "big", text: p.e }, ...o,
    hint: T("Sprich das Wort langsam. Was hörst du zuerst?", "Pronuncia la parola piano. Che suono senti per primo?", "Say the word slowly. What do you hear first?"),
    solution: same(`${p.w}: ${p.lead}`), params: { word: p.w, lead: p.lead! },
  };
});

const lautBild = deDef(1, "Bild zum Buchstaben", "Immagine per la lettera", "laut_bild", (level, rng) => {
  const letters = [...new Set(WITH_LEAD.map((p) => p.lead!))];
  const L = pickOne(rng, letters);
  const right = pickOne(rng, WITH_LEAD.filter((p) => p.lead === L));
  const wrong = PICS.filter((p) => !p.w.startsWith(L) && p.w !== right.w).map((p) => p.e);
  const o = mix(rng, right.e, wrong, level === 1 ? 3 : 4);
  return {
    prompt: T("Welches Bild beginnt mit diesem Buchstaben?", "Quale immagine inizia con questa lettera?", "Which picture starts with this letter?"),
    say: sayDe(`Welches Bild fängt mit ${L} an?`),
    pic: { kind: "big", text: L }, ...o,
    hint: T("Sprich die Wörter langsam. Wo hörst du den Buchstaben am Anfang?", "Pronuncia le parole piano. Dove senti la lettera all'inizio?", "Say the words slowly. Which one starts with the letter?"),
    solution: same(`${L} – ${right.w}`), params: { letter: L, word: right.w },
  };
});

const silben = deDef(1, "Silben klatschen", "Battere le sillabe", "silben", (level, rng) => {
  const pool = PICS.filter((p) => (level === 1 ? p.syl <= 2 : level === 2 ? p.syl <= 3 : p.syl >= 2));
  const p = pickOne(rng, pool);
  const max = level === 1 ? 3 : 4;
  const nums = Array.from({ length: max }, (_, i) => String(i + 1));
  const o = mix(rng, String(p.syl), nums, level === 1 ? 3 : 4);
  const sorted = [...o.options].sort();
  return {
    prompt: T("Wie viele Silben?", "Quante sillabe?", "How many syllables?"),
    say: sayDe(`${p.w}. Klatsche das Wort. Wie viele Silben hat ${p.w}?`),
    pic: { kind: "big", text: p.e }, options: sorted, answer: sorted.indexOf(String(p.syl)),
    hint: T("Klatsche bei jedem Wortteil: Son-ne.", "Batti le mani a ogni parte della parola.", "Clap for each part of the word."),
    solution: same(`${p.w}: ${p.syl}`), params: { word: p.w, syl: p.syl },
  };
});

// Coppie di rime: ogni gruppo ha parole che si rimano solo tra loro.
export const RHYMES: [PicWord, PicWord][] = [
  [byW("Maus"), { e: "🏠", w: "Haus", syl: 1 }], [byW("Hase"), byW("Nase")], [byW("Rose"), byW("Hose")],
  [byW("Schuh"), byW("Kuh")], [byW("Glocke"), byW("Socke")], [{ e: "🍞", w: "Brot", syl: 1 }, { e: "⛵", w: "Boot", syl: 1 }],
  [byW("Hund"), { e: "👄", w: "Mund", syl: 1 }], [byW("Eis"), { e: "🍚", w: "Reis", syl: 1 }],
  [byW("Zahn"), { e: "🐓", w: "Hahn", syl: 1 }], [{ e: "🦵", w: "Bein", syl: 1 }, { e: "🐷", w: "Schwein", syl: 1 }],
  [{ e: "🗼", w: "Turm", syl: 1 }, { e: "🪱", w: "Wurm", syl: 1 }], [{ e: "🥜", w: "Nuss", syl: 1 }, { e: "💋", w: "Kuss", syl: 1 }],
  [{ e: "🛞", w: "Rad", syl: 1 }, { e: "🛁", w: "Bad", syl: 1 }], [{ e: "🫖", w: "Kanne", syl: 2 }, { e: "🌲", w: "Tanne", syl: 2 }],
];
export const RHYME_NEUTRAL: PicWord[] = ["Katze", "Baum", "Sonne", "Apfel", "Auto", "Fisch", "Elefant", "Banane", "Ente"].map(byW);
const reim = deDef(1, "Reime", "Rime", "reim", (level, rng) => {
  const [a, b] = rng() < 0.5 ? pickOne(rng, RHYMES) : [...pickOne(rng, RHYMES)].reverse();
  const others = RHYMES.flat().filter((p) => ![...RHYMES.find(([x, y]) => x === a || y === a)!].includes(p));
  const wrongPool = level === 1 ? RHYME_NEUTRAL : [...RHYME_NEUTRAL, ...others];
  // parola e immagine sempre visibili, anche nelle risposte: si risolve pure senza audio
  const word = (p: PicWord) => `${p.e} ${p.w}`;
  const o = mix(rng, word(b), wrongPool.map(word), level === 1 ? 3 : 4);
  return {
    prompt: T(`Was reimt sich auf ${a.w}?`, `Che cosa fa rima con «${a.w}»?`, `What rhymes with ${a.w}?`),
    say: sayDe(`Was reimt sich auf ${a.w}?`),
    pic: { kind: "big", text: `${a.e} ${a.w}` }, ...o,
    hint: T("Reime klingen am Ende gleich: Maus – Haus.", "Le rime suonano uguali alla fine: Maus – Haus.", "Rhymes sound the same at the end."),
    solution: same(`${a.w} – ${b.w}`), params: { a: a.w, b: b.w },
  };
});

const wortBild = deDef(1, "Wort und Bild", "Parola e immagine", "wort_bild", (level, rng) => {
  const pool = PICS.filter((p) => level === 1 ? p.w.length <= 6 : level === 2 ? p.w.length <= 4 : p.w.length >= 4 && p.w.length <= 8);
  const p = pickOne(rng, pool);
  const o = mix(rng, p.e, PICS.filter((x) => x.w !== p.w && x.w[0] !== p.w[0]).map((x) => x.e), level === 1 ? 3 : 4);
  return {
    prompt: T("Welches Bild passt?", "Quale immagine corrisponde?", "Which picture fits?"),
    // Livello 1: la parola viene anche letta; dal livello 2 il bambino prova a leggerla da solo.
    say: level === 1 ? sayDe(`Welches Bild passt zu ${p.w}?`) : sayDe("Lies das Wort. Welches Bild passt?"),
    pic: { kind: "big", text: p.w }, ...o,
    hint: T("Lies das Wort Buchstabe für Buchstabe.", "Leggi la parola lettera per lettera.", "Read the word letter by letter."),
    solution: same(p.w), params: { word: p.w },
  };
});

// Lettere: maiuscola e minuscola (solo lettere con forme diverse).
const PAIRS: [string, string][] = "AaBbDdEeFfGgHhIiJjKkLlMmNnQqRrTt".match(/../g)!.map((s) => [s[0], s[1]]);
const UNI = PAIRS.map(([u, l]) => [u, l] as const);
const grossKlein = deDef(1, "Große und kleine Buchstaben", "Lettere maiuscole e minuscole", "gross_klein", (level, rng) => {
  const [u, l] = pickOne(rng, UNI);
  const toLower = rng() < 0.5;
  const shown = toLower ? u : l;
  const right = toLower ? l : u;
  const confusable: Record<string, string[]> = { b: ["d", "p", "q"], d: ["b", "p", "q"], p: ["b", "d", "q"], q: ["b", "d", "p"], B: ["D", "P", "R"], D: ["B", "P", "R"], P: ["B", "D", "R"], R: ["B", "D", "P"] };
  const pool = (toLower ? UNI.map(([, x]) => x) : UNI.map(([x]) => x)).filter((x) => x !== right);
  const near = level === 3 ? (confusable[right] ?? []).filter((x) => x !== right) : [];
  const o = mix(rng, right, [...near, ...shuffleArr(pool, rng)], level === 1 ? 3 : 4);
  // con le lettere confondibili (b d p q) dentro, mettiamo almeno una vicina
  if (near.length && !o.options.some((x) => near.includes(x))) { const i = o.options.findIndex((x) => x !== right); o.options[i] = near[0]; }
  return {
    prompt: toLower ? T("Welcher kleine Buchstabe passt?", "Quale lettera minuscola corrisponde?", "Which small letter matches?") : T("Welcher große Buchstabe passt?", "Quale lettera maiuscola corrisponde?", "Which capital letter matches?"),
    say: sayDe(toLower ? `Welcher kleine Buchstabe gehört zu ${shown}?` : `Welcher große Buchstabe gehört zu ${shown}?`),
    pic: { kind: "big", text: shown }, ...o,
    hint: T("Schau genau auf die Form.", "Guarda bene la forma.", "Look closely at the shape."),
    solution: same(`${u} – ${l}`), params: { upper: u, lower: l, toLower: toLower ? 1 : 0 },
  };
});

export const ANIMAL_SOUNDS: { e: string; w: string; sound: string }[] = [
  { e: "🐶", w: "Hund", sound: "Wau wau" }, { e: "🐱", w: "Katze", sound: "Miau" }, { e: "🐄", w: "Kuh", sound: "Muh" },
  { e: "🐑", w: "Schaf", sound: "Mäh" }, { e: "🐓", w: "Hahn", sound: "Kikeriki" }, { e: "🦆", w: "Ente", sound: "Quak quak" },
  { e: "🐷", w: "Schwein", sound: "Oink oink" }, { e: "🐴", w: "Pferd", sound: "Wiehiii" }, { e: "🐝", w: "Biene", sound: "Summ summ" },
  { e: "🐭", w: "Maus", sound: "Piep piep" }, { e: "🦁", w: "Löwe", sound: "Roaaar" }, { e: "🫏", w: "Esel", sound: "I-ah" },
  { e: "🦉", w: "Eule", sound: "Schuhu" }, { e: "🐍", w: "Schlange", sound: "Zisch" }, { e: "🐘", w: "Elefant", sound: "Törööö" },
  { e: "🐺", w: "Wolf", sound: "Auuuu" }, { e: "🐔", w: "Huhn", sound: "Gack gack" }, { e: "🐸", w: "Frosch", sound: "Quaaak, ribbit" },
];
const tierLaut = deDef(1, "Wer macht das?", "Chi fa questo verso?", "tierlaut", (level, rng) => {
  const a = pickOne(rng, ANIMAL_SOUNDS);
  const o = mix(rng, a.e, ANIMAL_SOUNDS.filter((x) => x.w !== a.w).map((x) => x.e), level === 1 ? 3 : 4);
  return {
    prompt: T("Welches Tier macht das?", "Quale animale fa questo verso?", "Which animal makes this sound?"),
    say: sayDe(`${a.sound}! Welches Tier macht so?`),
    pic: { kind: "big", text: `🔊 ${a.sound}` }, ...o,
    hint: T("Denk an den Bauernhof.", "Pensa alla fattoria.", "Think of the farm."),
    solution: same(`${a.sound} – ${a.w}`), params: { animal: a.w },
  };
});

export const DE1_DEFS: ExerciseDef<ExerciseLevel>[] = [anlaut, lautBild, silben, reim, wortBild, grossKlein, tierLaut];
void ri; void sample;
