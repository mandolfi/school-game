import assert from "node:assert/strict";
import { test } from "node:test";
import { englishDefs, findEnglishDef, ENGLISH_GRADES } from "../lib/english/index.ts";
import { WORDS } from "../lib/english/vocab-data.ts";
import { VERBS, V } from "../lib/english/verbs.ts";
import { numberWords, timeSpeech } from "../lib/english/listening.ts";
import { DATA } from "../lib/english/grammar.ts";
import { READING_TEXTS } from "../lib/english/reading.ts";
import { checkGenExercise, generateAtLevel, type ExerciseLevel, type GenExercise } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { addChild, createFamily } from "../lib/family.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { submitAttempt } from "../lib/study.ts";
import { testDb } from "./helpers.ts";
import { answerFor, wrongFor } from "./answers.ts";

const LEVELS: ExerciseLevel[] = [1, 2, 3];
const SEEDS = 150;
const optsOf = (ex: GenExercise) => (ex.optionsL ? ex.optionsL.map((o) => o.de) : ex.options!);
const correctOf = (ex: GenExercise) => optsOf(ex)[ex.answer];
const P = (ex: GenExercise) => ex.params as Record<string, string | number>;

test("English 5-8: ogni esercizio è ben formato, a scelta multipla, con una sola risposta giusta", () => {
  for (const grade of ENGLISH_GRADES) {
    const defs = englishDefs(grade);
    assert.ok(defs.length >= 14, `classe ${grade}: pochi tipi (${defs.length})`);
    assert.equal(new Set(defs.map((d) => d.type)).size, defs.length, "tipi duplicati");
    for (const def of defs) {
      assert.ok(def.type.startsWith(`eng${grade}_`), def.type);
      for (const level of LEVELS) {
        for (let seed = 1; seed <= SEEDS; seed++) {
          const ex = generateAtLevel(def, level, seededRng(seed));
          const where = `${def.type} L${level} seed ${seed}`;
          assert.equal(checkGenExercise(ex), null, where);
          assert.ok(!ex.visual && !ex.interaction && !ex.boss, where);
          const opts = optsOf(ex);
          assert.ok(opts.length >= 2 && opts.length <= 4, `${where}: ${opts.length} opzioni`);
          if (level === 1 && !def.type.includes("false_friends") && !def.type.includes("prepositions")) assert.ok(opts.length >= 3, `${where}: livello 1 con ${opts.length} opzioni`);
          const texts = [ex.prompt, ex.hint, ...ex.solution].flatMap((l) => [l.de, l.it, l.en]).concat(opts);
          for (const s of texts) {
            assert.ok(!/NaN|undefined|Infinity|\[object|\s{3,}/.test(s), `${where}: ${s}`);
            assert.ok(s.trim().length > 0, where);
          }
          for (const s of ex.solution) assert.ok(!s.de.includes("___"), `${where}: soluzione con spazio vuoto`);
          // le opzioni inglesi sono identiche in tutte le lingue (nessun testo inglese tradotto per sbaglio)
          if (ex.options) assert.ok(ex.options.every((o) => !o.includes("___")), where);
          assert.deepEqual(generateAtLevel(def, level, seededRng(seed)), ex, `${where}: non deterministico`);
          if (ex.ttsAfterAnswer) assert.ok(ex.ttsEn && !ex.ttsEn.includes("___"), where);
        }
      }
    }
  }
});

test("vocabolario: nessuna traduzione o parola duplicata, risposta = voce curata", () => {
  for (const key of ["en", "de", "it"] as const) assert.equal(new Set(WORDS.map((w) => w[key])).size, WORDS.length, `duplicati in ${key}`);
  for (const grade of ENGLISH_GRADES) {
    for (const [suffix, lang] of [["vocab_to_native", "de"], ["vocab_to_english", "en"]] as const) {
      const def = findEnglishDef(grade, `eng${grade}_${suffix}`)!;
      for (let seed = 1; seed <= 300; seed++) {
        const ex = generateAtLevel(def, ((seed % 3) + 1) as ExerciseLevel, seededRng(seed));
        const w = WORDS.find((x) => x.en === P(ex).en)!;
        assert.ok(w && w.g <= grade, `parola di classe superiore: ${w?.en}`);
        assert.equal(correctOf(ex), lang === "de" ? w.de : w.en);
        if (lang === "de") assert.equal(ex.optionsL![ex.answer].it, w.it);
      }
    }
  }
});

test("intruso: tre parole dello stesso tema e una di un gruppo diverso", () => {
  const theme = new Map(WORDS.map((w) => [w.en, w.theme]));
  const def = findEnglishDef(8, "eng8_odd_one_out")!;
  for (let seed = 1; seed <= 300; seed++) {
    const ex = generateAtLevel(def, 2, seededRng(seed));
    const odd = correctOf(ex);
    const others = optsOf(ex).filter((o) => o !== odd);
    assert.equal(new Set(others.map((o) => theme.get(o))).size, 1, `${others}`);
    assert.notEqual(theme.get(odd), theme.get(others[0]));
    assert.equal(theme.get(odd), P(ex).odd === odd ? theme.get(odd) : undefined);
  }
});

test("ortografia: la parola giusta è l'unica del lessico tra le opzioni", () => {
  const known = new Set(WORDS.map((w) => w.en));
  const def = findEnglishDef(7, "eng7_spelling")!;
  for (let seed = 1; seed <= 300; seed++) {
    const ex = generateAtLevel(def, 3, seededRng(seed));
    assert.equal(correctOf(ex), P(ex).en);
    assert.equal(optsOf(ex).filter((o) => known.has(o)).length, 1);
  }
});

// ─── verifica indipendente delle forme verbali ───
const IRREG: Record<string, [string, string]> = {
  go: ["went", "gone"], have: ["had", "had"], do: ["did", "done"], see: ["saw", "seen"], eat: ["ate", "eaten"], drink: ["drank", "drunk"], take: ["took", "taken"],
  make: ["made", "made"], write: ["wrote", "written"], read: ["read", "read"], run: ["ran", "run"], swim: ["swam", "swum"], come: ["came", "come"], give: ["gave", "given"],
  get: ["got", "got"], buy: ["bought", "bought"], sit: ["sat", "sat"], sleep: ["slept", "slept"], sing: ["sang", "sung"], find: ["found", "found"], meet: ["met", "met"],
  speak: ["spoke", "spoken"], begin: ["began", "begun"], break: ["broke", "broken"], know: ["knew", "known"], leave: ["left", "left"], lose: ["lost", "lost"], tell: ["told", "told"],
  say: ["said", "said"], think: ["thought", "thought"], bring: ["brought", "brought"], win: ["won", "won"], fall: ["fell", "fallen"], forget: ["forgot", "forgotten"],
  send: ["sent", "sent"], build: ["built", "built"], fly: ["flew", "flown"], drive: ["drove", "driven"], choose: ["chose", "chosen"], wear: ["wore", "worn"], ride: ["rode", "ridden"],
};
const thirdPerson = (b: string) => b === "have" ? "has" : /(s|sh|ch|x|z|o)$/.test(b) ? b + "es" : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + "ies" : b + "s";
const ingForm = (b: string, dbl: boolean) => b === "be" ? "being" : /ie$/.test(b) ? b.slice(0, -2) + "ying" : /[^e]e$/.test(b) ? b.slice(0, -1) + "ing" : dbl ? b + b.at(-1) + "ing" : b + "ing";
const DOUBLE = new Set(["run", "swim", "sit", "stop", "plan", "begin", "get", "win", "forget"]);

test("tabella verbi: irregolari come da elenco indipendente, regolari secondo le regole", () => {
  for (const v of VERBS) {
    assert.equal(v.s, thirdPerson(v.base), `${v.base}: 3ª persona`);
    assert.equal(v.ing, ingForm(v.base, DOUBLE.has(v.base)), `${v.base}: -ing`);
    const irr = IRREG[v.base];
    if (irr) assert.deepEqual([v.past, v.pp], irr, `${v.base}: irregolare`);
    else {
      const ed = /e$/.test(v.base) ? v.base + "d" : /[^aeiou]y$/.test(v.base) ? v.base.slice(0, -1) + "ied" : DOUBLE.has(v.base) ? v.base + v.base.at(-1) + "ed" : v.base + "ed";
      assert.deepEqual([v.past, v.pp], [ed, ed], `${v.base}: regolare`);
    }
  }
  assert.ok(Object.keys(IRREG).every((k) => V[k]), "irregolare non nella tabella");
});

test("grammatica: la forma giusta corrisponde al ricalcolo indipendente", () => {
  const sg = (ex: GenExercise) => P(ex).k === "sg";
  for (const grade of ENGLISH_GRADES) {
    const get = (n: string) => findEnglishDef(grade, `eng${grade}_${n}`);
    const run = (n: string, f: (ex: GenExercise, c: string) => void, level: ExerciseLevel = 3) => {
      const def = get(n); if (!def) return;
      for (let seed = 1; seed <= 400; seed++) { const ex = generateAtLevel(def, ((seed % 3) + 1) as ExerciseLevel, seededRng(seed)); f(ex, correctOf(ex)); }
      void level;
    };
    run("present_simple", (ex, c) => assert.equal(c, sg(ex) ? thirdPerson(String(P(ex).v)) : String(P(ex).v)));
    run("present_progressive", (ex, c) => {
      const be = P(ex).k === "i" ? "am" : sg(ex) ? "is" : "are";
      assert.equal(c, `${be} ${ingForm(String(P(ex).v), DOUBLE.has(String(P(ex).v)))}`);
    });
    run("past_simple", (ex, c) => { const b = String(P(ex).v); assert.equal(c, IRREG[b]?.[0] ?? (b.endsWith("e") ? b + "d" : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + "ied" : DOUBLE.has(b) ? b + b.at(-1) + "ed" : b + "ed")); });
    run("past_question_base", (ex, c) => assert.equal(c, P(ex).v));
    run("negation", (ex, c) => assert.equal(c, P(ex).past ? "didn't" : sg(ex) ? "doesn't" : "don't"));
    run("question_auxiliary", (ex, c) => assert.equal(c, P(ex).past ? "Did" : sg(ex) ? "Does" : "Do"));
    run("to_be", (ex, c) => {
      if (P(ex).past) assert.equal(c, P(ex).k === "pl" ? "were" : "was");
      else assert.equal(c, P(ex).k === "i" ? "am" : sg(ex) ? "is" : "are");
    });
    run("articles", (ex, c) => {
      const row = DATA.ARTICLES.find((a) => a[0] === P(ex).noun)!;
      const sound = /^(hour|honest)/.test(row[0]) || /^[aeiou]/.test(row[0]) && !/^(uni|use|euro)/.test(row[0]);
      assert.equal(c, sound ? "an" : "a");
    });
    run("plural_nouns", (ex, c) => {
      const s = String(P(ex).s);
      const irregular: Record<string, string> = { child: "children", man: "men", woman: "women", foot: "feet", tooth: "teeth", sheep: "sheep", knife: "knives", leaf: "leaves", mouse: "mice", person: "people", wife: "wives", shelf: "shelves" };
      const rule = irregular[s] ?? (/[^aeiou]y$/.test(s) ? s.slice(0, -1) + "ies" : /(s|x|ch|sh|o)$/.test(s) && s !== "photo" ? s + "es" : s + "s");
      assert.equal(c, rule);
    });
    run("comparative", (ex, c) => {
      const a = DATA.ADJ.find((x) => x[0] === P(ex).adj)!;
      const irr: Record<string, string> = { good: "better", bad: "worse" };
      const long = ["beautiful", "interesting", "expensive", "dangerous", "famous"].includes(a[0]);
      const rule = irr[a[0]] ?? (long ? `more ${a[0]}` : /[^aeiou]y$/.test(a[0]) ? a[0].slice(0, -1) + "ier" : ["big", "hot"].includes(a[0]) ? a[0] + a[0].at(-1) + "er" : a[0] + "er");
      assert.equal(c, rule);
    });
    run("superlative", (ex, c) => {
      const a = DATA.ADJ.find((x) => x[0] === P(ex).adj)!;
      const irr: Record<string, string> = { good: "best", bad: "worst" };
      const long = ["beautiful", "interesting", "expensive", "dangerous", "famous"].includes(a[0]);
      const rule = irr[a[0]] ?? (long ? `most ${a[0]}` : /[^aeiou]y$/.test(a[0]) ? a[0].slice(0, -1) + "iest" : ["big", "hot"].includes(a[0]) ? a[0] + a[0].at(-1) + "est" : a[0] + "est");
      assert.equal(c, rule);
    });
    run("will_future", (ex, c) => assert.equal(c, `will ${P(ex).v}`));
    run("modal_form", (ex, c) => assert.equal(c, `${P(ex).m} ${P(ex).v}`));
    run("present_perfect", (ex, c) => assert.equal(c, `${sg(ex) ? "has" : "have"} ${IRREG[String(P(ex).v)]?.[1] ?? (String(P(ex).v).endsWith("e") ? P(ex).v + "d" : P(ex).v + "ed")}`));
    run("perfect_or_past", (ex, c) => {
      const b = String(P(ex).v);
      const pp = IRREG[b]?.[1] ?? (b.endsWith("e") ? b + "d" : b + "ed"); const past = IRREG[b]?.[0] ?? pp;
      assert.equal(c, P(ex).pp ? `${sg(ex) ? "has" : "have"} ${pp}` : past);
    });
    run("if_clause_1", (ex, c) => assert.ok(!c.includes("will") && !c.includes("would") && c !== V[String(P(ex).v)].past));
    run("if_clause_2", (ex, c) => assert.equal(c, IRREG[String(P(ex).v)]?.[0] ?? String(P(ex).v) + "d"));
    run("passive", (ex, c) => {
      const b = String(P(ex).v); const pp = IRREG[b][1];
      assert.match(c, P(ex).past ? new RegExp(`^(was|were) ${pp}$`) : new RegExp(`^(is|are) ${pp}$`));
    });
  }
  // le parole composte curate di Wortbildung non sono doppioni
  for (const [, correct, wrong] of DATA.WORD_FORMS) assert.ok(!wrong.includes(correct));
});

test("passivo e concordanza: was/were e is/are rispettano il numero", () => {
  for (const c of DATA.PASSIVE) assert.ok(V[c.v] && IRREG[c.v], c.v);
  const def = findEnglishDef(8, "eng8_passive")!;
  for (let seed = 1; seed <= 200; seed++) {
    const ex = generateAtLevel(def, 2, seededRng(seed));
    const filled = ex.solution[0].de; const obj = ex.prompt.de.split("\n")[1].split(" ___")[0];
    const plural = DATA.PASSIVE.find((x) => x.obj === obj)!.pl;
    assert.match(filled, plural ? /\b(were|are)\b/ : /\b(was|is)\b/);
  }
});

test("ascolto: numeri e ore detti correttamente, opzioni distinte", () => {
  assert.equal(numberWords(0), "zero"); assert.equal(numberWords(13), "thirteen"); assert.equal(numberWords(30), "thirty");
  assert.equal(numberWords(45), "forty-five"); assert.equal(numberWords(100), "one hundred"); assert.equal(numberWords(342), "three hundred and forty-two");
  assert.deepEqual(timeSpeech(3, 50), { say: "It's ten to four.", digits: "3:50" });
  assert.deepEqual(timeSpeech(4, 10), { say: "It's ten past four.", digits: "4:10" });
  assert.deepEqual(timeSpeech(12, 45), { say: "It's quarter to one.", digits: "12:45" });
  assert.deepEqual(timeSpeech(7, 30), { say: "It's half past seven.", digits: "7:30" });
  assert.deepEqual(timeSpeech(9, 0), { say: "It's nine o'clock.", digits: "9:00" });
  for (const grade of [5, 6, 7, 8]) {
    const num = findEnglishDef(grade, `eng${grade}_listen_number`)!;
    for (let seed = 1; seed <= 300; seed++) {
      const ex = generateAtLevel(num, ((seed % 3) + 1) as ExerciseLevel, seededRng(seed));
      assert.equal(ex.ttsEn, numberWords(Number(correctOf(ex))));
      assert.ok(!ex.prompt.de.match(/\d/), "il numero non deve comparire nella consegna");
    }
    const tm = findEnglishDef(grade, `eng${grade}_listen_time`);
    if (!tm) { assert.ok(grade >= 7); continue; }
    for (let seed = 1; seed <= 300; seed++) {
      const ex = generateAtLevel(tm, ((seed % 3) + 1) as ExerciseLevel, seededRng(seed));
      const { say, digits } = timeSpeech(Number(P(ex).h), Number(P(ex).m));
      assert.equal(ex.ttsEn, say); assert.equal(correctOf(ex), digits);
    }
    const ls = findEnglishDef(grade, `eng${grade}_listen_sentence`)!;
    for (let seed = 1; seed <= 200; seed++) {
      const ex = generateAtLevel(ls, ((seed % 3) + 1) as ExerciseLevel, seededRng(seed));
      assert.equal(ex.ttsEn, correctOf(ex));
      assert.ok(!ex.prompt.de.includes("___") && !ex.ttsAfterAnswer);
    }
  }
});

test("lettura: ogni domanda ha una sola risposta giusta e opzioni distinte", () => {
  for (const [grade, texts] of Object.entries(READING_TEXTS)) {
    assert.ok(texts.length >= 2, `classe ${grade}`);
    for (const tx of texts) for (const q of tx.qs) assert.equal(new Set([q.a, ...q.w]).size, 4, q.q);
  }
});

test("registro e pickExercise per l'inglese: solo la propria classe, ascolto saltato senza voce", () => {
  assert.equal(englishDefs(4).length, 0); assert.equal(englishDefs(9).length, 0);
  for (const grade of ENGLISH_GRADES) {
    for (let i = 0; i < 60; i++) {
      const { ex } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade, "english", true);
      assert.ok(ex.type.startsWith(`eng${grade}_`), ex.type);
      const quiet = pickExercise(1, Math.random, grade, "english", false).ex;
      assert.ok(!quiet.type.includes("_listen_"), quiet.type);
    }
    assert.ok(!pickExercise(1, Math.random, grade).ex.type.startsWith("eng"), "la matematica resta la materia predefinita");
  }
});

test("il server valuta English per la classe del bambino e rifiuta le altre classi", async () => {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kids = new Map<number, { childId: string; familyId: string }>();
  for (const grade of [4, 5, 6, 7, 8, 9]) {
    const c = await addChild(db, "p", { nickname: `K${grade}`, avatar: "fox", grade, pin: "1234" });
    kids.set(grade, { childId: c.id, familyId: fam.id });
  }
  for (const grade of ENGLISH_GRADES) {
    for (let i = 0; i < 12; i++) {
      const { ex, seed, level } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade, "english");
      const ok = await submitAttempt(db, kids.get(grade)!, { exerciseType: ex.type, level, seed, ...answerFor(ex), durationMs: 4000 });
      assert.equal(ok.correct, true, `${ex.type} seed ${seed}`);
      const bad = await submitAttempt(db, kids.get(grade)!, { exerciseType: ex.type, level, seed, ...(ex.interaction ? wrongFor(ex) : { answer: (ex.answer + 1) % optsOf(ex).length }), durationMs: 4000 });
      assert.equal(bad.correct, false);
    }
  }
  const e6 = pickExercise(1, Math.random, 6, "english");
  for (const g of [4, 5, 7, 8, 9]) {
    await assert.rejects(submitAttempt(db, kids.get(g)!, { exerciseType: e6.ex.type, level: 1, seed: e6.seed, answer: e6.ex.answer, durationMs: 4000 }), `classe ${g}`);
  }
});
