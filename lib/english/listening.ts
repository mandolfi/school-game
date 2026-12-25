// Ascolto: il bambino sente la frase (pulsante 🔊, voce inglese) e sceglie la risposta. Nessun testo mostrato prima.
import { def, mcEn, pick, ri, same, sample, t, type ExerciseDef, type ExerciseLevel } from "./util.ts";

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** 0–999 in inglese. */
export function numberWords(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  return `${ONES[Math.floor(n / 100)]} hundred` + (n % 100 ? ` and ${numberWords(n % 100)}` : "");
}

const MIN_WORDS: Record<number, string> = { 5: "five", 10: "ten", 15: "quarter", 20: "twenty", 25: "twenty-five", 30: "half" };
/** Ora detta in inglese («ten to four») e scritta in cifre («3:50»). */
export function timeSpeech(h: number, m: number): { say: string; digits: string } {
  const hh = (x: number) => ((x - 1 + 12) % 12) + 1;
  const digits = `${hh(h)}:${String(m).padStart(2, "0")}`;
  if (m === 0) return { say: `It's ${numberWords(hh(h))} o'clock.`, digits };
  if (m <= 30) return { say: `It's ${m === 30 ? "half" : MIN_WORDS[m]} past ${numberWords(hh(h))}.`, digits };
  return { say: `It's ${MIN_WORDS[60 - m]} to ${numberWords(hh(h + 1))}.`, digits };
}

// frase con un punto variabile: le tre opzioni cambiano solo quella parola
const SENTENCES: { tpl: string; slot: string[]; hard?: string[] }[] = [
  { tpl: "The ___ is under the table.", slot: ["cat", "dog", "bag", "ball", "book"] },
  { tpl: "My brother likes ___.", slot: ["football", "pizza", "music", "chess", "swimming"] },
  { tpl: "She has a new ___.", slot: ["bike", "phone", "jacket", "teacher", "guitar"] },
  { tpl: "We eat ___ for breakfast.", slot: ["bread", "eggs", "cheese", "apples", "rice"] },
  { tpl: "Tom is ___ the kitchen.", slot: ["in", "behind", "next to", "under"], hard: ["on", "in"] },
  { tpl: "I get up at ___ o'clock.", slot: ["six", "seven", "eight", "nine"], hard: ["thirteen", "thirty"] },
  { tpl: "The weather is ___ today.", slot: ["sunny", "rainy", "windy", "cloudy", "foggy"] },
  { tpl: "They live in a big ___.", slot: ["house", "town", "flat", "castle"] },
  { tpl: "He wears a red ___.", slot: ["hat", "shirt", "scarf", "sweater", "jacket"] },
  { tpl: "My ___ works in a hospital.", slot: ["mother", "uncle", "aunt", "father"] },
  { tpl: "There are ___ pupils in our class.", slot: ["twelve", "twenty", "twenty-five", "thirty"], hard: ["thirteen", "thirty", "fourteen", "forty", "fifteen", "fifty"] },
  { tpl: "Anna ___ to school every day.", slot: ["walks", "runs", "cycles", "goes"] },
];
const SENT_GE6: typeof SENTENCES = [
  { tpl: "Last summer we went to the ___.", slot: ["beach", "mountains", "museum", "lake", "island"] },
  { tpl: "The train to London leaves from platform ___.", slot: ["two", "three", "four", "five", "twelve"], hard: ["thirteen", "thirty", "fourteen", "forty"] },
  { tpl: "I have a terrible ___.", slot: ["headache", "cough", "fever", "cold"] },
  { tpl: "Can you pass me the ___, please?", slot: ["salt", "sugar", "milk", "bread", "water"] },
];
const SENT_GE7: typeof SENTENCES = [
  { tpl: "I have never been to ___.", slot: ["Rome", "Paris", "London", "Dublin", "Madrid"] },
  { tpl: "If it rains, we will stay ___.", slot: ["at home", "in the park", "at school", "in the garden"] },
];

export function listeningDefs(grade: number): ExerciseDef<ExerciseLevel>[] {
  const p = `eng${grade}_`;
  const b = `E${grade}.3 Hörverstehen`;
  const pool = [...SENTENCES, ...(grade >= 6 ? SENT_GE6 : []), ...(grade >= 7 ? SENT_GE7 : [])];
  const list: ExerciseDef<ExerciseLevel>[] = [];

  list.push(def(`${p}listen_sentence`, b, t("Satz hören", "Ascolta la frase", "Listen to the sentence"), (level, rng) => {
    const s = pick(rng, pool);
    const slots = level === 3 && s.hard ? s.hard : s.slot;
    const words = sample(rng, [...new Set(slots.length >= 3 ? slots : s.slot)], 3);
    const heard = words[0];
    const opts = words.map((w) => s.tpl.replace("___", w));
    return mcEn({
      type: `${p}listen_sentence`, block: b, level, params: { tpl: s.tpl, heard }, tts: opts[0],
      prompt: t("Tippe auf 🔊 und höre gut zu. Welchen Satz hörst du?", "Tocca 🔊 e ascolta bene. Quale frase senti?", "Tap 🔊 and listen carefully. Which sentence do you hear?"),
      correct: opts[0], wrong: opts.slice(1),
      hint: t("Höre noch einmal: Tippe wieder auf 🔊.", "Ascolta di nuovo: tocca ancora 🔊.", "Listen again: tap 🔊."),
      solution: [same(opts[0])],
    }, rng);
  }));

  list.push(def(`${p}listen_number`, b, t("Zahl hören", "Ascolta il numero", "Listen to the number"), (level, rng) => {
    const max = grade === 5 ? 100 : 999;
    // livello 3: le coppie più confondibili (13 ↔ 30, 14 ↔ 40 …)
    const n = level === 1 ? ri(rng, 3, 20) : level === 2 ? ri(rng, 21, max)
      : rng() < 0.5 ? ri(rng, 13, 19) : ri(rng, 3, 9) * 10;
    const twin = n >= 13 && n <= 19 ? (n - 10) * 10 : n >= 30 && n % 10 === 0 && n <= 90 ? n / 10 + 10 : null;
    const near = [n + 1, n - 1, n + 10, n - 10, n + 100, n - 100].filter((x) => x > 0 && x <= max && x !== n && x !== twin);
    const wrong = [...(twin ? [twin] : []), ...sample(rng, near, 3)];
    return mcEn({
      type: `${p}listen_number`, block: b, level, params: { n }, tts: numberWords(n),
      prompt: t("Tippe auf 🔊. Welche Zahl hörst du?", "Tocca 🔊. Quale numero senti?", "Tap 🔊. Which number do you hear?"),
      correct: String(n), wrong: [...new Set(wrong.map(String))],
      hint: t("thirteen = 13, thirty = 30: achte auf die Betonung.", "thirteen = 13, thirty = 30: ascolta l'accento.", "thirteen = 13, thirty = 30: listen to the stress."),
      solution: [same(`${numberWords(n)} = ${n}`)],
    }, rng);
  }));

  if (grade <= 6) {
    list.push(def(`${p}listen_time`, b, t("Uhrzeit hören", "Ascolta l'ora", "Listen to the time"), (level, rng) => {
      const mins = level === 1 ? [0, 30, 15, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
      const m = pick(rng, mins), h = ri(rng, 1, 12);
      const { say, digits } = timeSpeech(h, m);
      const cand = [timeSpeech(h + 1, m), timeSpeech(h, m === 0 ? 30 : 60 - m), timeSpeech(h - 1, m === 0 ? 30 : 60 - m), timeSpeech(h, m === 0 ? 15 : (m + 30) % 60)].map((x) => x.digits);
      return mcEn({
        type: `${p}listen_time`, block: b, level, params: { h, m }, tts: say,
        prompt: t("Tippe auf 🔊. Wie spät ist es?", "Tocca 🔊. Che ore sono?", "Tap 🔊. What time is it?"),
        correct: digits, wrong: cand.filter((x) => x !== digits),
        hint: t("past = nach, to = vor: ten to four = 3:50, ten past four = 4:10.", "past = dopo, to = meno: ten to four = 3:50, ten past four = 4:10.", "past = after, to = before: ten to four = 3:50, ten past four = 4:10."),
        solution: [same(`${say} = ${digits}`)],
      }, rng);
    }));
  }

  list.push(def(`${p}listen_reply`, b, t("Frage hören, Antwort wählen", "Ascolta la domanda, scegli la risposta", "Listen and choose the reply"), (level, rng) => {
    const pairs = DIALOGS.filter((d) => d.g <= grade);
    const d = pick(rng, pairs);
    const others = pairs.filter((x) => x.group !== d.group);
    const wrong = sample(rng, others, 3).map((x) => x.a);
    return mcEn({
      type: `${p}listen_reply`, block: b, level, params: { q: d.q }, tts: d.q,
      prompt: t("Tippe auf 🔊. Welche Antwort passt?", "Tocca 🔊. Quale risposta è adatta?", "Tap 🔊. Which answer fits?"),
      correct: d.a, wrong,
      hint: t("Höre auf das Fragewort: What, Where, Who, When, How, Do you …?", "Ascolta la parola interrogativa: What, Where, Who, When, How, Do you …?", "Listen for the question word: What, Where, Who, When, How, Do you …?"),
      solution: [same(`${d.q} – ${d.a}`)],
    }, rng);
  }));
  return list;
}

// g = classe da cui compare; group = tipo di risposta (le opzioni sbagliate vengono da altri gruppi)
const DIALOGS: { q: string; a: string; group: string; g: number }[] = [
  { q: "How are you?", a: "I'm fine, thanks.", group: "feel", g: 5 },
  { q: "What's your name?", a: "My name is Tom.", group: "name", g: 5 },
  { q: "Where do you live?", a: "I live in Munich.", group: "place", g: 5 },
  { q: "How old are you?", a: "I'm twelve years old.", group: "age", g: 5 },
  { q: "What time is it?", a: "It's half past two.", group: "time", g: 5 },
  { q: "Do you like pizza?", a: "Yes, I do.", group: "do", g: 5 },
  { q: "Can you swim?", a: "Yes, I can.", group: "can", g: 5 },
  { q: "What's the weather like?", a: "It's sunny.", group: "weather", g: 5 },
  { q: "Who is that boy?", a: "He's my brother.", group: "who", g: 5 },
  { q: "Would you like some tea?", a: "Yes, please.", group: "offer", g: 5 },
  { q: "Where is the station?", a: "It's next to the bank.", group: "where", g: 6 },
  { q: "How much is the ticket?", a: "It's five euros.", group: "price", g: 6 },
  { q: "What did you do yesterday?", a: "I played football.", group: "past", g: 6 },
  { q: "Have you ever been to London?", a: "No, I haven't.", group: "perfect", g: 7 },
  { q: "What will you do tomorrow?", a: "I'll visit my grandma.", group: "future", g: 7 },
  { q: "Where are you from?", a: "I'm from Germany.", group: "from", g: 5 },
  { q: "When is your birthday?", a: "It's in May.", group: "date", g: 5 },
  { q: "What's your favourite colour?", a: "It's blue.", group: "colour", g: 5 },
  { q: "Have you got any pets?", a: "Yes, I've got a cat.", group: "pet", g: 5 },
  { q: "How many brothers have you got?", a: "I've got one brother.", group: "count", g: 5 },
  { q: "What do you do after school?", a: "I play with my friends.", group: "routine", g: 5 },
  { q: "Is this your book?", a: "No, it isn't.", group: "isit", g: 5 },
  { q: "Why are you so happy?", a: "Because it's Friday.", group: "why", g: 5 },
  { q: "Whose bag is this?", a: "It's Anna's bag.", group: "whose", g: 5 },
  { q: "What are you doing?", a: "I'm reading a comic.", group: "now", g: 5 },
  { q: "Shall we go to the park?", a: "Good idea!", group: "idea", g: 5 },
  { q: "Which school do you go to?", a: "I go to Park School.", group: "school", g: 5 },
];
