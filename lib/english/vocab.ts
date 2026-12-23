// Esercizi di vocabolario English: significato, parola giusta, emoji, intruso, ortografia, falsi amici.
import { FALSE_FRIENDS, wordsFor, type Theme, type Word } from "./vocab-data.ts";
import { ask, cap, def, mcEn, mcL, pick, ri, same, sample, shuffleArr, t, type ExerciseDef, type ExerciseLevel, type Lv, type Rng } from "./util.ts";

/** Temi dello stesso gruppo possono sembrare affini: l'intruso viene sempre da un altro gruppo. */
const CLUSTER: Record<Theme, string> = {
  family: "A", society: "A", school: "B", tech: "B", media: "B", food: "C", animals: "D", nature: "D", weather: "D",
  house: "E", town: "E", body: "F", health: "F", feelings: "F", clothes: "G", hobby: "H", travel: "H", jobs: "J",
};
export const sameCluster = (a: Theme, b: Theme) => CLUSTER[a] === CLUSTER[b];

const L = (w: Word) => t(w.de, w.it, w.de); // traduzione (la lingua inglese dell'interfaccia non esiste per i bambini)

/** Distrattori: livello 1 da altri temi, livelli 2-3 dallo stesso tema. */
function near(rng: Rng, pool: Word[], w: Word, level: Lv, n: number): Word[] {
  const others = pool.filter((x) => x.en !== w.en);
  const same = shuffleArr(others.filter((x) => x.theme === w.theme), rng);
  const diff = shuffleArr(others.filter((x) => x.theme !== w.theme), rng);
  const order = level === 1 ? [...diff, ...same] : [...same, ...diff];
  return order.slice(0, n);
}

const block = (g: number) => `E${g}.1 Wortschatz`;

export function vocabDefs(grade: number): ExerciseDef<ExerciseLevel>[] {
  const pool = wordsFor(grade);
  const p = `eng${grade}_`;
  const b = block(grade);
  const list: ExerciseDef<ExerciseLevel>[] = [];

  list.push(def(`${p}vocab_to_native`, b, t("Englisch → Deutsch/Italienisch", "Inglese → tedesco/italiano", "English → German/Italian"), (level, rng) => {
    const w = pick(rng, pool);
    const wrong = near(rng, pool, w, level, 5);
    return mcL({
      type: `${p}vocab_to_native`, block: b, level, params: { en: w.en }, tts: w.en,
      prompt: ask("Was bedeutet das englische Wort?", "Che cosa significa la parola inglese?", "What does the English word mean?", w.en),
      correct: L(w), wrong: wrong.map(L),
      hint: t("Tippe auf 🔊 und höre das Wort. Denk an den Zusammenhang.", "Tocca 🔊 e ascolta la parola. Pensa al significato.", "Tap 🔊 and listen to the word."),
      solution: [t(`${w.en} = ${w.de}`, `${w.en} = ${w.it}`, `${w.en} = ${w.de}`)],
    }, rng);
  }));

  list.push(def(`${p}vocab_to_english`, b, t("Deutsch/Italienisch → Englisch", "Tedesco/italiano → inglese", "German/Italian → English"), (level, rng) => {
    const w = pick(rng, pool);
    const wrong = near(rng, pool, w, level, 5);
    return mcEn({
      type: `${p}vocab_to_english`, block: b, level, params: { en: w.en },
      prompt: t(`Wie heißt „${w.de}“ auf Englisch?`, `Come si dice «${w.it}» in inglese?`, `How do you say “${w.de}” in English?`),
      correct: w.en, wrong: wrong.map((x) => x.en),
      hint: t("Wähle das englische Wort, das genau zur Bedeutung passt.", "Scegli la parola inglese che corrisponde al significato.", "Choose the English word with the same meaning."),
      solution: [same(`${w.de} = ${w.en}`)],
    }, rng);
  }));

  const withEmoji = pool.filter((w) => w.emoji);
  list.push(def(`${p}vocab_emoji`, b, t("Bild und Wort", "Immagine e parola", "Picture and word"), (level, rng) => {
    const w = pick(rng, withEmoji);
    const wrong = near(rng, withEmoji, w, level, 5);
    return mcEn({
      type: `${p}vocab_emoji`, block: b, level, params: { en: w.en }, tts: w.en,
      prompt: ask("Welches englische Wort passt zum Bild?", "Quale parola inglese corrisponde all'immagine?", "Which English word matches the picture?", w.emoji!),
      correct: w.en, wrong: wrong.map((x) => x.en),
      hint: t("Schau dir das Bild genau an.", "Guarda bene l'immagine.", "Look at the picture carefully."),
      solution: [same(`${w.emoji} = ${w.en}`)],
    }, rng);
  }));

  list.push(def(`${p}odd_one_out`, b, t("Was passt nicht?", "Qual è l'intruso?", "Odd one out"), (level, rng) => {
    const themes = [...new Set(pool.map((w) => w.theme))];
    const theme = pick(rng, themes);
    const inTheme = pool.filter((w) => w.theme === theme && !w.en.includes(" "));
    const outside = pool.filter((w) => !sameCluster(w.theme, theme) && !w.en.includes(" "));
    const three = sample(rng, inTheme, 3);
    const odd = pick(rng, outside);
    return mcEn({
      type: `${p}odd_one_out`, block: b, level, params: { theme, odd: odd.en },
      prompt: ask("Welches Wort passt nicht zu den anderen?", "Quale parola non c'entra con le altre?", "Which word does not belong with the others?", shuffleArr([...three, odd], rng).map((w) => w.en).join(", ")),
      correct: odd.en, wrong: three.map((w) => w.en),
      hint: t("Drei Wörter gehören zum selben Thema.", "Tre parole appartengono allo stesso tema.", "Three words belong to the same topic."),
      solution: [same(`${three.map((w) => w.en).join(", ")}: ${theme}. ${odd.en}: ${odd.theme}.`)],
    }, rng);
  }));

  const spellable = pool.filter((w) => w.en.length >= 5 && !w.en.includes(" "));
  const allEn = new Set(pool.map((w) => w.en));
  list.push(def(`${p}spelling`, b, t("Richtig schreiben", "Scrivere correttamente", "Correct spelling"), (level, rng) => {
    const w = pick(rng, spellable);
    const wrong = misspell(w.en, rng, allEn);
    return mcEn({
      type: `${p}spelling`, block: b, level, params: { en: w.en }, tts: w.en,
      prompt: ask("Welche Schreibweise ist richtig?", "Quale grafia è corretta?", "Which spelling is correct?", `(${w.de}/${w.it})`),
      correct: w.en, wrong,
      hint: t("Sprich das Wort leise und achte auf Doppelbuchstaben.", "Pronuncia piano la parola e fai attenzione alle doppie.", "Say the word quietly and watch the double letters."),
      solution: [same(w.en)],
    }, rng);
  }));

  if (grade <= 6) {
    list.push(def(`${p}false_friends`, b, t("Falsche Freunde", "Falsi amici", "False friends"), (level, rng) => {
      const f = pick(rng, FALSE_FRIENDS);
      return mcL({
        type: `${p}false_friends`, block: b, level, params: { en: f.en }, tts: f.ctx,
        prompt: ask("Was bedeutet das Wort hier wirklich?", "Che cosa significa davvero la parola qui?", "What does the word really mean here?", `${f.ctx}  → ${f.en}`),
        correct: t(f.ok.de, f.ok.it, f.ok.de),
        wrong: [t(f.bad.de, f.bad.it, f.bad.de)],
        hint: t("Vorsicht: Das Wort sieht aus wie ein deutsches/italienisches Wort, bedeutet aber etwas anderes.", "Attenzione: la parola assomiglia a una parola tedesca/italiana ma significa altro.", "Careful: it looks like a German/Italian word but means something else."),
        solution: [t(`${f.en} = ${f.ok.de}`, `${f.en} = ${f.ok.it}`, `${f.en} = ${f.ok.de}`)],
      }, rng);
    }));
  }
  return list;
}

/** Tre o più grafie sbagliate, mai parole del lessico, mai uguali alla parola giusta. */
export function misspell(word: string, rng: Rng, known: ReadonlySet<string>): string[] {
  const out = new Set<string>();
  const w = word.toLowerCase();
  const vowels = "aeiou";
  const tries: (() => string)[] = [
    () => { const i = ri(rng, 1, w.length - 3); return w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2); },            // lettere scambiate
    () => { const i = ri(rng, 1, w.length - 2); return w.slice(0, i) + w.slice(i + 1); },                               // lettera mancante
    () => { const i = ri(rng, 1, w.length - 2); return w.slice(0, i) + w[i] + w.slice(i); },                            // lettera doppia
    () => { const idx = [...w].map((c, i) => (vowels.includes(c) && i > 0 ? i : -1)).filter((i) => i > 0); const i = pick(rng, idx.length ? idx : [1]); return w.slice(0, i) + pick(rng, [...vowels].filter((v) => v !== w[i])) + w.slice(i + 1); }, // vocale cambiata
    () => w.replace("ee", "ea").replace("ea", "ee") === w ? w + "e" : w.replace(/ee|ea/, (m) => (m === "ee" ? "ea" : "ee")),
  ];
  for (let guard = 0; out.size < 5 && guard < 80; guard++) {
    const s = pick(rng, tries)();
    if (s !== w && !known.has(s) && s.length >= 4 && s !== word) out.add(s);
  }
  return [...out];
}
