// Fabbriche di esercizi di Deutsch condivise dalle classi 2–4. Ogni fabbrica prende la classe e
// sceglie le liste curate (lib/deutsch/data.ts) e la difficoltà adatte.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import * as D from "./data.ts";
import { deDef, mix, pickOne, readingSpec, sample, same, sayDe, shuffleArr, T, type Reading } from "./util.ts";

type Def = ExerciseDef<ExerciseLevel>;
const nOpts = (level: number, base = 3) => (level === 1 ? base : base + 1);

// ---- Wortarten ----
const CAT: Record<string, { words: string[]; q: string; qIt: string; qEn: string; hint: [string, string, string] }> = {
  Nomen: { words: D.NOMEN, q: "ein Nomen", qIt: "un nome", qEn: "a noun", hint: ["Nomen sind Namenwörter. Man kann der, die oder das davorsetzen.", "I nomi si scrivono con la maiuscola e si può mettere der, die o das davanti.", "Nouns can have der, die or das in front."] },
  Verb: { words: D.VERBEN, q: "ein Verb", qIt: "un verbo", qEn: "a verb", hint: ["Verben sagen, was man tut: Ich ... .", "I verbi dicono che cosa si fa: ich ... .", "Verbs say what you do."] },
  Adjektiv: { words: D.ADJEKTIVE, q: "ein Adjektiv", qIt: "un aggettivo", qEn: "an adjective", hint: ["Adjektive sagen, wie etwas ist: ein ___ Haus.", "Gli aggettivi dicono come è qualcosa: una casa ___.", "Adjectives tell how something is."] },
  Artikel: { words: D.ARTIKEL, q: "ein Artikel", qIt: "un articolo", qEn: "an article", hint: ["Artikel stehen vor dem Nomen: der Hund, eine Katze.", "Gli articoli stanno davanti al nome: der Hund, eine Katze.", "Articles stand in front of the noun."] },
  Pronomen: { words: D.PRONOMEN, q: "ein Pronomen", qIt: "un pronome", qEn: "a pronoun", hint: ["Pronomen stehen für Nomen: er, sie, wir ...", "I pronomi stanno al posto dei nomi: er, sie, wir ...", "Pronouns stand in for nouns."] },
  "Präposition": { words: D.PRAEPOSITIONEN, q: "eine Präposition", qIt: "una preposizione", qEn: "a preposition", hint: ["Präpositionen sagen, wo etwas ist: auf dem Tisch, unter dem Bett.", "Le preposizioni dicono dove sta qualcosa: auf, unter ...", "Prepositions tell where something is."] },
};
export const wortart = (grade: number): Def => {
  const cats = grade === 2 ? ["Nomen", "Verb", "Adjektiv"] : grade === 3 ? ["Nomen", "Verb", "Adjektiv", "Artikel"] : ["Nomen", "Verb", "Adjektiv", "Artikel", "Pronomen", "Präposition"];
  return deDef(grade, "Wortarten", "Parti del discorso", "wortart", (level, rng) => {
    const target = pickOne(rng, level === 1 ? cats.slice(0, 3) : cats);
    const right = pickOne(rng, CAT[target].words);
    const wrongs = cats.filter((c) => c !== target).flatMap((c) => sample(rng, CAT[c].words, 2));
    const o = mix(rng, right, wrongs, nOpts(level));
    const c = CAT[target];
    return {
      prompt: T(`Welches Wort ist ${c.q}?`, `Quale parola è ${c.qIt}?`, `Which word is ${c.qEn}?`),
      say: sayDe(`Welches Wort ist ${c.q}?`), ...o,
      hint: T(...c.hint), solution: same(`${right}: ${target}`), params: { word: right, kind: target },
    };
  });
};

// ---- Artikel ----
export const artikel = (grade: number): Def => deDef(grade, "der, die, das", "der, die, das", "artikel", (level, rng) => {
  const all = (src: typeof D.ART_EASY) => (["der", "die", "das"] as const).flatMap((a) => src[a].map((w) => [w, a] as const));
  const easy = all(D.ART_EASY), hard = all(D.ART_HARD);
  const pool = grade === 2 ? (level === 1 ? easy.filter((_, i) => i % 3 === 0) : easy)
    : grade === 3 ? (level === 1 ? easy : level === 2 ? hard : [...easy, ...hard]) : hard;
  const [w, a] = pickOne(rng, pool);
  const opts = ["der", "die", "das"];
  return {
    prompt: T("der, die oder das?", "der, die o das?", "der, die or das?"), say: sayDe(`${w}. Der, die oder das?`),
    pic: { kind: "big", text: w }, options: opts, answer: opts.indexOf(a),
    hint: T("Sprich es mit dem Artikel: der …, die … oder das …?", "Dillo con l'articolo: der …, die … o das …?", "Say it with the article."),
    solution: same(`${a} ${w}`), params: { word: w, art: a },
  };
});

// ---- Mehrzahl ----
export const mehrzahl = (grade: number): Def => deDef(grade, "Mehrzahl", "Plurale", "mehrzahl", (level, rng) => {
  const pool = D.PLURALS.filter((p) => (grade === 2 ? p.lv <= Math.min(level, 2) : grade === 3 ? p.lv <= level : p.lv >= 2));
  const p = pickOne(rng, pool);
  const o = mix(rng, p.p, p.wrong, nOpts(level));
  return {
    prompt: T(`Mehrzahl von «${p.s}»?`, `Plurale di «${p.s}»?`, `Plural of «${p.s}»?`), say: sayDe(`Was ist die Mehrzahl von ${p.s}? Ein ${p.s}, zwei?`),
    pic: { kind: "big", text: `1 ${p.s}  ➜  2 ❓` }, ...o,
    hint: T("Sag: ein …, zwei … Was klingt richtig?", "Dì: un …, due … Che cosa suona giusto?", "Say: one …, two … What sounds right?"),
    solution: same(`${p.s} – ${p.p}`), params: { sg: p.s, pl: p.p },
  };
});

// ---- Richtig schreiben ----
export const schreibweise = (grade: number): Def => {
  const list = grade === 2 ? D.SPELL2 : grade === 3 ? D.SPELL3 : D.SPELL4;
  return deDef(grade, "Richtig schreiben", "Scrivere correttamente", "schreibweise", (level, rng) => {
    const s = pickOne(rng, list.filter((x) => x.lv <= level));
    const o = mix(rng, s.ok, s.bad, 3);
    return {
      prompt: T("Welches Wort ist richtig geschrieben?", "Quale parola è scritta bene?", "Which word is spelled correctly?"),
      say: sayDe(`Welches Wort ist richtig geschrieben? ${s.ok}.`), ...o,
      hint: T("Schau jeden Buchstaben genau an. Wie sprichst du das Wort?", "Guarda bene ogni lettera. Come pronunci la parola?", "Look at each letter. How do you say the word?"),
      solution: same(s.ok), params: { word: s.ok },
    };
  });
};

// ---- Groß- und Kleinschreibung ----
export const grossKlein = (grade: number): Def => deDef(grade, "Groß und klein", "Maiuscole e minuscole", "gross_klein", (level, rng) => {
  const tokens = pickOne(rng, D.CAP_SENTENCES);
  const first = (s: string) => s[0].toUpperCase() + s.slice(1);
  const low = (s: string) => s[0].toLowerCase() + s.slice(1);
  const words = tokens.map(([w]) => w);
  const render = (ws: string[]) => ws.join(" ") + ".";
  const right = render(words);
  const wrong = new Set<string>();
  wrong.add(render(words.map((w, i) => (i === 0 ? low(w) : w))));
  tokens.forEach(([w, noun], i) => {
    if (i === 0) return;
    wrong.add(render(words.map((x, j) => (j === i ? (noun ? low(w) : first(w)) : x))));
  });
  wrong.delete(right);
  const o = mix(rng, right, [...wrong], nOpts(level));
  return {
    prompt: T("Welcher Satz ist richtig geschrieben?", "Quale frase è scritta bene?", "Which sentence is written correctly?"), say: sayDe("Welcher Satz ist richtig geschrieben?"), ...o,
    hint: T("Satzanfang und Nomen schreibt man groß.", "Inizio frase e nomi si scrivono con la maiuscola.", "Sentence starts and nouns get a capital letter."),
    solution: same(right), params: { s: right },
  };
});

// ---- Satzzeichen ----
export const satzzeichen = (grade: number): Def => deDef(grade, "Satzzeichen", "Segni di punteggiatura", "satzzeichen", (level, rng) => {
  const isQ = rng() < 0.5;
  const s = pickOne(rng, isQ ? D.QUESTIONS : D.STATEMENTS);
  const base = s.slice(0, -1);
  const right = isQ ? "?" : ".";
  const extra = level === 1 ? [] : level === 2 ? [","] : [",", ":"];
  const o = mix(rng, right, [isQ ? "." : "?", ...extra], 2 + extra.length);
  return {
    prompt: T("Welches Zeichen steht am Ende?", "Quale segno va alla fine?", "Which sign goes at the end?"), say: sayDe(`${base}. Welches Zeichen steht am Ende?`),
    pic: { kind: "big", text: `${base} ❓` }, ...o,
    hint: T("Wird etwas gefragt oder erzählt?", "Si chiede qualcosa o si racconta?", "Is it a question or a statement?"),
    solution: same(s), params: { s },
  };
});

// ---- Silben trennen ----
export const silbenTrennen = (grade: number): Def => deDef(grade, "Silben trennen", "Dividere in sillabe", "silben_trennen", (level, rng) => {
  const pool = D.SYLLABLES.slice(0, level === 1 ? 12 : level === 2 ? 20 : D.SYLLABLES.length);
  const s = pickOne(rng, pool);
  const o = mix(rng, s.ok, s.bad, 3);
  return {
    prompt: T(`Wie trennt man «${s.w}»?`, `Come si divide «${s.w}»?`, `How do you split «${s.w}»?`), say: sayDe(`${s.w}. Wie trennt man ${s.w} in Silben?`), ...o,
    hint: T("Klatsche das Wort in Silben.", "Batti le mani sulle sillabe.", "Clap the syllables."),
    solution: same(s.ok), params: { word: s.w },
  };
});

// ---- ie oder ei ----
export const ieEi = (grade: number): Def => deDef(grade, "ie oder ei", "ie o ei", "ie_ei", (level, rng) => {
  const x = pickOne(rng, D.IE_EI);
  const options = level === 1 ? ["ie", "ei"] : level === 2 ? ["ie", "ei", "eu"] : ["ie", "ei", "eu", "ai"];
  return {
    prompt: T("Welcher Laut fehlt?", "Quale suono manca?", "Which sound is missing?"), say: sayDe(`${x.w}. Welcher Laut fehlt?`),
    pic: { kind: "big", text: `${x.pre}__${x.post}` }, options, answer: options.indexOf(x.ans),
    hint: T("Sprich das Wort deutlich. Hörst du ie oder ei?", "Pronuncia bene la parola: senti ie o ei?", "Say the word clearly."),
    solution: same(x.w), params: { word: x.w },
  };
});

// ---- Gegenteile ----
export const gegenteil = (grade: number): Def => deDef(grade, "Gegenteile", "Contrari", "gegenteil", (level, rng) => {
  const pool = grade === 2 ? D.OPPOSITES.slice(0, 12) : D.OPPOSITES;
  const [a, b] = pickOne(rng, pool);
  const [w, right] = rng() < 0.5 ? [a, b] : [b, a];
  const wrongs = D.OPPOSITES.filter(([x, y]) => x !== a && y !== a).flatMap(([x, y]) => [x, y]).filter((x) => x !== w && x !== right);
  const o = mix(rng, right, wrongs, nOpts(level));
  return {
    prompt: T(`Was ist das Gegenteil von «${w}»?`, `Qual è il contrario di «${w}»?`, `What is the opposite of «${w}»?`), say: sayDe(`Was ist das Gegenteil von ${w}?`), ...o,
    hint: T("Das Gegenteil passt gar nicht zum Wort.", "Il contrario è l'opposto della parola.", "The opposite is the other extreme."),
    solution: same(`${w} ↔ ${right}`), params: { word: w, opposite: right },
  };
});

// ---- Oberbegriffe ----
const CAT_EASY = ["Tiere", "Obst", "Möbel", "Fahrzeuge", "Kleidung", "Spielzeug", "Körperteile", "Getränke"];
export const oberbegriff = (grade: number): Def => deDef(grade, "Oberbegriffe", "Categorie", "oberbegriff", (level, rng) => {
  const names = grade === 2 ? CAT_EASY : Object.keys(D.CATEGORIES);
  const cat = pickOne(rng, names);
  const items = sample(rng, D.CATEGORIES[cat], 3);
  const o = mix(rng, cat, names, nOpts(level));
  return {
    prompt: T("Welcher Oberbegriff passt?", "Quale categoria va bene?", "Which group fits?"), say: sayDe(`${items.join(", ")}. Welcher Oberbegriff passt?`),
    pic: { kind: "big", text: items.join(" · ") }, ...o,
    hint: T("Was haben alle drei Wörter gemeinsam?", "Che cosa hanno in comune le tre parole?", "What do the three words have in common?"),
    solution: same(`${items.join(", ")} → ${cat}`), params: { cat, items: items.join(",") },
  };
});

// ---- Wortfamilien ----
export const wortfamilie = (grade: number): Def => deDef(grade, "Wortfamilien", "Famiglie di parole", "wortfamilie", (level, rng) => {
  const f = pickOne(rng, D.FAMILIES);
  const right = pickOne(rng, f.members);
  const o = mix(rng, right, f.decoys, nOpts(level));
  return {
    prompt: T(`Was gehört zur Familie «${f.stem}»?`, `Che cosa fa parte della famiglia «${f.stem}»?`, `Which belongs to the family «${f.stem}»?`), say: sayDe(`Welches Wort gehört zur Wortfamilie ${f.stem}?`), ...o,
    hint: T("Wörter einer Familie haben denselben Wortstamm.", "Le parole di una famiglia hanno la stessa radice.", "Words in a family share a stem."),
    solution: same(`${f.stem}: ${right}`), params: { stem: f.stem, word: right },
  };
});

// ---- Zusammengesetzte Nomen ----
export const zusammen = (grade: number): Def => deDef(grade, "Zusammengesetzte Nomen", "Nomi composti", "zusammen", (level, rng) => {
  const c = pickOne(rng, D.COMPOUNDS);
  const lower = c.whole[0].toLowerCase() + c.whole.slice(1);
  const o = mix(rng, c.whole, [`${c.a} ${c.b}`, lower, `${c.a}-${c.b}`], nOpts(level));
  return {
    prompt: T(`${c.a} + ${c.b} = ?`, `${c.a} + ${c.b} = ?`, `${c.a} + ${c.b} = ?`), say: sayDe(`${c.a} und ${c.b}. Wie schreibt man das zusammengesetzte Nomen richtig?`), ...o,
    hint: T("Zusammengesetzte Nomen schreibt man zusammen und groß.", "I nomi composti si scrivono attaccati e con la maiuscola.", "Compound nouns are written together with a capital."),
    solution: same(c.whole), params: { a: c.a, b: c.b },
  };
});
export const zusammenArtikel = (grade: number): Def => deDef(grade, "Artikel bei zusammengesetzten Nomen", "Articolo dei nomi composti", "zusammen_artikel", (_level, rng) => {
  const c = pickOne(rng, D.COMPOUNDS);
  const opts = ["der", "die", "das"];
  return {
    prompt: T("der, die oder das?", "der, die o das?", "der, die or das?"), say: sayDe(`${c.whole}. Der, die oder das?`),
    pic: { kind: "big", text: c.whole }, options: opts, answer: opts.indexOf(c.art),
    hint: T("Das letzte Wort bestimmt den Artikel.", "L'ultima parola decide l'articolo.", "The last word decides the article."),
    solution: same(`${c.art} ${c.whole}`), params: { word: c.whole, art: c.art },
  };
});

// ---- Zeitformen ----
const TENSE_NAMES = { pres: "Präsens", praet: "Präteritum", perf: "Perfekt", fut: "Futur" } as const;
export const verbZeit = (grade: number): Def => deDef(grade, "Zeitformen", "Tempi verbali", "zeit", (level, rng) => {
  const row = pickOne(rng, D.TENSES);
  const simple = grade === 3 && level === 1;
  const kinds = simple || grade === 4 ? (["pres", "praet", "perf", "fut"] as const) : level === 2 ? (["pres", "praet", "perf"] as const) : (["pres", "praet", "perf", "fut"] as const);
  const kind = pickOne(rng, simple ? (["pres", "praet", "perf", "fut"] as const) : kinds);
  let names: string[], right: string;
  if (simple) { names = ["Gegenwart", "Vergangenheit", "Zukunft"]; right = kind === "pres" ? "Gegenwart" : kind === "fut" ? "Zukunft" : "Vergangenheit"; }
  else { names = kinds.map((k) => TENSE_NAMES[k]); right = TENSE_NAMES[kind]; }
  return {
    prompt: T("Welche Zeitform ist das?", "Che tempo verbale è?", "Which tense is it?"), say: sayDe(`${row[kind]} Welche Zeitform ist das?`),
    pic: { kind: "big", text: row[kind] }, options: names, answer: names.indexOf(right),
    hint: T("Passiert es jetzt, ist es schon passiert oder passiert es später?", "Succede adesso, è già successo o succederà dopo?", "Is it happening now, in the past or later?"),
    solution: same(right), params: { s: row[kind], kind },
  };
});

// ---- Starke Verben ----
export const starkeVerben = (grade: number): Def => deDef(grade, "Verbformen", "Forme dei verbi", "verbformen", (level, rng) => {
  const v = pickOne(rng, level === 1 ? D.STRONG.slice(0, 6) : D.STRONG);
  const part = level === 3 && rng() < 0.7;
  const right = part ? v.partizip : v.praet;
  const o = mix(rng, right, part ? v.wrongPart : v.wrongP, nOpts(level));
  return {
    prompt: part ? T(`Partizip von «${v.inf}»?`, `Participio di «${v.inf}»?`, `Participle of «${v.inf}»?`) : T(`Gestern: er ... («${v.inf}»)`, `Ieri: er ... («${v.inf}»)`, `Yesterday: er ... («${v.inf}»)`),
    say: sayDe(part ? `Er hat oder ist ... ${v.inf}. Wie heißt das Partizip?` : `Heute ${v.inf} er. Gestern ... er. Wie heißt die Form?`), ...o,
    hint: T("Sprich den Satz: Gestern … er. / Er hat … .", "Dì la frase ad alta voce.", "Say the sentence out loud."),
    solution: same(`${v.inf} → ${right}`), params: { inf: v.inf, part: part ? 1 : 0 },
  };
});

// ---- Steigern ----
export const steigern = (grade: number): Def => deDef(grade, "Steigern", "Gradi dell'aggettivo", "steigern", (level, rng) => {
  const pool = D.COMPARATIVES.filter((c) => (grade === 3 ? c.lv <= Math.min(level, 2) : c.lv >= Math.max(1, level - 1)));
  const c = pickOne(rng, pool);
  const sup = (level >= 2 || grade === 4) && rng() < 0.5;
  const right = sup ? `am ${c.sup}` : c.comp;
  // forme sbagliate: non-parole o forme chiaramente non comparative (nessuna è una forma declinata valida)
  const wrongs = sup ? [`am ${c.comp}`, `am ${c.comp}sten`, `am ${c.pos}sten`, `am meisten ${c.pos}`, `am ${c.pos}esten`] : [`mehr ${c.pos}`, `${c.pos}erer`, `${c.pos}st`, `am ${c.comp}`];
  const o = mix(rng, right, wrongs.filter((x) => x !== right), nOpts(level));
  return {
    prompt: sup ? T(`${c.pos} – ${c.comp} – am ❓`, `${c.pos} – ${c.comp} – am ❓`, `${c.pos} – ${c.comp} – am ❓`) : T(`${c.pos} – ❓`, `${c.pos} – ❓`, `${c.pos} – ❓`),
    say: sayDe(sup ? `${c.pos}, ${c.comp}, am wie?` : `${c.pos}, und noch mehr?`), ...o,
    hint: T("Vergleiche: Das ist … Das ist noch … Das ist am … .", "Confronta: è …, è ancora …, è il più … .", "Compare: this is … this is more … this is the most … ."),
    solution: same(`${c.pos} – ${c.comp} – am ${c.sup}`), params: { pos: c.pos, sup: sup ? 1 : 0 },
  };
});

// ---- Satzarten ----
export const satzart = (grade: number): Def => deDef(grade, "Satzarten", "Tipi di frase", "satzart", (level, rng) => {
  const kind = pickOne(rng, ["Aussagesatz", "Fragesatz", "Aufforderungssatz"] as const);
  const s = pickOne(rng, kind === "Aussagesatz" ? D.STATEMENTS : kind === "Fragesatz" ? D.QUESTIONS : D.COMMANDS);
  const names = ["Aussagesatz", "Fragesatz", "Aufforderungssatz"];
  void level;
  return {
    prompt: T("Welche Satzart ist das?", "Che tipo di frase è?", "Which kind of sentence is it?"), say: sayDe(`${s} Welche Satzart ist das?`),
    pic: { kind: "big", text: s }, options: names, answer: names.indexOf(kind),
    hint: T("Erzählt, fragt oder fordert der Satz auf?", "La frase racconta, chiede o invita a fare qualcosa?", "Does it tell, ask or give an order?"),
    solution: same(kind), params: { s },
  };
});

// ---- Subjekt ----
export const subjekt = (grade: number): Def => deDef(grade, "Wer oder was?", "Chi o che cosa?", "subjekt", (level, rng) => {
  const [s, subj, w1, w2] = pickOne(rng, D.SUBJECTS);
  const o = mix(rng, subj, [w1, w2], 3);
  void level;
  return {
    prompt: T("Wer oder was? Finde das Subjekt.", "Chi o che cosa? Trova il soggetto.", "Who or what? Find the subject."), say: sayDe(`${s} Wer oder was? Finde das Subjekt.`),
    pic: { kind: "big", text: s }, ...o,
    hint: T("Frage: Wer oder was …? (zum Beispiel: Wer fängt?)", "Domanda: Wer oder was …? Chi fa l'azione?", "Ask: who or what …?"),
    solution: same(subj), params: { s },
  };
});

// ---- Lesen ----
export const lesen = (grade: number, pool: readonly Reading[]): Def => deDef(grade, "Lesen und verstehen", "Leggere e capire", "lesen", (level, rng) => readingSpec(rng, level, pool));

void shuffleArr;
