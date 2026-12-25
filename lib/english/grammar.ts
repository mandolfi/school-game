// Esercizi di grammatica English: tutte le risposte sono scelte multiple con una sola forma corretta.
import { regularPast, V, type Verb } from "./verbs.ts";
import { ask, def, mcEn, pick, same, t, type ExerciseDef, type ExerciseLevel, type Lv, type Rng } from "./util.ts";

type K = "i" | "sg" | "pl";
interface Subj { t: string; m: string; k: K }
const S = (tt: string, k: K, m = tt): Subj => ({ t: tt, m, k });
const PRON: Subj[] = [S("I", "i"), S("He", "sg", "he"), S("She", "sg", "she"), S("We", "pl", "we"), S("They", "pl", "they"), S("You", "pl", "you")];
const NOUNS: Subj[] = [
  S("My brother", "sg", "my brother"), S("Anna", "sg"), S("The cat", "sg", "the cat"), S("Our teacher", "sg", "our teacher"), S("Tom", "sg"),
  S("My parents", "pl", "my parents"), S("The children", "pl", "the children"), S("Tom and Anna", "pl"), S("My friends", "pl", "my friends"),
];
const subj = (rng: Rng, level: Lv): Subj => pick(rng, level === 1 ? PRON : [...PRON, ...NOUNS]);
const be = (k: K) => (k === "i" ? "am" : k === "sg" ? "is" : "are");
const otherBe = (k: K) => (k === "sg" ? "are" : "is");
const have = (k: K) => (k === "sg" ? "has" : "have");
const otherHave = (k: K) => (k === "sg" ? "have" : "has");
const pres = (v: Verb, k: K) => (k === "sg" ? v.s : v.base);
const frames = <T extends { v: string }>(arr: readonly T[], level: Lv): T[] => {
  const f = arr.filter((x) => V[x.v].lv <= level);
  return f.length ? f : [...arr];
};
const fillIn = (s: string, w: string) => s.replace("___", w);
const dedupe = (a: string[]) => [...new Set(a)];

interface Cloze {
  type: string; block: string; level: Lv; sentence: string; correct: string; wrong: string[];
  instr?: [string, string, string]; hint: [string, string, string]; params: Record<string, string | number>;
}
function cloze(o: Cloze, rng: Rng) {
  const [de, it, en] = o.instr ?? ["Wähle die richtige Form.", "Scegli la forma corretta.", "Choose the correct form."];
  const full = fillIn(o.sentence, o.correct);
  return mcEn({
    type: o.type, block: o.block, level: o.level, params: o.params, tts: full, spoils: true,
    prompt: ask(de, it, en, o.sentence), correct: o.correct, wrong: dedupe(o.wrong),
    hint: t(...o.hint), solution: [same(full)],
  }, rng);
}

// ───────────── cornici di frasi (verbo + resto, con indicatore di tempo esplicito) ─────────────
const PRESENT_F = [
  ["play", "football every Saturday"], ["watch", "TV every evening"], ["study", "English every day"], ["go", "to school by bus every morning"],
  ["have", "breakfast at seven o'clock every day"], ["do", "homework every afternoon"], ["wash", "the dishes every evening"], ["read", "a book every night"],
  ["help", "in the garden every weekend"], ["carry", "heavy bags every Friday"], ["cook", "dinner every Sunday"], ["visit", "grandma every month"],
  ["drink", "milk every morning"], ["eat", "an apple every day"], ["write", "emails every week"], ["speak", "German at home every day"],
  ["sleep", "nine hours every night"], ["swim", "in the lake every summer"], ["run", "in the park every morning"], ["buy", "bread at the bakery every day"],
  ["take", "the bus to school every day"], ["make", "a cake every Sunday"], ["sing", "in the choir every Monday"], ["leave", "home at half past seven every day"],
  ["try", "new food every week"], ["start", "work at eight o'clock every day"],
].map(([v, rest]) => ({ v, rest }));
const PAST_F = [
  ["play", "football yesterday"], ["visit", "a museum last weekend"], ["watch", "a film last night"], ["go", "to the cinema last Saturday"],
  ["have", "a great time on holiday last summer"], ["see", "a rainbow yesterday afternoon"], ["eat", "pizza for dinner last night"], ["buy", "a new bike last month"],
  ["write", "a long letter two days ago"], ["take", "many photos on holiday last year"], ["make", "a cake for the party yesterday"], ["study", "for the test last week"],
  ["stop", "at the red light a minute ago"], ["plan", "a party last month"], ["carry", "the boxes into the house yesterday"], ["swim", "in the sea last summer"],
  ["meet", "an old friend in town yesterday"], ["lose", "the keys on Monday"], ["win", "the game last Saturday"], ["send", "a postcard from Rome last week"],
  ["forget", "the homework yesterday"], ["drink", "too much cola at the party last night"], ["sing", "a song at the school party last Friday"], ["sleep", "ten hours last night"],
  ["come", "home late yesterday"], ["bring", "a cake to school last week"], ["find", "a wallet in the street yesterday"], ["leave", "the house at eight this morning"],
  ["tell", "a funny story at dinner last night"], ["wear", "a red jacket yesterday"], ["ride", "his bike to school last Monday"], ["drive", "to the lake last Sunday"],
  ["fly", "to London two years ago"], ["break", "a window last week"], ["begin", "the lesson ten minutes ago"], ["choose", "a book from the library yesterday"],
].map(([v, rest]) => ({ v, rest }));
const PROG_F = [
  ["play", "computer games at the moment"], ["watch", "TV right now"], ["do", "homework now"], ["run", "to the bus stop right now"],
  ["swim", "in the pool at the moment"], ["cook", "dinner right now"], ["write", "an email at the moment"], ["sit", "on the sofa now"],
  ["make", "a sandwich right now"], ["study", "for the test at the moment"], ["dance", "in the living room right now"], ["eat", "lunch at the moment"],
  ["read", "a book now"], ["listen", "to music right now"], ["clean", "the kitchen at the moment"], ["sleep", "in the garden right now"],
].map(([v, rest]) => ({ v, rest }));
const QUEST_F = [
  ["play", "football"], ["watch", "TV"], ["study", "English"], ["eat", "fruit"], ["drink", "tea"], ["read", "comics"], ["help", "the teacher"], ["visit", "a museum"],
  ["cook", "dinner"], ["buy", "bread"], ["sing", "songs"], ["clean", "the kitchen"], ["open", "the window"], ["call", "a friend"], ["wash", "the car"], ["do", "homework"],
].map(([v, rest]) => ({ v, rest }));
const MODAL_F = [["swim", "very well"], ["play", "the guitar"], ["speak", "three languages"], ["help", "you"], ["cook", "dinner"], ["run", "very fast"], ["read", "this book"], ["sing", "beautiful songs"]].map(([v, rest]) => ({ v, rest }));

export function grammarDefs(grade: number): ExerciseDef<ExerciseLevel>[] {
  const p = `eng${grade}_`;
  const b = `E${grade}.2 Grammatik`;
  const list: ExerciseDef<ExerciseLevel>[] = [];
  const add = (name: string, de: string, it: string, en: string, gen: (level: Lv, rng: Rng, type: string) => ReturnType<typeof cloze>) =>
    list.push(def(`${p}${name}`, b, t(de, it, en), (level, rng) => gen(level, rng, `${p}${name}`)));

  // ───── tutte le classi ─────
  add("present_simple", "Simple Present", "Simple present", "Simple present", (level, rng, type) => {
    const f = pick(rng, frames(PRESENT_F, level)); const v = V[f.v]; const s = subj(rng, level);
    return cloze({ type, block: b, level, params: { v: v.base, k: s.k }, sentence: `${s.t} ___ ${f.rest}.`, correct: pres(v, s.k),
      wrong: [s.k === "sg" ? v.base : v.s, v.ing, v.past], hint: ["He/she/it bekommt ein -s: he plays, she goes.", "Con he/she/it si aggiunge -s: he plays, she goes.", "With he/she/it add -s: he plays, she goes."] }, rng);
  });
  add("negation", "Verneinung mit don't/doesn't/didn't", "Negazione con don't/doesn't/didn't", "Negatives with don't/doesn't/didn't", (level, rng, type) => {
    const f = pick(rng, QUEST_F); const v = V[f.v]; const s = subj(rng, level);
    const past = rng() < 0.4; const marker = past ? "yesterday" : "every day";
    const aux = past ? "didn't" : s.k === "sg" ? "doesn't" : "don't";
    const wrong = past ? ["don't", "doesn't", "wasn't"] : [s.k === "sg" ? "don't" : "doesn't", "didn't", s.k === "sg" ? "isn't" : "aren't"];
    return cloze({ type, block: b, level, params: { v: v.base, k: s.k, past: past ? 1 : 0 }, sentence: `${s.t} ___ ${v.base} ${f.rest} ${marker}.`, correct: aux, wrong,
      instr: ["Wähle das richtige Hilfsverb.", "Scegli l'ausiliare giusto.", "Choose the right auxiliary."],
      hint: ["Gestern → didn't. Sonst: he/she/it → doesn't, alle anderen → don't. Danach steht das Verb ohne -s.", "Ieri → didn't. Altrimenti: he/she/it → doesn't, gli altri → don't. Poi il verbo senza -s.", "Yesterday → didn't. Otherwise he/she/it → doesn't, the others → don't. Then the verb without -s."] }, rng);
  });
  add("question_auxiliary", "Fragen mit Do/Does/Did", "Domande con Do/Does/Did", "Questions with Do/Does/Did", (level, rng, type) => {
    const f = pick(rng, QUEST_F); const v = V[f.v]; const s = subj(rng, level);
    const past = rng() < 0.4; const marker = past ? "yesterday" : "every day";
    const aux = past ? "Did" : s.k === "sg" ? "Does" : "Do";
    const wrong = past ? ["Do", "Does", "Was"] : [s.k === "sg" ? "Do" : "Does", "Did", s.k === "sg" ? "Is" : "Are"];
    return cloze({ type, block: b, level, params: { v: v.base, k: s.k, past: past ? 1 : 0 }, sentence: `___ ${s.m} ${v.base} ${f.rest} ${marker}?`, correct: aux, wrong,
      instr: ["Wähle das richtige Hilfsverb für die Frage.", "Scegli l'ausiliare giusto per la domanda.", "Choose the right auxiliary for the question."],
      hint: ["Yesterday → Did. Sonst he/she/it → Does, alle anderen → Do.", "Yesterday → Did. Altrimenti he/she/it → Does, gli altri → Do.", "Yesterday → Did. Otherwise he/she/it → Does, the others → Do."] }, rng);
  });
  add("present_progressive", "Present Progressive", "Present progressive", "Present progressive", (level, rng, type) => {
    const f = pick(rng, frames(PROG_F, level)); const v = V[f.v]; const s = subj(rng, level);
    return cloze({ type, block: b, level, params: { v: v.base, k: s.k }, sentence: `${s.t} ___ ${f.rest}.`, correct: `${be(s.k)} ${v.ing}`,
      wrong: [`${otherBe(s.k)} ${v.ing}`, pres(v, s.k), v.ing, `${be(s.k)} ${v.base}`],
      hint: ["now / at the moment → am/is/are + Verb mit -ing.", "now / at the moment → am/is/are + verbo con -ing.", "now / at the moment → am/is/are + verb with -ing."] }, rng);
  });
  add("past_simple", "Simple Past", "Simple past", "Simple past", (level, rng, type) => {
    const f = pick(rng, frames(PAST_F, level)); const v = V[f.v]; const s = subj(rng, level);
    const reg = regularPast(v.base);
    const wrong = level === 3
      ? [v.pp !== v.past ? v.pp : v.base, reg !== v.past ? reg : v.ing, v.base, v.ing]
      : [v.base, s.k === "sg" ? v.s : v.ing, v.ing, reg !== v.past ? reg : v.base, v.pp !== v.past ? v.pp : v.s];
    return cloze({ type, block: b, level, params: { v: v.base }, sentence: `${s.t} ___ ${f.rest}.`, correct: v.past, wrong,
      hint: ["yesterday / last … / … ago → Simple Past: regelmäßig -ed, unregelmäßig lernen (go → went).", "yesterday / last … / … ago → simple past: regolari -ed, irregolari da imparare (go → went).", "yesterday / last … / … ago → simple past: regular -ed, irregular to learn (go → went)."] }, rng);
  });
  add("past_question_base", "Fragen im Simple Past", "Domande al simple past", "Questions in the simple past", (level, rng, type) => {
    const f = pick(rng, frames(PAST_F, level)); const v = V[f.v]; const s = subj(rng, level);
    return cloze({ type, block: b, level, params: { v: v.base }, sentence: `Did ${s.m} ___ ${f.rest}?`, correct: v.base,
      wrong: [v.past, v.pp !== v.past ? v.pp : v.s, v.ing, v.s],
      hint: ["Nach did steht das Verb in der Grundform.", "Dopo did il verbo sta all'infinito (forma base).", "After did the verb stays in the base form."] }, rng);
  });
  add("modal_form", "Modalverben: richtige Form", "Verbi modali: forma corretta", "Modal verbs: the right form", (level, rng, type) => {
    const m = pick(rng, level === 1 ? ["can"] : ["can", "must", "should", "will"]); const f = pick(rng, MODAL_F); const v = V[f.v]; const s = subj(rng, level);
    return cloze({ type, block: b, level, params: { m, v: v.base }, sentence: `${s.t} ___ ${f.rest}.`, correct: `${m} ${v.base}`,
      wrong: [`${m} ${v.s}`, `${m} to ${v.base}`, `${m} ${v.ing}`, `${m}s ${v.base}`],
      hint: ["Nach can/must/should/will steht die Grundform, ohne -s und ohne to.", "Dopo can/must/should/will c'è la forma base, senza -s e senza to.", "After can/must/should/will use the base form, no -s and no to."] }, rng);
  });
  list.push(def(`${p}modal_meaning`, b, t("Modalverben: Bedeutung", "Verbi modali: significato", "Modal verbs: meaning"), (level, rng) => {
    const [sentence, correct, wrong] = pick(rng, MODAL_MEANING);
    return cloze({ type: `${p}modal_meaning`, block: b, level, params: { sentence }, sentence, correct, wrong,
      instr: ["Welches Wort passt zur Situation?", "Quale parola si adatta alla situazione?", "Which word fits the situation?"],
      hint: ["must = müssen, mustn't = nicht dürfen, can = können, should = sollen/sollte.", "must = dovere, mustn't = vietato, can = potere/sapere, should = dovrebbe.", "must = have to, mustn't = not allowed, can = be able to, should = ought to."] }, rng);
  }));
  list.push(def(`${p}prepositions`, b, t("Präpositionen (in/on/at)", "Preposizioni (in/on/at)", "Prepositions (in/on/at)"), (level, rng) => {
    const [sentence, correct] = pick(rng, PREPS);
    const wrong = ["in", "on", "at", "to", "for"].filter((w) => w !== correct);
    return cloze({ type: `${p}prepositions`, block: b, level, params: { sentence }, sentence, correct, wrong: level === 1 ? wrong.slice(0, 2) : wrong,
      instr: ["Welches Wort fehlt?", "Quale parola manca?", "Which word is missing?"],
      hint: ["in + Monat/Jahreszeit/Jahr, on + Tag/Datum, at + Uhrzeit.", "in + mese/stagione/anno, on + giorno/data, at + ora.", "in + month/season/year, on + day/date, at + clock time."] }, rng);
  }));
  list.push(def(`${p}pronouns`, b, t("Pronomen", "Pronomi", "Pronouns"), (level, rng) => {
    const who = pick(rng, level === 1 ? PERSONS.slice(0, 3) : PERSONS);
    const kind = pick(rng, who.obj ? (["subj", "poss", "obj"] as const) : (["subj", "poss"] as const));
    const sentence = kind === "subj" ? `Look at ${who.ref}. ___ ${who.be} very nice.` : kind === "poss" ? `Look at ${who.ref}. ___ name is on the list.` : `Look at ${who.ref}. I like ___.`;
    const forms = kind === "subj" ? who.subj : kind === "poss" ? who.poss : who.obj!;
    const pool = [...new Set(PERSONS.map((x) => (kind === "subj" ? x.subj : kind === "poss" ? x.poss : x.obj ?? "")))].filter((x) => x && x !== forms);
    return cloze({ type: `${p}pronouns`, block: b, level, params: { who: who.ref, kind }, sentence, correct: forms, wrong: pool,
      instr: ["Welches Pronomen passt?", "Quale pronome è adatto?", "Which pronoun fits?"],
      hint: ["he/she/it/they = wer? · his/her/its/their = wessen? · him/her/it/them = wen?", "he/she/it/they = chi? · his/her/its/their = di chi? · him/her/it/them = oggetto.", "he/she/it/they = who? · his/her/its/their = whose? · him/her/it/them = object."] }, rng);
  }));

  if (grade <= 6) {
    add("to_be", "to be: am / is / are / was / were", "to be: am / is / are / was / were", "to be: am / is / are / was / were", (level, rng, type) => {
      const rest = pick(rng, BE_F); const s = subj(rng, level);
      const past = level >= 2 && rng() < 0.4;
      if (past) return cloze({ type, block: b, level, params: { k: s.k, past: 1 }, sentence: `${s.t} ___ ${rest} yesterday.`, correct: s.k === "pl" ? "were" : "was",
        wrong: [s.k === "pl" ? "was" : "were", be(s.k), "be"], hint: ["Vergangenheit: I/he/she/it → was, we/you/they → were.", "Passato: I/he/she/it → was, we/you/they → were.", "Past: I/he/she/it → was, we/you/they → were."] }, rng);
      return cloze({ type, block: b, level, params: { k: s.k, past: 0 }, sentence: `${s.t} ___ ${rest}.`, correct: be(s.k),
        wrong: ["am", "is", "are", "be"].filter((x) => x !== be(s.k)), hint: ["I am · he/she/it is · we/you/they are.", "I am · he/she/it is · we/you/they are.", "I am · he/she/it is · we/you/they are."] }, rng);
    });
    add("articles", "a oder an?", "a oppure an?", "a or an?", (level, rng, type) => {
      const [noun, art] = pick(rng, level === 3 ? ARTICLES : ARTICLES.filter((x) => !x[2]));
      return cloze({ type, block: b, level, params: { noun }, sentence: `This is ___ ${noun}.`, correct: art, wrong: ["a", "an", "some", "two"].filter((x) => x !== art),
        instr: ["Welches Wort fehlt?", "Quale parola manca?", "Which word is missing?"],
        hint: ["an steht vor einem Vokal-LAUT (an apple, an hour), a vor einem Konsonanten-LAUT (a uniform).", "an davanti a un SUONO vocalico (an apple, an hour), a davanti a un suono consonantico (a uniform).", "an before a vowel SOUND (an apple, an hour), a before a consonant sound (a uniform)."] }, rng);
    });
  }
  add("plural_nouns", "Mehrzahl", "Plurale", "Plurals", (level, rng, type) => {
    const [s, pl, wrong, lv] = pick(rng, PLURALS.filter((x) => x[3] <= level));
    return cloze({ type, block: b, level, params: { s }, sentence: `One ${s}, two ___.`, correct: pl, wrong,
      instr: ["Wie heißt die Mehrzahl?", "Qual è il plurale?", "What is the plural?"],
      hint: ["Meist -s; nach s, x, ch, sh → -es; Konsonant + y → -ies; manche sind unregelmäßig (child → children).", "Di solito -s; dopo s, x, ch, sh → -es; consonante + y → -ies; alcuni sono irregolari (child → children).", "Usually -s; after s, x, ch, sh → -es; consonant + y → -ies; some are irregular (child → children)."] }, rng);
  });

  // ───── dalla classe 6 ─────
  if (grade >= 6) {
    const adj = (level: Lv) => ADJ.filter((a) => a[3] <= level);
    add("comparative", "Steigerung: Komparativ", "Comparativo", "Comparatives", (level, rng, type) => {
      const [base, c, , ] = pick(rng, adj(level)); const [x, y] = pick(rng, PAIRS);
      return cloze({ type, block: b, level, params: { adj: base }, sentence: `${x} is ___ than ${y}.`, correct: c, wrong: adjWrong(base, "c"),
        hint: ["Kurze Adjektive: -er (tall → taller). Lange: more + Adjektiv. Unregelmäßig: good → better.", "Aggettivi corti: -er (tall → taller). Lunghi: more + aggettivo. Irregolari: good → better.", "Short adjectives: -er (tall → taller). Long: more + adjective. Irregular: good → better."] }, rng);
    });
    add("superlative", "Steigerung: Superlativ", "Superlativo", "Superlatives", (level, rng, type) => {
      const [base, , sup] = pick(rng, adj(level)); const n = pick(rng, ["class", "school", "town", "family"]);
      return cloze({ type, block: b, level, params: { adj: base }, sentence: `Anna is the ___ girl in our ${n}.`, correct: sup, wrong: adjWrong(base, "s"),
        hint: ["Kurze Adjektive: the -est (the tallest). Lange: the most + Adjektiv. Unregelmäßig: the best.", "Aggettivi corti: the -est (the tallest). Lunghi: the most + aggettivo. Irregolari: the best.", "Short adjectives: the -est. Long: the most + adjective. Irregular: the best."] }, rng);
    });
    add("will_future", "will-Future", "Futuro con will", "will-future", (level, rng, type) => {
      const f = pick(rng, FUT_F); const v = V[f.v]; const s = subj(rng, level);
      return cloze({ type, block: b, level, params: { v: v.base }, sentence: `${s.t} ___ ${f.rest} tomorrow.`, correct: `will ${v.base}`,
        wrong: [`will ${v.s}`, `will to ${v.base}`, `will ${v.ing}`, `wills ${v.base}`],
        hint: ["will + Grundform (ohne -s, ohne to). tomorrow → Zukunft.", "will + forma base (senza -s, senza to). tomorrow → futuro.", "will + base form (no -s, no to). tomorrow → future."] }, rng);
    });
    add("quantifiers", "much, many, some, any", "much, many, some, any", "much, many, some, any", (level, rng, type) => {
      const count = rng() < 0.5; const n = pick(rng, count ? COUNT_N : UNC_N); const kind = level === 1 ? "how" : pick(rng, ["how", "neg", "pos"] as const);
      if (kind === "how") return cloze({ type, block: b, level, params: { n, kind }, sentence: `How ___ ${n} do you need?`, correct: count ? "many" : "much", wrong: [count ? "much" : "many", "some", "any"],
        hint: ["many + Mehrzahl (zählbar), much + nicht zählbar.", "many + plurale (numerabile), much + non numerabile.", "many + plural (countable), much + uncountable."] }, rng);
      const sentence = kind === "neg" ? (count ? `There aren't ___ ${n} in the bag.` : `There isn't ___ ${n} in the bottle.`) : (count ? `There are ___ ${n} on the table.` : `There is ___ ${n} in the fridge.`);
      return cloze({ type, block: b, level, params: { n, kind }, sentence, correct: kind === "neg" ? "any" : "some", wrong: kind === "neg" ? ["some", "a", "an"] : ["any", "a", "an"],
        hint: ["Bejahter Satz → some, verneinter Satz → any.", "Frase affermativa → some, frase negativa → any.", "Positive sentence → some, negative sentence → any."] }, rng);
    });
    list.push(def(`${p}good_well`, b, t("Adjektiv oder Adverb", "Aggettivo o avverbio", "Adjective or adverb"), (level, rng) => {
      const [sentence, correct, wrong] = pick(rng, ADVERBS);
      return cloze({ type: `${p}good_well`, block: b, level, params: { sentence }, sentence, correct, wrong,
        instr: ["Welches Wort passt?", "Quale parola è adatta?", "Which word fits?"],
        hint: ["Adjektiv beschreibt ein Nomen (a good player), Adverb beschreibt ein Verb (plays well).", "L'aggettivo descrive un nome (a good player), l'avverbio un verbo (plays well).", "An adjective describes a noun (a good player), an adverb describes a verb (plays well)."] }, rng);
    }));
  }

  // ───── dalla classe 7 ─────
  if (grade >= 7) {
    const stateEv = (rng: Rng, level: Lv) => { const f = pick(rng, frames(PP_F, level)); return { ...f, verb: V[f.v] }; };
    add("present_perfect", "Present Perfect", "Present perfect", "Present perfect", (level, rng, type) => {
      const f = stateEv(rng, level); const v = f.verb; const s = subj(rng, level);
      const marker = pick(rng, f.state ? ["since Monday", "since 2019", "since last summer"] : ["so far this week", "so far today", "three times so far"]);
      return cloze({ type, block: b, level, params: { v: v.base, k: s.k }, sentence: `${s.t} ___ ${f.rest} ${marker}.`, correct: `${have(s.k)} ${v.pp}`,
        wrong: [`${otherHave(s.k)} ${v.pp}`, v.past, `${be(s.k)} ${v.ing}`, `${have(s.k)} ${v.base}`],
        hint: ["since / so far → Present Perfect: have/has + 3. Form (eat – ate – eaten).", "since / so far → present perfect: have/has + participio passato (eat – ate – eaten).", "since / so far → present perfect: have/has + past participle (eat – ate – eaten)."] }, rng);
    });
    add("perfect_or_past", "Present Perfect oder Simple Past?", "Present perfect o simple past?", "Present perfect or simple past?", (level, rng, type) => {
      const f = stateEv(rng, level); const v = f.verb; const s = subj(rng, level);
      const pp = rng() < 0.5;
      const marker = pp ? pick(rng, f.state ? ["since Monday", "since 2019"] : ["so far this week", "three times so far"]) : pick(rng, f.state ? ["two years ago", "in 2020", "last year"] : ["yesterday", "last night", "two days ago", "last week", "on Monday"]);
      const correct = pp ? `${have(s.k)} ${v.pp}` : v.past;
      const wrong = pp ? [`${otherHave(s.k)} ${v.pp}`, v.past, `${be(s.k)} ${v.ing}`, `${have(s.k)} ${v.base}`] : [`${have(s.k)} ${v.pp}`, `${otherHave(s.k)} ${v.pp}`, v.base, `${be(s.k)} ${v.ing}`];
      return cloze({ type, block: b, level, params: { v: v.base, k: s.k, pp: pp ? 1 : 0 }, sentence: `${s.t} ___ ${f.rest} ${marker}.`, correct, wrong,
        hint: ["Genaue Zeitangabe in der Vergangenheit (yesterday, ago, last …) → Simple Past. since/so far → Present Perfect.", "Tempo passato preciso (yesterday, ago, last …) → simple past. since/so far → present perfect.", "Finished past time (yesterday, ago, last …) → simple past. since/so far → present perfect."] }, rng);
    });
    list.push(def(`${p}for_since`, b, t("for oder since?", "for oppure since?", "for or since?"), (level, rng) => {
      const [sentence, correct] = pick(rng, FOR_SINCE);
      return cloze({ type: `${p}for_since`, block: b, level, params: { sentence }, sentence, correct, wrong: ["for", "since", "ago", "during"].filter((x) => x !== correct).slice(0, level === 1 ? 2 : 3),
        instr: ["Welches Wort fehlt?", "Quale parola manca?", "Which word is missing?"],
        hint: ["for + Zeitdauer (for two years), since + Zeitpunkt (since 2019).", "for + durata (for two years), since + momento (since 2019).", "for + length of time (for two years), since + starting point (since 2019)."] }, rng);
    }));
    add("if_clause_1", "If-Satz Typ 1", "Periodo ipotetico (tipo 1)", "If-clauses type 1", (level, rng, type) => {
      const c = pick(rng, COND1); const v = V[c.v];
      const correct = pres(v, c.k);
      return cloze({ type, block: b, level, params: { v: v.base }, sentence: `If ${c.s} ___ ${c.rest}.`, correct,
        wrong: [`will ${v.base}`, v.past, c.k === "sg" ? v.base : v.s, `would ${v.base}`],
        hint: ["If-Satz Typ 1: If + Simple Present, will + Grundform.", "Periodo tipo 1: If + simple present, will + forma base.", "Type 1: If + simple present, will + base form."] }, rng);
    });
    add("gerund_infinitive", "Gerundium oder Infinitiv", "Gerundio o infinito", "-ing or to + verb", (level, rng, type) => {
      const [ctrl, form] = pick(rng, level === 1 ? CTRL.slice(0, 7) : CTRL); const f = pick(rng, ACTIONS); const v = V[f.v]; const s = pick(rng, ["I", "We", "They", "You"]);
      const forms = { ing: v.ing, to: `to ${v.base}`, bare: v.base } as const;
      return cloze({ type, block: b, level, params: { ctrl, v: v.base }, sentence: `${s} ${ctrl} ___ ${f.rest}.`, correct: forms[form],
        wrong: [forms.ing, forms.to, forms.bare, v.past].filter((x) => x !== forms[form]),
        hint: ["enjoy/finish/mind + -ing · want/decide/hope/need/would like + to + Grundform · can/must + Grundform.", "enjoy/finish/mind + -ing · want/decide/hope/need/would like + to + forma base · can/must + forma base.", "enjoy/finish/mind + -ing · want/decide/hope/need/would like + to + base form · can/must + base form."] }, rng);
    });
    list.push(def(`${p}relative_pronouns`, b, t("Relativpronomen", "Pronomi relativi", "Relative pronouns"), (level, rng) => {
      const [sentence, correct] = pick(rng, RELATIVE);
      return cloze({ type: `${p}relative_pronouns`, block: b, level, params: { sentence }, sentence, correct, wrong: ["who", "which", "whose", "where"].filter((x) => x !== correct),
        instr: ["Welches Relativpronomen passt?", "Quale pronome relativo è adatto?", "Which relative pronoun fits?"],
        hint: ["who = Person · which = Sache · whose = wessen · where = Ort.", "who = persona · which = cosa · whose = di cui/il cui · where = luogo.", "who = person · which = thing · whose = belonging to · where = place."] }, rng);
    }));
  }

  // ───── classe 8 ─────
  if (grade >= 8) {
    add("passive", "Passiv", "Forma passiva", "The passive", (level, rng, type) => {
      const c = pick(rng, PASSIVE); const v = V[c.v];
      const beF = c.past ? (c.pl ? "were" : "was") : c.pl ? "are" : "is";
      const wrongBe = c.past ? (c.pl ? "was" : "were") : c.pl ? "is" : "are";
      const active = c.past ? v.past : c.pl ? v.base : v.s;
      return cloze({ type, block: b, level, params: { v: v.base, past: c.past ? 1 : 0 }, sentence: `${c.obj} ___ ${c.rest}.`, correct: `${beF} ${v.pp}`,
        wrong: [`${wrongBe} ${v.pp}`, active, `${beF} ${v.base}`, `${beF} ${v.ing}`],
        hint: ["Passiv: am/is/are/was/were + 3. Form des Verbs (The letter was written).", "Passivo: am/is/are/was/were + participio passato (The letter was written).", "Passive: am/is/are/was/were + past participle (The letter was written)."] }, rng);
    });
    add("if_clause_2", "If-Satz Typ 2", "Periodo ipotetico (tipo 2)", "If-clauses type 2", (level, rng, type) => {
      const c = pick(rng, COND2); const v = V[c.v];
      return cloze({ type, block: b, level, params: { v: v.base }, sentence: `If ${c.s} ___ ${c.rest}.`, correct: v.past,
        wrong: [c.k === "sg" ? v.s : v.base, `would ${v.base}`, `will ${v.base}`, v.pp !== v.past ? v.pp : v.ing],
        hint: ["If-Satz Typ 2: If + Simple Past, would + Grundform (unwahrscheinlich/unwirklich).", "Periodo tipo 2: If + simple past, would + forma base (poco probabile/irreale).", "Type 2: If + simple past, would + base form (unlikely/unreal)."] }, rng);
    });
    list.push(def(`${p}word_formation`, b, t("Wortbildung", "Formazione delle parole", "Word formation"), (level, rng) => {
      const [sentence, correct, wrong] = pick(rng, WORD_FORMS);
      return cloze({ type: `${p}word_formation`, block: b, level, params: { sentence }, sentence, correct, wrong,
        instr: ["Welches Wort ist richtig gebildet?", "Quale parola è formata correttamente?", "Which word is formed correctly?"],
        hint: ["Achte auf Vorsilben (un-, im-) und Nachsilben (-ful, -less, -ness, -er, -tion).", "Fai attenzione ai prefissi (un-, im-) e ai suffissi (-ful, -less, -ness, -er, -tion).", "Look at prefixes (un-, im-) and suffixes (-ful, -less, -ness, -er, -tion)."] }, rng);
    }));
  }
  return list;
}

// ───────────── dati curati ─────────────
const BE_F = ["tired", "from Italy", "in the kitchen", "twelve years old", "very happy", "ready for the test", "at school", "good at maths"];
const ARTICLES: [string, string, boolean][] = [
  ["apple", "an", false], ["orange", "an", false], ["egg", "an", false], ["elephant", "an", false], ["umbrella", "an", false], ["uncle", "an", false], ["ice cream", "an", false],
  ["dog", "a", false], ["book", "a", false], ["pencil", "a", false], ["banana", "a", false], ["house", "a", false], ["horse", "a", false],
  ["hour", "an", true], ["uniform", "a", true], ["university", "a", true], ["honest man", "an", true],
  ["insect", "an", false], ["answer", "an", false], ["island", "an", false], ["animal", "an", false], ["old man", "an", false], ["table", "a", false], ["teacher", "a", false], ["car", "a", false], ["window", "a", false], ["garden", "a", false],
];
// [singolare, plurale, plurali sbagliati, livello]
const PLURALS: [string, string, string[], Lv][] = [
  ["book", "books", ["bookes", "bookies"], 1], ["box", "boxes", ["boxs", "boxies"], 1], ["baby", "babies", ["babys", "babyes"], 1], ["city", "cities", ["citys", "cityes"], 1],
  ["bus", "buses", ["buss", "busies"], 1], ["watch", "watches", ["watchs", "watchies"], 1], ["day", "days", ["dayes", "daies"], 1], ["boy", "boys", ["boies", "boyes"], 1],
  ["child", "children", ["childs", "childes", "childrens"], 2], ["man", "men", ["mans", "manes"], 2], ["woman", "women", ["womans", "womens"], 2], ["foot", "feet", ["foots", "feets"], 2],
  ["tooth", "teeth", ["tooths", "teeths"], 2], ["sheep", "sheep", ["sheeps", "sheepes"], 2], ["potato", "potatoes", ["potatos", "potatoies"], 2], ["photo", "photos", ["photoes", "photoss"], 2],
  ["knife", "knives", ["knifes", "knifs"], 3], ["leaf", "leaves", ["leafs", "leafes"], 3],
  ["class", "classes", ["classs", "classies"], 1], ["brush", "brushes", ["brushs", "brushies"], 1], ["story", "stories", ["storys", "storyes"], 1], ["key", "keys", ["keies", "keyes"], 1],
  ["mouse", "mice", ["mouses", "mices"], 2], ["person", "people", ["persones", "peoples"], 2], ["tomato", "tomatoes", ["tomatos", "tomatoies"], 2], ["family", "families", ["familys", "familyes"], 2],
  ["wife", "wives", ["wifes", "wifs"], 3], ["shelf", "shelves", ["shelfs", "shelfes"], 3],
];
const MODAL_MEANING: [string, string, string[]][] = [
  ["You ___ eat in the library. It's forbidden.", "mustn't", ["must", "can", "should"]],
  ["Look at the sign: NO ENTRY! You ___ go in.", "mustn't", ["must", "can", "should"]],
  ["It is the law: You ___ stop at a red light.", "must", ["mustn't", "needn't", "can"]],
  ["My little brother is only three. He ___ read yet.", "can't", ["must", "mustn't", "should"]],
  ["It's cold outside. You ___ take a warm jacket.", "should", ["mustn't", "can't", "needn't"]],
  ["___ I borrow your pen, please?", "Can", ["Must", "Mustn't", "Cans"]],
  ["He is a champion. He ___ swim very fast.", "can", ["mustn't", "can't", "cans"]],
  ["Fish ___ swim. They live in water.", "can", ["can't", "mustn't", "needn't"]],
  ["A stone ___ fly. It has no wings.", "can't", ["can", "must", "should"]],
  ["You ___ run near the swimming pool. It is not allowed.", "mustn't", ["must", "can", "needn't"]],
  ["Your teeth are important. You ___ brush them every day.", "should", ["mustn't", "can't", "needn't"]],
  ["It's Sunday. You ___ get up early today.", "needn't", ["mustn't", "must", "can't"]],
  ["It's very late. You ___ go to bed now.", "should", ["mustn't", "can't", "needn't"]],
  ["___ you help me with this bag, please?", "Can", ["Must", "Mustn't", "Cans"]],
  ["The baby is sleeping. You ___ shout.", "mustn't", ["must", "should", "can"]],
  ["Cyclists ___ use a light at night. It's the law.", "must", ["mustn't", "needn't", "can't"]],
  ["I have no money, so I ___ buy the game.", "can't", ["must", "should", "mustn't"]],
  ["Look, I ___ stand on one leg!", "can", ["mustn't", "needn't", "cans"]],
  ["I have a test tomorrow. I ___ learn my words.", "must", ["mustn't", "can't", "needn't"]],
  ["We have lots of time. We ___ hurry.", "needn't", ["must", "can", "should"]],
  ["___ I open the window? It's hot in here.", "Can", ["Must", "Needn't", "Cans"]],
];
const PREPS: [string, string][] = [
  ["My birthday is ___ June.", "in"], ["School starts ___ eight o'clock.", "at"], ["We have a test ___ Monday.", "on"], ["She lives ___ Munich.", "in"],
  ["We meet ___ the bus stop.", "at"], ["The book is ___ the table.", "on"], ["I get up ___ seven o'clock.", "at"], ["We go skiing ___ winter.", "in"],
  ["They arrive ___ Friday evening.", "on"], ["I do my homework ___ the afternoon.", "in"], ["I sleep ___ night.", "at"], ["My birthday is ___ the fifth of May.", "on"],
  ["She was born ___ 2014.", "in"], ["The picture is ___ the wall.", "on"],
  ["We have no school ___ Sunday.", "on"], ["The film starts ___ half past six.", "at"], ["It often snows ___ January.", "in"], ["My cousins live ___ London.", "in"], ["There is a clock ___ the wall.", "on"], ["Let's meet ___ noon.", "at"], ["I play tennis ___ Tuesdays.", "on"], ["The leaves fall ___ autumn.", "in"], ["He is waiting ___ the door.", "at"], ["Put your pen ___ the desk.", "on"],
];
const PERSONS: { ref: string; subj: string; poss: string; obj?: string; be: string }[] = [
  { ref: "my brother Tom", subj: "He", poss: "His", obj: "him", be: "is" },
  { ref: "my sister Anna", subj: "She", poss: "Her", obj: "her", be: "is" },
  { ref: "my parents", subj: "They", poss: "Their", obj: "them", be: "are" },
  { ref: "the school", subj: "It", poss: "Its", obj: "it", be: "is" },
  { ref: "my friends", subj: "They", poss: "Their", obj: "them", be: "are" },
  { ref: "my grandpa", subj: "He", poss: "His", obj: "him", be: "is" },
  { ref: "Mrs Brown", subj: "She", poss: "Her", obj: "her", be: "is" },
  { ref: "the new computer", subj: "It", poss: "Its", obj: "it", be: "is" },
];
// [aggettivo, comparativo, superlativo, livello]
const ADJ: [string, string, string, Lv][] = [
  ["tall", "taller", "tallest", 1], ["small", "smaller", "smallest", 1], ["old", "older", "oldest", 1], ["long", "longer", "longest", 1], ["fast", "faster", "fastest", 1], ["cold", "colder", "coldest", 1],
  ["big", "bigger", "biggest", 2], ["hot", "hotter", "hottest", 2], ["happy", "happier", "happiest", 2], ["easy", "easier", "easiest", 2], ["funny", "funnier", "funniest", 2], ["heavy", "heavier", "heaviest", 2],
  ["beautiful", "more beautiful", "most beautiful", 2], ["interesting", "more interesting", "most interesting", 2],
  ["good", "better", "best", 3], ["bad", "worse", "worst", 3], ["expensive", "more expensive", "most expensive", 3], ["dangerous", "more dangerous", "most dangerous", 3], ["famous", "more famous", "most famous", 3],
];
const PAIRS: [string, string][] = [["Anna", "Tom"], ["My sister", "my brother"], ["This book", "that book"], ["Our house", "their house"], ["The red car", "the blue car"], ["Berlin", "Munich"]];
/** Forme sbagliate tipiche di comparativo/superlativo per l'aggettivo dato. */
function adjWrong(base: string, kind: "c" | "s"): string[] {
  const a = ADJ.find((x) => x[0] === base)!;
  const long = a[1].startsWith("more");
  if (kind === "c") return [base, a[2], long ? `${base}er` : `more ${base}`];
  return [base, a[1], long ? `${base}est` : `most ${base}`];
}
const FUT_F = [["visit", "my aunt"], ["play", "football"], ["watch", "a film"], ["cook", "dinner"], ["study", "for the test"], ["help", "you"], ["call", "you"], ["buy", "a new bike"]].map(([v, rest]) => ({ v, rest }));
const COUNT_N = ["apples", "eggs", "books", "friends", "pencils", "tomatoes", "cars", "students"];
const UNC_N = ["milk", "water", "bread", "cheese", "sugar", "rice", "money", "time"];
const ADVERBS: [string, string, string[]][] = [
  ["She sings very ___.", "well", ["good", "goodly", "best"]], ["He is a ___ player.", "good", ["well", "goodly", "best"]], ["You speak English very ___.", "well", ["good", "goodly", "best"]],
  ["The cake smells ___.", "good", ["well", "goodly", "best"]], ["He plays the guitar ___.", "well", ["good", "goodly", "best"]], ["She is ___ at maths.", "good", ["well", "goodly", "best"]],
  ["She opened the door ___.", "quietly", ["quiet", "quieter", "quietest"]],
];
const PP_F = [
  { v: "eat", rest: "sushi", state: false }, { v: "see", rest: "that film", state: false }, { v: "visit", rest: "Rome", state: false }, { v: "write", rest: "three emails", state: false },
  { v: "finish", rest: "the book", state: false }, { v: "buy", rest: "a new phone", state: false }, { v: "play", rest: "football", state: false }, { v: "win", rest: "two matches", state: false },
  { v: "drink", rest: "three glasses of water", state: false }, { v: "meet", rest: "the new teacher", state: false },
  { v: "live", rest: "in Berlin", state: true }, { v: "know", rest: "Ben", state: true }, { v: "have", rest: "this bike", state: true }, { v: "work", rest: "here", state: true },
];
const FOR_SINCE: [string, string][] = [
  ["I have lived here ___ 2019.", "since"], ["She has been my friend ___ five years.", "for"], ["We have known each other ___ Monday.", "since"], ["He has worked here ___ two weeks.", "for"],
  ["They have played chess ___ they were six.", "since"], ["I haven't seen him ___ a long time.", "for"], ["It has rained ___ this morning.", "since"], ["She has had her dog ___ three years.", "for"],
  ["We have lived in Munich ___ ten years.", "for"], ["Tom has been ill ___ last Friday.", "since"],
];
const COND1 = [
  { s: "it", k: "sg" as K, v: "rain", rest: "tomorrow, we will stay at home" }, { s: "you", k: "pl" as K, v: "study", rest: "hard, you will pass the test" }, { s: "Tom", k: "sg" as K, v: "miss", rest: "the bus, he will be late" },
  { s: "I", k: "i" as K, v: "see", rest: "Anna, I will say hello" }, { s: "we", k: "pl" as K, v: "win", rest: "the match, we will celebrate" }, { s: "she", k: "sg" as K, v: "call", rest: "me, I will answer" },
  { s: "the weather", k: "sg" as K, v: "stay", rest: "nice, we will go to the beach" }, { s: "they", k: "pl" as K, v: "come", rest: "late, we will start without them" },
  { s: "my sister", k: "sg" as K, v: "pass", rest: "the exam, she will get a new bike" }, { s: "he", k: "sg" as K, v: "eat", rest: "too much, he will feel sick" },
  { s: "you", k: "pl" as K, v: "finish", rest: "your homework, you can play outside" },
];
const COND2 = [
  { s: "I", k: "i" as K, v: "have", rest: "more time, I would learn Spanish" }, { s: "we", k: "pl" as K, v: "win", rest: "the lottery, we would buy a big house" }, { s: "she", k: "sg" as K, v: "know", rest: "the answer, she would tell us" },
  { s: "you", k: "pl" as K, v: "speak", rest: "French, you would understand him" }, { s: "Tom", k: "sg" as K, v: "live", rest: "in Italy, he would eat pasta every day" }, { s: "they", k: "pl" as K, v: "go", rest: "by train, they would arrive earlier" },
  { s: "I", k: "i" as K, v: "see", rest: "a ghost, I would run away" }, { s: "my brother", k: "sg" as K, v: "have", rest: "a car, he would drive to school" }, { s: "she", k: "sg" as K, v: "find", rest: "a wallet, she would take it to the police" },
];
const CTRL: [string, "ing" | "to" | "bare"][] = [["enjoy", "ing"], ["want", "to"], ["can", "bare"], ["finish", "ing"], ["decide", "to"], ["must", "bare"], ["hope", "to"], ["mind", "ing"], ["need", "to"], ["would like", "to"]];
const ACTIONS = [["swim", "in the lake"], ["play", "chess"], ["cook", "dinner"], ["read", "comics"], ["dance", "at the party"], ["help", "you"]].map(([v, rest]) => ({ v, rest }));
const RELATIVE: [string, string][] = [
  ["The girl ___ lives next door is my best friend.", "who"], ["This is the book ___ I read last week.", "which"], ["That's the boy ___ bike was stolen.", "whose"],
  ["This is the town ___ I was born.", "where"], ["The man ___ works at the bank is my uncle.", "who"], ["The film ___ we saw yesterday was boring.", "which"],
  ["I know a woman ___ son is a famous actor.", "whose"], ["The park ___ we play football is near our school.", "where"], ["Anna is the girl ___ won the race.", "who"],
  ["The phone ___ is on the table belongs to Tom.", "which"],
];
const PASSIVE = [
  { obj: "The letter", pl: false, past: true, v: "write", rest: "last week" }, { obj: "The letters", pl: true, past: true, v: "send", rest: "two days ago" }, { obj: "The cake", pl: false, past: true, v: "eat", rest: "yesterday" },
  { obj: "The bridge", pl: false, past: true, v: "build", rest: "in 1990" }, { obj: "The photos", pl: true, past: true, v: "take", rest: "last summer" }, { obj: "The song", pl: false, past: true, v: "sing", rest: "at the party" },
  { obj: "English", pl: false, past: false, v: "speak", rest: "in many countries" }, { obj: "Cars", pl: true, past: false, v: "make", rest: "in Germany" }, { obj: "Bread", pl: false, past: false, v: "buy", rest: "at the bakery" },
  { obj: "Homework", pl: false, past: false, v: "do", rest: "every day" }, { obj: "Tea", pl: false, past: false, v: "drink", rest: "in England every day" }, { obj: "Pizza", pl: false, past: false, v: "eat", rest: "all over the world" },
];
const WORD_FORMS: [string, string, string[]][] = [
  ["The opposite of “happy” is ___.", "unhappy", ["dishappy", "nohappy", "inhappy"]], ["Someone who plays football is a football ___.", "player", ["playing", "played", "plays"]],
  ["The noun of “decide” is ___.", "decision", ["decidion", "decided", "deciding"]], ["Someone who teaches is a ___.", "teacher", ["teaching", "teach", "teached"]],
  ["The adverb of “quick” is ___.", "quickly", ["quickful", "quickish", "quicker"]], ["The opposite of “possible” is ___.", "impossible", ["unpossible", "dispossible", "nonpossible"]],
  ["A person who writes books is a ___.", "writer", ["writeer", "writing", "writen"]], ["Full of care: “care” → ___.", "careful", ["carefull", "carely", "carefully"]],
  ["The opposite of “polite” is ___.", "impolite", ["unpolite", "dispolite", "nonpolite"]], ["Without hope: “hope” → ___.", "hopeless", ["hopeful", "hopeness", "hopeous"]],
  ["The noun of “invite” is ___.", "invitation", ["invitement", "inviting", "invited"]], ["The noun of “happy” is ___.", "happiness", ["happyness", "happiity", "happily"]],
];
// esportati per i test
export const DATA = { PLURALS, ADJ, WORD_FORMS, ARTICLES, PASSIVE };
