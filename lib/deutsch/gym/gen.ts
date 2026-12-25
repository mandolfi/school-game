// Costruttori di esercizi di Deutsch a partire dai dati curati (lib/deutsch/*.ts).
import {
  STEIGERUNG, GEGENTEILE, FELDER, VERBFELDER, GENUS, PLURAL, KOMPOSITA, komposit, KOMMA, REDE, SATZGLIEDER, ROLE_LABEL, ROLE_Q, sentenceOf,
  TENSE_POOL, VERBS, tenseForm, weakPrat, weakPart, type Role, type Tense, type Verb,
} from "./grammatik.ts";
import { KONJ, KONJ_LEVEL, PASSIV, REDE_PHRASES, REIMGRUPPEN, REIM_POOL } from "./grammatik2.ts";
import {
  choice, def, labelDef, pick, tr, umlautLast, withStem, type ExerciseDef, type ExerciseLevel, type LabelItem, type Lv,
} from "./util.ts";
import { shuffleArr } from "../../math5/math.ts";

const poolFor = <T extends { lvl: Lv }>(all: T[], level: Lv): T[] => {
  const p = all.filter((i) => i.lvl === level);
  return p.length ? p : all;
};
type Def = ExerciseDef<ExerciseLevel>;
export const BLOCK = {
  spell: "deutsch.sprache.rechtschreibung", gram: "deutsch.sprache.grammatik", word: "deutsch.sprache.wortschatz",
  punct: "deutsch.sprache.zeichensetzung", read: "deutsch.lesen",
} as const;

// ---------------------------------------------------------------- Groß-/Kleinschreibung
export const CAPS: { lvl: Lv; s: string }[] = [
  { lvl: 1, s: "Der [Hund] spielt mit dem [Ball] im [Garten]." }, { lvl: 1, s: "Die [Katze] trinkt [Milch]." },
  { lvl: 1, s: "Mein [Bruder] liest ein [Buch]." }, { lvl: 1, s: "Im [Sommer] fahren wir ans [Meer]." },
  { lvl: 1, s: "Die [Kinder] singen ein [Lied]." }, { lvl: 1, s: "Lena schenkt ihrer [Mutter] eine [Blume]." },
  { lvl: 2, s: "Das [Schwimmen] macht mir viel [Spaß]." }, { lvl: 2, s: "Beim [Lesen] vergesse ich die [Zeit]." },
  { lvl: 2, s: "Zum [Essen] gibt es [Nudeln]." }, { lvl: 2, s: "Das [Lachen] der [Kinder] war weit zu hören." },
  { lvl: 2, s: "Ich mag das [Rennen] auf dem [Schulhof]." }, { lvl: 2, s: "Das [Singen] im [Chor] macht [Freude]." },
  { lvl: 3, s: "Das [Schöne] an diesem [Tag] war die [Ruhe]." }, { lvl: 3, s: "Er wünscht dir alles [Gute] zum [Geburtstag]." },
  { lvl: 3, s: "Ich habe nichts [Neues] gehört." }, { lvl: 3, s: "Wir hören [Gutes] von dir." },
  { lvl: 3, s: "Zum [Glück] ist nichts [Schlimmes] passiert." }, { lvl: 3, s: "Heute [Abend] besuche ich [Oma]." },
  { lvl: 3, s: "Am [Montag] gehen wir morgens zur [Schule]." },
  { lvl: 1, s: "Der [Vogel] baut ein [Nest] im [Baum]." }, { lvl: 1, s: "Unsere [Lehrerin] erzählt eine [Geschichte]." },
  { lvl: 2, s: "Beim [Kochen] hört [Papa] gern [Musik]." }, { lvl: 2, s: "Das [Tanzen] bringt allen viel [Freude]." },
  { lvl: 3, s: "Er hat etwas [Wichtiges] vergessen." }, { lvl: 3, s: "Am [Abend] gibt es viel [Leckeres]." },
];
export function capsVariants(s: string): { correct: string; wrong: string[] } {
  const toks = s.split(" ");
  const noun = (t: string) => /^\[[^\]]+\][.,!?]*$/.test(t);
  const clean = toks.map((t) => t.replace(/[[\]]/g, ""));
  const wrong: string[] = [];
  toks.forEach((t, i) => {
    const c = clean[i];
    if (noun(t) && /^\p{Lu}/u.test(c)) wrong.push(clean.map((x, j) => (j === i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(" "));
    if (!noun(t) && i > 0 && /^\p{Ll}/u.test(c)) wrong.push(clean.map((x, j) => (j === i ? x.charAt(0).toUpperCase() + x.slice(1) : x)).join(" "));
  });
  return { correct: clean.join(" "), wrong };
}
export const capsDef = (type: string, items: { lvl: Lv; s: string }[]): Def =>
  def(type, BLOCK.spell, tr("Groß- und Kleinschreibung", "Maiuscole e minuscole", "Capital and small letters"), (level, rng) => {
    const src = poolFor(items, level);
    const it = src[Math.floor(rng() * src.length)];
    const v = capsVariants(it.s);
    return choice({
      type, block: BLOCK.spell, level,
      prompt: tr("Welcher Satz ist richtig geschrieben?", "Quale frase è scritta correttamente?", "Which sentence is spelled correctly?"),
      correct: v.correct, wrong: v.wrong,
      hint: tr("Nomen und Nominalisierungen schreibt man groß, alle anderen Wörter klein (außer am Satzanfang).", "I nomi e le parole usate come nomi si scrivono con la maiuscola, le altre parole con la minuscola (tranne a inizio frase).", "Nouns and nominalised words take a capital letter, other words do not (except at the start of a sentence)."),
      params: { item: items.indexOf(it) },
    }, rng);
  });

// ---------------------------------------------------------------- Verbi
const INTRANS = ["gehen", "laufen", "singen", "schwimmen", "schlafen", "essen", "trinken", "fahren", "kommen", "sehen", "lesen", "schreiben", "sprechen", "helfen", "bleiben", "springen", "fliegen", "rufen", "fallen", "lachen", "spielen", "tanzen", "wohnen", "lernen"];
const TENSE_VERBS = VERBS.filter((v) => INTRANS.includes(v.inf));
const SUBJECTS = ["Lena", "Der Hund", "Mein Bruder", "Die Katze", "Der Vogel", "Anna"];

/** Welche Zeitform? – frase con soggetto + forma verbale. */
export const tenseIdDef = (type: string, pool: Record<Lv, Tense[]> = TENSE_POOL): Def =>
  def(type, BLOCK.gram, tr("Zeitformen erkennen", "Riconoscere i tempi verbali", "Recognising tenses"), (level, rng) => {
    const tense = pick(rng, pool[level]);
    const v = pick(rng, TENSE_VERBS);
    const stem = `${pick(rng, SUBJECTS)} ${tenseForm(v, tense)}.`;
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("In welcher Zeitform steht der Satz?", "In quale tempo è la frase?", "Which tense is the sentence in?"), stem),
      correct: tense, wrong: pool[level].filter((x) => x !== tense),
      hint: tr("Präteritum: ein Wort (ging). Perfekt: hat/ist + Partizip II. Plusquamperfekt: hatte/war + Partizip II. Futur I: wird + Infinitiv.", "Präteritum: una parola (ging). Perfekt: hat/ist + participio II. Plusquamperfekt: hatte/war + participio II. Futur I: wird + infinito.", "Präteritum: one word (ging). Perfekt: hat/ist + past participle. Plusquamperfekt: hatte/war + past participle. Futur I: wird + infinitive."),
      params: { verb: v.inf, tense },
    }, rng);
  });

/** Präteritum oder Perfekt bilden. */
export const verbFormDef = (type: string, kind: "prat" | "perfekt"): Def =>
  def(type, BLOCK.gram, kind === "prat" ? tr("Präteritum bilden", "Formare il Präteritum", "Forming the Präteritum") : tr("Perfekt bilden", "Formare il Perfekt", "Forming the Perfekt"), (level, rng) => {
    const pool = level === 1 ? VERBS.filter((v) => !v.strong || ["gehen", "kommen", "singen", "essen", "trinken", "sehen"].includes(v.inf)) : level === 2 ? VERBS : VERBS.filter((v) => v.strong);
    const v = pick(rng, pool);
    const subj = pick(rng, SUBJECTS);
    if (kind === "prat") {
      const correct = v.prat;
      const wrong = [v.er, v.part, weakPrat(v), stemOf(v), `${v.aux} ${v.part}`].filter((x) => x !== correct);
      return choice({
        type, block: BLOCK.gram, level,
        prompt: withStem(tr("Wie heißt das Präteritum?", "Qual è il Präteritum?", "What is the Präteritum?"), `${subj} … (${v.inf})`),
        correct, wrong, hint: tr("Starke Verben ändern den Vokal (gehen → ging), schwache Verben bekommen -te (spielen → spielte).", "I verbi forti cambiano vocale (gehen → ging), i verbi deboli prendono -te (spielen → spielte).", "Strong verbs change the vowel (gehen → ging), weak verbs add -te (spielen → spielte)."),
        params: { verb: v.inf },
      }, rng);
    }
    const correct = `${v.aux} ${v.part}`;
    const other = v.aux === "hat" ? "ist" : "hat";
    const wrong = [`${other} ${v.part}`, `${v.aux} ${weakPart(v)}`, `${v.aux} ge${v.inf}`, `${v.aux} ${v.prat}`].filter((x) => x !== correct);
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("Wie heißt das Perfekt?", "Qual è il Perfekt?", "What is the Perfekt?"), `${subj} … (${v.inf})`),
      correct, wrong, hint: tr("Perfekt = hat oder ist + Partizip II. Verben der Bewegung und der Zustandsänderung bilden es mit «ist».", "Perfekt = hat o ist + participio II. I verbi di movimento e di cambiamento di stato usano «ist».", "Perfekt = hat or ist + past participle. Verbs of motion and change of state use «ist»."),
      params: { verb: v.inf },
    }, rng);
  });
const stemOf = (v: Verb) => v.inf.replace(/e?n$/, "");

/** Präsens 2. Person (du …): cambio di vocale e desinenza. */
export const duFormDef = (type: string): Def =>
  def(type, BLOCK.gram, tr("Präsens: du-Form", "Presente: forma con «du»", "Present tense: du-form"), (level, rng) => {
    const regular = (v: Verb) => [stemOf(v) + "st", stemOf(v) + "est", stemOf(v) + "t"].includes(v.du);
    const pool = level === 1 ? VERBS.filter(regular) : level === 2 ? VERBS : VERBS.filter((v) => !regular(v));
    const v = pick(rng, pool);
    const base = stemOf(v);
    const wrong = [/[sßxz]$/.test(base) ? base + "t" : base + "st", v.er, base + "t", base + "e", base + "est"].filter((x) => x !== v.du);
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("Wie heißt die richtige Form?", "Qual è la forma corretta?", "Which form is correct?"), `du … (${v.inf})`),
      correct: v.du, wrong, hint: tr("Manche Verben ändern in der du- und er-Form den Vokal: fahren → du fährst, lesen → du liest.", "Alcuni verbi cambiano vocale alla forma «du» e «er»: fahren → du fährst, lesen → du liest.", "Some verbs change the vowel in the du- and er-form: fahren → du fährst, lesen → du liest."),
      params: { verb: v.inf },
    }, rng);
  });

// ---------------------------------------------------------------- Nomen
export const pluralDef = (type: string, minLvl: Lv = 1): Def =>
  def(type, BLOCK.gram, tr("Mehrzahl bilden", "Formare il plurale", "Forming the plural"), (level, rng) => {
    const src = PLURAL.filter((p) => p.lvl >= minLvl && p.lvl === level);
    const it = pick(rng, src.length ? src : PLURAL);
    const alsoValid = new Set(["Muttern"]);
    const sg = it.sg, um = umlautLast(sg);
    const cands = /e$/.test(sg) ? [sg + "s", sg + "r", um + "n", sg + "nen"]
      : /(er|el|en)$/.test(sg) ? [sg + "s", sg + "n", sg + "e", um, um + "n"]
        : [sg + "e", sg + "en", sg + "er", sg + "s", sg + "n", um + "e", um + "er", um];
    const wrong = cands.filter((c) => c !== it.pl && c !== sg && !alsoValid.has(c));
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("Wie heißt die Mehrzahl (Nominativ Plural)?", "Qual è il plurale (nominativo plurale)?", "What is the plural (nominative)?"), `Einzahl: ${it.sg}`),
      correct: it.pl, wrong, hint: tr("Sprich das Wort in einem Satz: «Das sind viele …». Achte auf Umlaute.", "Dì la parola in una frase: «Das sind viele …». Attenzione alle dieresi.", "Say it in a sentence: «Das sind viele …». Watch for umlauts."),
      params: { sg: it.sg },
    }, rng);
  });

export const genusDef = (type: string): Def => {
  const items: LabelItem[] = GENUS.map((g) => ({ lvl: g.lvl, stem: g.n, label: g.art }));
  return labelDef(type, BLOCK.gram, tr("Artikel und Geschlecht", "Articolo e genere", "Articles and gender"),
    tr("Welcher Artikel passt zum Nomen?", "Quale articolo va col nome?", "Which article goes with the noun?"),
    tr("Endungen helfen: -ung, -heit, -keit sind weiblich (die); -chen ist sächlich (das).", "I suffissi aiutano: -ung, -heit, -keit sono femminili (die); -chen è neutro (das).", "Endings help: -ung, -heit, -keit are feminine (die); -chen is neuter (das)."),
    items, ["der", "die", "das"]);
};

export const steigerungDef = (type: string): Def =>
  def(type, BLOCK.gram, tr("Steigerung der Adjektive", "Gradi dell'aggettivo", "Comparison of adjectives"), (level, rng) => {
    const it = pick(rng, poolFor(STEIGERUNG, level));
    const sup = level >= 2 && rng() < 0.5;
    const correct = sup ? it.sup : it.komp;
    const wrong = sup
      ? [`am ${it.pos}sten`, `am ${it.pos}esten`, `am ${umlautLast(it.pos)}sten`, `am ${umlautLast(it.pos)}esten`, it.komp, `am ${it.pos}er`]
      : [it.pos + "er", umlautLast(it.pos) + "er", `mehr ${it.pos}`, it.sup, it.pos + "st"];
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("Wie heißt die Steigerungsform?", "Qual è il grado richiesto?", "Which comparison form is right?"), `${sup ? "Superlativ" : "Komparativ"} von «${it.pos}»`),
      correct, wrong: wrong.filter((w) => w !== correct), hint: tr("Komparativ: -er (oft mit Umlaut). Superlativ: am …-sten. Unregelmäßig: gut – besser – am besten.", "Comparativo: -er (spesso con dieresi). Superlativo: am …-sten. Irregolari: gut – besser – am besten.", "Comparative: -er (often with umlaut). Superlative: am …-sten. Irregular: gut – besser – am besten."),
      params: { pos: it.pos, sup: sup ? 1 : 0 },
    }, rng);
  });

export const kompositaArtikelDef = (type: string): Def =>
  labelDef(type, BLOCK.word, tr("Zusammengesetzte Nomen: Artikel", "Nomi composti: articolo", "Compound nouns: article"),
    tr("Welchen Artikel hat das zusammengesetzte Nomen?", "Quale articolo ha il nome composto?", "Which article does the compound noun take?"),
    tr("Das letzte Wort (Grundwort) bestimmt den Artikel: das Haus + die Tür → die Haustür.", "L'ultima parola (Grundwort) decide l'articolo: das Haus + die Tür → die Haustür.", "The last word (base word) decides the article: das Haus + die Tür → die Haustür."),
    KOMPOSITA.map((k) => ({ lvl: k.lvl, stem: komposit(k), label: k.art })), ["der", "die", "das"]);

export const kompositaGrundDef = (type: string): Def =>
  def(type, BLOCK.word, tr("Grundwort erkennen", "Riconoscere il Grundwort", "Finding the base word"), (level, rng) => {
    const k = pick(rng, poolFor(KOMPOSITA, level));
    const wrong = shuffleArr(KOMPOSITA.filter((x) => x.grund !== k.grund).map((x) => x.grund), rng);
    return choice({
      type, block: BLOCK.word, level,
      prompt: withStem(tr("Welches ist das Grundwort (der Wortteil, der sagt, WAS es ist)?", "Qual è il Grundwort (la parte che dice COS'È)?", "Which is the base word (the part that says WHAT it is)?"), komposit(k)),
      correct: k.grund, wrong: [...new Set(wrong)], hint: tr("Das Grundwort steht hinten: Ein Apfelbaum ist ein Baum, kein Apfel.", "Il Grundwort sta alla fine: un Apfelbaum è un albero, non una mela.", "The base word comes last: an Apfelbaum is a tree, not an apple."),
      params: { k: komposit(k) },
    }, rng);
  });

// ---------------------------------------------------------------- Wortschatz
const fieldNames = Object.keys(FELDER);
const verbFieldNames = Object.keys(VERBFELDER);
export const aussenseiterDef = (type: string): Def =>
  def(type, BLOCK.word, tr("Welches Wort passt nicht?", "Quale parola non c'entra?", "Odd one out"), (level, rng) => {
    const useVerbs = level === 3;
    const names = useVerbs ? verbFieldNames : level === 1 ? fieldNames.slice(0, 8) : fieldNames;
    const table: Record<string, string[]> = useVerbs ? VERBFELDER : FELDER;
    const [a, b] = shuffleArr(names, rng).slice(0, 2);
    const three = shuffleArr(table[a], rng).slice(0, 3);
    const odd = pick(rng, table[b]);
    const all = shuffleArr([...three, odd], rng);
    return choice({
      type, block: BLOCK.word, level,
      prompt: withStem(tr("Welches Wort gehört nicht in die Reihe?", "Quale parola non appartiene alla serie?", "Which word does not belong?"), all.join(" – ")),
      correct: odd, wrong: three, hint: tr("Suche den Oberbegriff für drei der vier Wörter.", "Cerca il termine generale che vale per tre delle quattro parole.", "Find the general term that fits three of the four words."),
      params: { a, b },
    }, rng);
  });

export const oberbegriffDef = (type: string): Def =>
  def(type, BLOCK.word, tr("Oberbegriffe", "Termini generali", "General terms"), (level, rng) => {
    const useVerbs = level === 3;
    const names = useVerbs ? verbFieldNames : level === 1 ? fieldNames.slice(0, 8) : fieldNames;
    const table: Record<string, string[]> = useVerbs ? VERBFELDER : FELDER;
    const [a, ...others] = shuffleArr(names, rng);
    const words = shuffleArr(table[a], rng).slice(0, 3);
    return choice({
      type, block: BLOCK.word, level,
      prompt: withStem(tr("Welcher Oberbegriff passt zu den Wörtern?", "Quale termine generale va con queste parole?", "Which general term fits these words?"), words.join(" – ")),
      correct: a, wrong: others, hint: tr("Überlege: Zu welcher Gruppe gehören alle drei Wörter?", "Pensa: a quale gruppo appartengono tutte e tre le parole?", "Think: which group do all three words belong to?"),
      params: { a },
    }, rng);
  });

const posClass = (w: string) => (/^\p{Lu}/u.test(w) ? "n" : /en$/.test(w) ? "v" : "a");
export const gegenteilDef = (type: string): Def =>
  def(type, BLOCK.word, tr("Gegenteile", "Contrari", "Opposites"), (level, rng) => {
    const it = pick(rng, poolFor(GEGENTEILE, level));
    const flip = rng() < 0.5;
    const [q, correct] = flip ? [it.b, it.a] : [it.a, it.b];
    const cls = posClass(correct);
    const wrong = GEGENTEILE.filter((g) => g.g !== it.g).flatMap((g) => [g.a, g.b]).filter((w) => posClass(w) === cls);
    return choice({
      type, block: BLOCK.word, level,
      prompt: withStem(tr("Was ist das Gegenteil?", "Qual è il contrario?", "What is the opposite?"), q),
      correct, wrong: [...new Set(wrong)], hint: tr("Das Gegenteil ist das Wort mit der entgegengesetzten Bedeutung.", "Il contrario è la parola con il significato opposto.", "The opposite is the word with the reverse meaning."),
      params: { q },
    }, rng);
  });

// ---------------------------------------------------------------- Zeichensetzung
export function commaVariants(s: string): string[] {
  const toks = s.split(" ");
  const out = new Set<string>();
  const has = (t: string) => t.endsWith(",");
  const idx = toks.map((t, i) => (has(t) ? i : -1)).filter((i) => i >= 0);
  const join = (a: string[]) => a.join(" ");
  out.add(join(toks.map((t) => t.replace(/,$/, ""))));
  if (idx.length >= 2) for (const i of idx) out.add(join(toks.map((t, k) => (k === i ? t.slice(0, -1) : t))));
  for (const i of idx) for (const d of [1, -1]) {
    const j = i + d;
    if (j < 0 || j >= toks.length - 1 || has(toks[j])) continue;
    out.add(join(toks.map((t, k) => (k === i ? t.slice(0, -1) : k === j ? t + "," : t))));
  }
  for (let j = 0; j < toks.length - 1; j++) if (!has(toks[j])) out.add(join(toks.map((t, k) => (k === j ? t + "," : t))));
  out.delete(s);
  return [...out];
}
export const kommaDef = (type: string, items: { lvl: Lv; s: string }[] = KOMMA): Def =>
  def(type, BLOCK.punct, tr("Kommasetzung", "Uso della virgola", "Commas"), (level, rng) => {
    const it = pick(rng, poolFor(items, level));
    return choice({
      type, block: BLOCK.punct, level,
      prompt: tr("Wo stehen die Kommas richtig?", "Dove sono messe correttamente le virgole?", "Where are the commas placed correctly?"),
      correct: it.s, wrong: commaVariants(it.s), hint: tr("Komma bei Aufzählungen (nicht vor «und»), vor Nebensätzen und zwischen Haupt- und Nebensatz.", "Virgola negli elenchi (non prima di «und»), prima delle subordinate e fra principale e subordinata.", "Comma in lists (not before «und»), before subordinate clauses and between main and subordinate clauses."),
      params: { s: items.indexOf(it) },
    }, rng);
  });

export const redeDef = (type: string, minLvl: Lv = 1): Def =>
  def(type, BLOCK.punct, tr("Wörtliche Rede", "Discorso diretto", "Direct speech"), (level, rng) => {
    const src = REDE.filter((r) => r.lvl >= minLvl);
    const it = pick(rng, poolFor(src, level));
    return choice({
      type, block: BLOCK.punct, level,
      prompt: tr("Welcher Satz ist richtig geschrieben?", "Quale frase è scritta correttamente?", "Which sentence is written correctly?"),
      correct: it.ok, wrong: it.bad, hint: tr("Vorangestellter Begleitsatz: Doppelpunkt. Nachgestellter Begleitsatz: Komma nach dem Schlusszeichen; ? und ! bleiben, der Punkt entfällt.", "Frase introduttiva prima: due punti. Dopo il discorso: virgola dopo le virgolette; ? e ! restano, il punto cade.", "Introducing clause first: colon. Clause after: comma after the closing mark; ? and ! stay, the full stop is dropped."),
      params: { s: REDE.indexOf(it) },
    }, rng);
  });

// ---------------------------------------------------------------- Satzglieder
const L1_LABEL: Record<Role, string> = { S: "Subjekt", P: "Prädikat", AO: "Objekt", DO: "Objekt", Ort: "adverbiale Bestimmung", Zeit: "adverbiale Bestimmung", Art: "adverbiale Bestimmung", Grund: "adverbiale Bestimmung" };
export const satzgliedDef = (type: string): Def =>
  def(type, BLOCK.gram, tr("Satzglieder bestimmen", "Riconoscere i complementi della frase", "Identifying sentence parts"), (level, rng) => {
    const parts = pick(rng, SATZGLIEDER);
    const target = Math.floor(rng() * parts.length);
    const role = parts[target][1];
    const stem = sentenceOf(parts, target);
    if (level === 1) {
      const pool = ["Subjekt", "Prädikat", "Objekt", "adverbiale Bestimmung"];
      return choice({
        type, block: BLOCK.gram, level,
        prompt: withStem(tr("Welches Satzglied ist markiert?", "Quale complemento è evidenziato?", "Which sentence part is marked?"), stem),
        correct: L1_LABEL[role], wrong: pool.filter((p) => p !== L1_LABEL[role]),
        hint: tr("Probe: Frage nach dem Subjekt mit «Wer oder was?». Das Prädikat ist das Verb. Objekte antworten auf «Wen?» oder «Wem?».", "Prova: il soggetto risponde a «Wer oder was?». Il predicato è il verbo. Gli oggetti rispondono a «Wen?» o «Wem?».", "Test: the subject answers «Wer oder was?». The predicate is the verb. Objects answer «Wen?» or «Wem?»."),
        params: { s: stem },
      }, rng);
    }
    if (level === 2) {
      return choice({
        type, block: BLOCK.gram, level,
        prompt: withStem(tr("Welches Satzglied ist markiert?", "Quale complemento è evidenziato?", "Which sentence part is marked?"), stem),
        correct: ROLE_LABEL[role], wrong: Object.values(ROLE_LABEL).filter((p) => p !== ROLE_LABEL[role]),
        hint: tr("Wo? Wann? Wie? Warum? fragt nach adverbialen Bestimmungen; Wen oder was? nach dem Akkusativobjekt; Wem? nach dem Dativobjekt.", "Wo? Wann? Wie? Warum? chiedono i complementi avverbiali; Wen oder was? l'oggetto accusativo; Wem? l'oggetto dativo.", "Wo? Wann? Wie? Warum? ask for adverbials; Wen oder was? for the accusative object; Wem? for the dative object."),
        params: { s: stem },
      }, rng);
    }
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("Mit welcher Frage ermittelt man das markierte Satzglied?", "Con quale domanda si trova il complemento evidenziato?", "Which question finds the marked sentence part?"), stem),
      correct: ROLE_Q[role], wrong: Object.values(ROLE_Q).filter((p) => p !== ROLE_Q[role]),
      hint: tr("Setze die Frage vor das Satzglied und prüfe, ob es die Antwort ist.", "Poni la domanda e controlla se il complemento è la risposta.", "Ask the question and check whether the sentence part is the answer."),
      params: { s: stem },
    }, rng);
  });

// ---------------------------------------------------------------- Passiv
export const passivErkennenDef = (type: string): Def =>
  def(type, BLOCK.gram, tr("Passiv erkennen", "Riconoscere il passivo", "Recognising the passive"), (level, rng) => {
    const it = pick(rng, poolFor(PASSIV, level));
    const others = shuffleArr(PASSIV.filter((p) => p !== it).map((p) => p.akt), rng);
    return choice({
      type, block: BLOCK.gram, level,
      prompt: tr("Welcher Satz steht im Passiv?", "Quale frase è al passivo?", "Which sentence is in the passive?"),
      correct: it.pas, wrong: [it.akt, ...others], hint: tr("Passiv = Form von «werden» + Partizip II. Wer etwas tut, steht mit «von» (Agens).", "Passivo = forma di «werden» + participio II. Chi agisce è introdotto da «von».", "Passive = form of «werden» + past participle. The doer appears with «von»."),
      params: { item: PASSIV.indexOf(it) },
    }, rng);
  });
export const passivUmformenDef = (type: string): Def =>
  def(type, BLOCK.gram, tr("Ins Passiv umformen", "Trasformare al passivo", "Changing to the passive"), (level, rng) => {
    const it = pick(rng, poolFor(PASSIV, level));
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("Welcher Satz ist die richtige Passivform?", "Quale frase è il passivo corretto?", "Which sentence is the correct passive?"), it.akt),
      correct: it.pas, wrong: [it.swap, it.tense, it.form], hint: tr("Das Akkusativobjekt wird Subjekt, das Subjekt wird zu «von …». Die Zeitform bleibt gleich.", "L'oggetto accusativo diventa soggetto, il soggetto diventa «von …». Il tempo resta uguale.", "The accusative object becomes the subject, the subject becomes «von …». The tense stays the same."),
      params: { item: PASSIV.indexOf(it) },
    }, rng);
  });

// ---------------------------------------------------------------- Konjunktiv
export const konjunktiv1Def = (type: string): Def =>
  def(type, BLOCK.gram, tr("Konjunktiv I", "Konjunktiv I", "Konjunktiv I"), (level, rng) => {
    const inf = pick(rng, KONJ_LEVEL[level]);
    const v = KONJ.find((k) => k.inf === inf)!;
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("Welche Form ist Konjunktiv I? (er/sie/es)", "Quale forma è Konjunktiv I? (er/sie/es)", "Which form is Konjunktiv I? (er/sie/es)"), `er/sie/es … (${v.inf})`),
      correct: v.k1, wrong: [v.ind, v.prat, v.k2], hint: tr("Konjunktiv I: Stamm des Infinitivs + -e (er gehe, er habe). Nur «sein» ist besonders: er sei.", "Konjunktiv I: radice dell'infinito + -e (er gehe, er habe). Solo «sein» è particolare: er sei.", "Konjunktiv I: infinitive stem + -e (er gehe, er habe). Only «sein» is special: er sei."),
      params: { verb: v.inf },
    }, rng);
  });
export const konjunktiv2Def = (type: string): Def =>
  def(type, BLOCK.gram, tr("Konjunktiv II", "Konjunktiv II", "Konjunktiv II"), (level, rng) => {
    const pool = KONJ_LEVEL[level].map((i) => KONJ.find((k) => k.inf === i)!).filter((k) => k.k2distinct);
    const v = pick(rng, pool.length ? pool : KONJ.filter((k) => k.k2distinct));
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("Welche Form ist Konjunktiv II? (er/sie/es)", "Quale forma è Konjunktiv II? (er/sie/es)", "Which form is Konjunktiv II? (er/sie/es)"), `er/sie/es … (${v.inf})`),
      correct: v.k2, wrong: [v.ind, v.prat, v.k1], hint: tr("Konjunktiv II: Präteritumstamm + Umlaut + -e (ging → ginge, war → wäre, hatte → hätte).", "Konjunktiv II: radice del Präteritum + dieresi + -e (ging → ginge, war → wäre, hatte → hätte).", "Konjunktiv II: preterite stem + umlaut + -e (ging → ginge, war → wäre, hatte → hätte)."),
      params: { verb: v.inf },
    }, rng);
  });
const SIE = ["Anna", "Lena", "Mia", "Julia"], ER = ["Max", "Tom", "Ben", "Paul"], SAGEN = ["sagt", "meint", "erzählt", "behauptet"];
export const indirekteRedeDef = (type: string): Def =>
  def(type, BLOCK.gram, tr("Indirekte Rede", "Discorso indiretto", "Indirect speech"), (level, rng) => {
    const ph = pick(rng, poolFor(REDE_PHRASES, level));
    const female = rng() < 0.5;
    const name = pick(rng, female ? SIE : ER);
    const pron = female ? "sie" : "er";
    const verb = pick(rng, SAGEN);
    const stem = `${name} ${verb}: „Ich ${ph.d}.“`;
    const ok = `${name} ${verb}, ${pron} ${ph.k1}.`;
    return choice({
      type, block: BLOCK.gram, level,
      prompt: withStem(tr("Wie lautet die indirekte Rede (Konjunktiv I)?", "Come suona il discorso indiretto (Konjunktiv I)?", "How does the indirect speech (Konjunktiv I) read?"), stem),
      correct: ok, wrong: [`${name} ${verb}, ${pron} ${ph.ind}.`, `${name} ${verb}, ${pron} ${ph.k2}.`, `${name} ${verb}, ich ${ph.k1}.`],
      hint: tr("Indirekte Rede: Pronomen anpassen und Konjunktiv I benutzen (Ich bin → sie sei).", "Discorso indiretto: adatta il pronome e usa il Konjunktiv I (Ich bin → sie sei).", "Indirect speech: adjust the pronoun and use Konjunktiv I (Ich bin → sie sei)."),
      params: { phrase: ph.d, name },
    }, rng);
  });

// ---------------------------------------------------------------- Reim
export const reimDef = (type: string): Def =>
  def(type, BLOCK.read, tr("Reimschema", "Schema di rime", "Rhyme scheme"), (level, rng) => {
    const pool = REIM_POOL[level];
    const scheme = pick(rng, pool);
    const groups = shuffleArr(REIMGRUPPEN, rng);
    const need = scheme.startsWith("Haufen") ? 4 : 2;
    const srcGroup = groups.find((g) => g.length >= need)!;
    const A = shuffleArr(srcGroup, rng);
    const B = shuffleArr(groups.find((g) => g !== srcGroup && g.length >= 2)!, rng);
    const lines = scheme.startsWith("Paar") ? [A[0], A[1], B[0], B[1]]
      : scheme.startsWith("Kreuz") ? [A[0], B[0], A[1], B[1]]
      : scheme.startsWith("umarmend") ? [A[0], B[0], B[1], A[1]]
      : [A[0], A[1], A[2], A[3]];
    return choice({
      type, block: BLOCK.read, level,
      prompt: withStem(tr("Die Verszeilen enden auf diese Wörter. Welches Reimschema ist das?", "I versi terminano con queste parole. Che schema di rime è?", "The lines end with these words. Which rhyme scheme is it?"), lines.map((w, i) => `${i + 1}. …${w}`).join("\n")),
      correct: scheme, wrong: pool.filter((p) => p !== scheme), hint: tr("Gleiche Buchstaben = Reim: aabb Paarreim, abab Kreuzreim, abba umarmender Reim, aaaa Haufenreim.", "Lettere uguali = rima: aabb a coppie, abab incrociata, abba abbracciata, aaaa a mucchio.", "Same letters = rhyme: aabb couplet, abab alternate, abba enclosed, aaaa monorhyme."),
      params: { scheme, lines: lines.join("|") },
    }, rng);
  });
export { KOMMA };
