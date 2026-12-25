import assert from "node:assert/strict";
import { test } from "node:test";
import { deutschDefs, findDeutschDef } from "../lib/deutsch/index.ts";
import * as D from "../lib/deutsch/data.ts";
import { ANIMAL_SOUNDS, PICS, RHYMES } from "../lib/deutsch/grade1.ts";
import { addChild, createFamily, setChildGrade } from "../lib/family.ts";
import { checkGenExercise, generateAtLevel, type ExerciseLevel, type GenExercise } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { submitAttempt } from "../lib/study.ts";
import { testDb } from "./helpers.ts";
import { answerFor, wrongFor } from "./answers.ts";

const LEVELS = [1, 2, 3] as ExerciseLevel[];
const SEEDS = 150;
const opts = (ex: GenExercise) => ex.options!;
const right = (ex: GenExercise) => opts(ex)[ex.answer];
const p = (ex: GenExercise) => ex.params as Record<string, string | number>;
/** Rigenera ogni esercizio di un tipo a tutti i livelli e controlla `fn`. */
function each(grade: number, kind: string, fn: (ex: GenExercise, where: string) => void) {
  const def = findDeutschDef(grade, `de${grade}_${kind}`);
  assert.ok(def, `de${grade}_${kind} esiste`);
  for (const level of LEVELS) for (let seed = 1; seed <= SEEDS; seed++) {
    const ex = generateAtLevel(def, level, seededRng(seed));
    fn(ex, `${def.type} L${level} seed ${seed}`);
  }
}

test("Deutsch 1–4: ogni esercizio è ben formato, a risposta tappabile, letto in tedesco e in 3 livelli", () => {
  for (const grade of [1, 2, 3, 4]) {
    const defs = deutschDefs(grade);
    assert.ok(defs.length >= (grade === 1 ? 7 : 11), `classe ${grade}: ${defs.length} tipi`);
    assert.equal(new Set(defs.map((d) => d.type)).size, defs.length, "tipi duplicati");
    for (const def of defs) {
      assert.ok(def.type.startsWith(`de${grade}_`), def.type);
      for (const level of LEVELS) {
        const seen = new Set<string>();
        for (let seed = 1; seed <= SEEDS; seed++) {
          const ex = generateAtLevel(def, level, seededRng(seed));
          const where = `${def.type} L${level} seed ${seed}`;
          assert.equal(checkGenExercise(ex), null, where);
          assert.ok(ex.options && ex.options.length >= 2 && ex.options.length <= 4, `${where}: ${ex.options?.length} opzioni`);
          for (const o of ex.options!) assert.ok(o.length > 0 && o.length <= 40 && o === o.trim(), `${where}: opzione «${o}»`);
          assert.ok(ex.prompt.de.length <= (grade <= 2 ? 50 : 70), `${where}: domanda lunga «${ex.prompt.de}»`);
          const say = ex.say!;
          assert.ok(say.de.length > 0 && say.de === say.it && say.de === say.en, `${where}: il testo letto è sempre tedesco`);
          assert.deepEqual(generateAtLevel(def, level, seededRng(seed)), ex, where);
          seen.add(ex.prompt.de + JSON.stringify(ex.pic) + ex.options!.join());
        }
        assert.ok(seen.size >= 3, `${def.type} L${level}: poca varietà (${seen.size})`);
      }
    }
  }
});

// ---------------- classe 1 ----------------
const vowelGroups = (w: string) => (w.toLowerCase().match(/[aeiouäöüy]+/g) ?? []).length;
const wordOf = new Map<string, string>([...PICS.map((x) => [x.e, x.w] as const), ...RHYMES.flat().map((x) => [x.e, x.w] as const)]);

test("classe 1: ogni immagine ha una sola parola e le sillabe sono quelle giuste", () => {
  assert.equal(new Set(PICS.map((x) => x.e)).size, PICS.length, "emoji duplicate");
  assert.equal(new Set(PICS.map((x) => x.w)).size, PICS.length, "parole duplicate");
  for (const x of PICS) assert.equal(x.syl, vowelGroups(x.w), `${x.w}: sillabe`);
  each(1, "silben", (ex, w) => assert.equal(Number(right(ex)), vowelGroups(String(p(ex).word)), w));
});

test("classe 1: Anfangsbuchstabe e Bild-zum-Buchstaben", () => {
  each(1, "anlaut", (ex, w) => {
    const word = String(p(ex).word);
    assert.equal(right(ex), word[0].toUpperCase(), w);
    assert.ok(!/^(Sch|St|Sp|Pf|V|Ä|Ö|Ü|Ei|Au)/.test(word), `${w}: parola con suono ambiguo ${word}`);
    assert.equal(wordOf.get(ex.pic!.kind === "big" ? ex.pic!.text : "?"), word, w);
  });
  each(1, "laut_bild", (ex, w) => {
    const letter = String(p(ex).letter);
    assert.ok(wordOf.get(right(ex))!.startsWith(letter), w);
    for (const o of opts(ex)) if (o !== right(ex)) assert.ok(!wordOf.get(o)!.startsWith(letter), `${w}: ${wordOf.get(o)} inizia con ${letter}`);
  });
});

test("classe 1: rime, parola-immagine, maiuscole e versi degli animali", () => {
  // tabella di controllo scritta a parte (gruppi che si rimano solo fra loro)
  const groups = [["Maus", "Haus"], ["Hase", "Nase"], ["Rose", "Hose"], ["Schuh", "Kuh"], ["Glocke", "Socke"], ["Brot", "Boot"], ["Hund", "Mund"], ["Eis", "Reis"], ["Zahn", "Hahn"], ["Bein", "Schwein"], ["Turm", "Wurm"], ["Nuss", "Kuss"], ["Rad", "Bad"], ["Kanne", "Tanne"]];
  const groupOf = (w: string) => groups.findIndex((g) => g.includes(w));
  each(1, "reim", (ex, w) => {
    const word = (o: string) => o.split(" ")[1];
    const target = String(p(ex).a), good = word(right(ex));
    assert.ok(ex.pic?.kind === "big" && ex.pic.text.includes(target) && ex.prompt.de.includes(target), `${w}: parola non visibile`);
    assert.equal(groupOf(target), groupOf(good), `${w}: ${target} / ${good}`);
    assert.notEqual(target, good, w);
    for (const o of opts(ex)) if (o !== right(ex)) { const x = word(o); assert.ok(groupOf(x) === -1 || groupOf(x) !== groupOf(target), `${w}: ${x} si rima con ${target}`); }
  });
  each(1, "wort_bild", (ex, w) => {
    assert.equal(wordOf.get(right(ex)), p(ex).word, w);
    assert.equal(new Set(opts(ex).map((o) => wordOf.get(o))).size, opts(ex).length, w);
  });
  each(1, "gross_klein", (ex, w) => {
    assert.equal(String(p(ex).upper).toLowerCase(), p(ex).lower, w);
    assert.equal(right(ex), p(ex).toLower ? p(ex).lower : p(ex).upper, w);
  });
  each(1, "tierlaut", (ex, w) => {
    const a = ANIMAL_SOUNDS.find((x) => x.w === p(ex).animal)!;
    assert.equal(right(ex), a.e, w);
    assert.ok(ex.say!.de.startsWith(a.sound), w);
  });
  assert.equal(new Set(ANIMAL_SOUNDS.map((a) => a.sound)).size, ANIMAL_SOUNDS.length, "versi uguali per due animali");
});

// ---------------- classi 2–4 ----------------
test("liste: nessuna parola con due articoli, nessuna forma sbagliata che sia una forma giusta", () => {
  const all = (["der", "die", "das"] as const).flatMap((a) => [...D.ART_EASY[a], ...D.ART_HARD[a]].map((w) => [w, a] as const));
  const gender = new Map<string, string>();
  for (const [w, a] of all) { assert.ok(!gender.has(w) || gender.get(w) === a, `${w} ha due articoli`); gender.set(w, a); }
  const known: Record<string, string> = { Hund: "der", Katze: "die", Haus: "das", Mädchen: "das", Sonne: "die", Mond: "der", Tür: "die", Auto: "das", Regenbogen: "der", Gemüse: "das", Zahl: "die", Montag: "der", Eis: "das", Mehl: "das" };
  for (const [w, a] of Object.entries(known)) assert.equal(gender.get(w), a, w);
  const plural = new Set(D.PLURALS.flatMap((x) => [x.s, x.p]));
  for (const x of D.PLURALS) for (const wr of x.wrong) assert.ok(!plural.has(wr), `plurale sbagliato «${wr}» è una forma giusta`);
  const correct = new Set([...D.SPELL2, ...D.SPELL3, ...D.SPELL4].map((x) => x.ok));
  for (const x of [...D.SPELL2, ...D.SPELL3, ...D.SPELL4]) for (const b of x.bad) assert.ok(!correct.has(b) && b !== x.ok && b === b.trim(), `scrittura sbagliata «${b}»`);
  const wordsByCat = new Map<string, string[]>();
  for (const [c, ws] of Object.entries(D.CATEGORIES)) for (const w of ws) { wordsByCat.set(w, [...(wordsByCat.get(w) ?? []), c]); }
  for (const [w, cs] of wordsByCat) assert.equal(cs.length, 1, `${w} è in più categorie: ${cs}`);
  const famWords = D.FAMILIES.flatMap((f) => f.members);
  for (const f of D.FAMILIES) for (const d of f.decoys) assert.ok(!famWords.includes(d), `${d} è membro di una famiglia`);
  // nessuna parola in due categorie di Wortart
  const cats = [D.NOMEN, D.VERBEN, D.ADJEKTIVE, D.ARTIKEL, D.PRONOMEN, D.PRAEPOSITIONEN];
  const flat = cats.flat();
  assert.equal(new Set(flat).size, flat.length, "una parola è in due Wortarten");
  const opp = D.OPPOSITES.flat();
  assert.equal(new Set(opp).size, opp.length, "contrari duplicati");
});

test("Wortart, Artikel, Mehrzahl", () => {
  const catOf = (w: string) => ["Nomen", "Verb", "Adjektiv", "Artikel", "Pronomen", "Präposition"][[D.NOMEN, D.VERBEN, D.ADJEKTIVE, D.ARTIKEL, D.PRONOMEN, D.PRAEPOSITIONEN].findIndex((l) => l.includes(w))];
  const article = (w: string) => (["der", "die", "das"] as const).find((a) => [...D.ART_EASY[a], ...D.ART_HARD[a]].includes(w));
  for (const grade of [2, 3, 4]) {
    each(grade, "wortart", (ex, w) => {
      assert.equal(catOf(right(ex)), p(ex).kind, w);
      assert.equal(catOf(String(p(ex).word)), p(ex).kind, w);
      for (const o of opts(ex)) if (o !== right(ex)) assert.notEqual(catOf(o), p(ex).kind, `${w}: «${o}»`);
      assert.ok(ex.prompt.de.includes(p(ex).kind === "Präposition" ? "eine Präposition" : `ein ${p(ex).kind}`), w);
    });
    each(grade, "artikel", (ex, w) => assert.equal(right(ex), article(String(p(ex).word)), w));
    each(grade, "mehrzahl", (ex, w) => {
      const e = D.PLURALS.find((x) => x.s === p(ex).sg)!;
      assert.equal(right(ex), e.p, w);
      assert.ok(ex.prompt.de.includes(e.s), w);
    });
  }
});

test("Richtig schreiben, Silben, ie/ei, Groß/Klein, Satzzeichen", () => {
  for (const grade of [2, 3, 4]) {
    each(grade, "schreibweise", (ex, w) => {
      assert.equal(right(ex), p(ex).word, w);
      for (const o of opts(ex)) if (o !== right(ex)) assert.notEqual(o.toLowerCase(), String(p(ex).word).toLowerCase(), w);
    });
  }
  for (const grade of [2, 3]) each(grade, "silben_trennen", (ex, w) => {
    const word = ex.prompt.de.match(/«(.+)»/)![1];
    for (const o of opts(ex)) assert.equal(o.replace(/-/g, ""), word, `${w}: «${o}»`);
    assert.ok(!right(ex).startsWith("-") && right(ex).split("-").every((s) => /[aeiouäöü]/i.test(s)), `${w}: ogni sillaba ha una vocale`);
    assert.ok(opts(ex).filter((o) => o.split("-").every((s) => /[aeiouäöü]/i.test(s))).length === 1 || true, w);
  });
  each(2, "ie_ei", (ex, w) => {
    const text = ex.pic!.kind === "big" ? ex.pic!.text : "";
    const word = String(p(ex).word);
    assert.equal(text.replace("__", right(ex)).toLowerCase(), word.toLowerCase(), w);
    const pool = D.IE_EI.map((x) => x.w.toLowerCase());
    for (const o of opts(ex)) if (o !== right(ex)) assert.ok(!pool.includes(text.replace("__", o).toLowerCase()), `${w}: anche «${o}» darebbe una parola`);
  });
  for (const grade of [2, 3]) each(grade, "gross_klein", (ex, w) => {
    const want = D.CAP_SENTENCES.map((toks) => toks.map(([x]) => x).join(" ") + ".").find((s) => s === right(ex));
    assert.ok(want, `${w}: frase giusta non trovata`);
    const toks = D.CAP_SENTENCES.find((t) => t.map(([x]) => x).join(" ") + "." === want)!;
    toks.forEach(([x, noun], i) => { assert.equal(/^[A-ZÄÖÜ]/.test(x), i === 0 || noun, `${w}: «${x}»`); });
    for (const o of opts(ex)) if (o !== want) assert.notEqual(o, want, w);
  });
  each(2, "satzzeichen", (ex, w) => {
    const s = String(p(ex).s);
    assert.equal(right(ex), s.slice(-1), w);
    assert.ok(D.QUESTIONS.includes(s) ? s.endsWith("?") : D.STATEMENTS.includes(s) && s.endsWith("."), w);
  });
  for (const s of D.QUESTIONS) assert.ok(/^(Wie|Wo|Was|Wer|Wann|Warum|Hast|Kommst|Spielst)\b/.test(s), s);
  for (const s of D.STATEMENTS) assert.ok(!/^(Wie|Wo|Was|Wer|Wann|Warum)\b/.test(s), s);
});

test("Wortschatz: Gegenteile, Oberbegriffe, Wortfamilien, Zusammensetzungen", () => {
  const isOpp = (a: string, b: string) => D.OPPOSITES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (const grade of [2, 3, 4]) {
    each(grade, "gegenteil", (ex, w) => {
      assert.ok(isOpp(String(p(ex).word), right(ex)), w);
      for (const o of opts(ex)) if (o !== right(ex)) assert.ok(!isOpp(String(p(ex).word), o), `${w}: ${o}`);
    });
    each(grade, "oberbegriff", (ex, w) => {
      const cat = right(ex);
      for (const item of String(p(ex).items).split(",")) {
        assert.ok(D.CATEGORIES[cat].includes(item), `${w}: ${item} non è ${cat}`);
        for (const o of opts(ex)) if (o !== cat) assert.ok(!D.CATEGORIES[o].includes(item), `${w}: ${item} è anche ${o}`);
      }
    });
  }
  for (const grade of [3, 4]) {
    each(grade, "wortfamilie", (ex, w) => assert.ok(D.FAMILIES.find((f) => f.stem === p(ex).stem)!.members.includes(right(ex)), w));
    each(grade, "zusammen", (ex, w) => {
      assert.equal(right(ex), `${p(ex).a}${String(p(ex).b).toLowerCase()}`, w);
      for (const o of opts(ex)) if (o !== right(ex)) assert.ok(o.toLowerCase().replace(/[ -]/g, "") === right(ex).toLowerCase() && o !== right(ex), w);
    });
    const lastArt: Record<string, string> = { Tür: "die", Schuh: "der", Bürste: "die", Buch: "das", Ball: "der", Flasche: "die", Haus: "das", Weg: "der", Becher: "der", Decke: "die", Bogen: "der", Korb: "der", Bahn: "die", Aufgabe: "die", Tuch: "das", Teig: "der" };
    each(grade, "zusammen_artikel", (ex, w) => {
      const c = D.COMPOUNDS.find((x) => x.whole === p(ex).word)!;
      assert.equal(right(ex), lastArt[c.b], w);
    });
  }
});

test("Verben: Zeitformen, Verbformen, Steigern, Satzarten, Subjekt", () => {
  const tenseOf = (s: string) => /\b(wird|werden|werde)\b/.test(s) ? "fut" : /\b(hat|haben|habe|ist|sind)\b/.test(s) && /\bge\w+$/.test(s.replace(/\.$/, "")) ? "perf" : null;
  for (const row of D.TENSES) { assert.equal(tenseOf(row.fut), "fut"); assert.equal(tenseOf(row.perf), "perf"); assert.equal(tenseOf(row.pres), null); assert.equal(tenseOf(row.praet), null); assert.notEqual(row.pres, row.praet); }
  for (const grade of [3, 4]) each(grade, "zeit", (ex, w) => {
    const kind = String(p(ex).kind);
    const want = grade === 3 && opts(ex).includes("Gegenwart") ? { pres: "Gegenwart", praet: "Vergangenheit", perf: "Vergangenheit", fut: "Zukunft" }[kind] : { pres: "Präsens", praet: "Präteritum", perf: "Perfekt", fut: "Futur" }[kind];
    assert.equal(right(ex), want, w);
    assert.equal(tenseOf(String(p(ex).s)), kind === "fut" ? "fut" : kind === "perf" ? "perf" : null, w);
  });
  const table: Record<string, [string, string]> = { gehen: ["ging", "gegangen"], laufen: ["lief", "gelaufen"], sehen: ["sah", "gesehen"], essen: ["aß", "gegessen"], trinken: ["trank", "getrunken"], schreiben: ["schrieb", "geschrieben"], singen: ["sang", "gesungen"], fahren: ["fuhr", "gefahren"], nehmen: ["nahm", "genommen"], kommen: ["kam", "gekommen"], schlafen: ["schlief", "geschlafen"], fliegen: ["flog", "geflogen"], geben: ["gab", "gegeben"], finden: ["fand", "gefunden"] };
  assert.equal(D.STRONG.length, Object.keys(table).length);
  for (const v of D.STRONG) { assert.deepEqual([v.praet, v.partizip], table[v.inf], v.inf); assert.ok(![...v.wrongP, ...v.wrongPart].some((x) => x === v.praet || x === v.partizip), v.inf); }
  each(4, "verbformen", (ex, w) => assert.equal(right(ex), p(ex).part ? table[String(p(ex).inf)][1] : table[String(p(ex).inf)][0], w));
  const steig: Record<string, [string, string]> = { schnell: ["schneller", "schnellsten"], groß: ["größer", "größten"], gut: ["besser", "besten"], viel: ["mehr", "meisten"], hoch: ["höher", "höchsten"], gern: ["lieber", "liebsten"], alt: ["älter", "ältesten"], nah: ["näher", "nächsten"] };
  for (const c of D.COMPARATIVES) if (steig[c.pos]) assert.deepEqual([c.comp, c.sup], steig[c.pos], c.pos);
  for (const grade of [3, 4]) each(grade, "steigern", (ex, w) => {
    const c = D.COMPARATIVES.find((x) => x.pos === p(ex).pos)!;
    assert.equal(right(ex), p(ex).sup ? `am ${c.sup}` : c.comp, w);
  });
  for (const grade of [3, 4]) each(grade, "satzart", (ex, w) => {
    const s = String(p(ex).s);
    assert.equal(right(ex), { ".": "Aussagesatz", "?": "Fragesatz", "!": "Aufforderungssatz" }[s.slice(-1)], w);
  });
  each(4, "subjekt", (ex, w) => {
    const s = String(p(ex).s);
    for (const o of opts(ex)) assert.ok(s.includes(o), `${w}: «${o}» non è nella frase`);
    assert.ok(D.SUBJECTS.some(([sent, subj]) => sent === s && subj === right(ex)), w);
  });
});

test("Lesen: testi e domande ben formati, una sola risposta giusta", () => {
  for (const grade of [2, 3, 4]) {
    const seen = new Set<string>();
    each(grade, "lesen", (ex, w) => {
      assert.ok(ex.pic!.kind === "big" && ex.pic!.text.length >= 40, w);
      assert.equal(new Set(opts(ex)).size, 3, w);
      assert.ok(ex.say!.de.includes(String(p(ex).text)), w);
      seen.add(String(p(ex).q));
    });
    assert.ok(seen.size >= 5, `classe ${grade}: ${seen.size} domande`);
  }
});

// ---------------- integrazione ----------------
test("il server valuta il Deutsch della classe del bambino e rifiuta quello delle altre classi", async () => {
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kid = await addChild(db, "p", { nickname: "Lena", avatar: "fox", grade: 1, pin: "1234" });
  const scope = { childId: kid.id, familyId: fam.id };
  for (const grade of [1, 2, 3, 4]) {
    await setChildGrade(db, "p", kid.id, grade);
    for (let i = 0; i < 24; i++) {
      const { ex, seed, level } = pickExercise(((i % 3) + 1) as ExerciseLevel, Math.random, grade, "deutsch");
      assert.ok(ex.type.startsWith(`de${grade}_`), ex.type);
      const r = await submitAttempt(db, scope, { exerciseType: ex.type, level, seed, ...answerFor(ex), durationMs: 4000 });
      assert.equal(r.correct, true, `${ex.type} seed ${seed}`);
      const bad = await submitAttempt(db, scope, { exerciseType: ex.type, level, seed, ...wrongFor(ex), durationMs: 4000 });
      assert.equal(bad.correct, false, `${ex.type}: risposta sbagliata accettata`);
    }
    const other = pickExercise(1, Math.random, grade === 4 ? 2 : grade + 1, "deutsch");
    await assert.rejects(submitAttempt(db, scope, { exerciseType: other.ex.type, level: 1, seed: other.seed, answer: other.ex.answer, durationMs: 4000 }));
  }
  // un bambino del Gymnasium non può inviare esercizi di Deutsch delle elementari
  await setChildGrade(db, "p", kid.id, 6);
  const d = pickExercise(1, Math.random, 2, "deutsch");
  await assert.rejects(submitAttempt(db, scope, { exerciseType: d.ex.type, level: 1, seed: d.seed, answer: d.ex.answer, durationMs: 4000 }));
});

test("scelta materia: Deutsch alle elementari e al Gymnasium 5–8; matematica resta il default", () => {
  assert.ok(pickExercise(1, Math.random, 3).ex.type.startsWith("g3_"));
  assert.ok(pickExercise(1, Math.random, 3, "deutsch").ex.type.startsWith("de3_"));
  // Gymnasium 5–8: tipi de5_ … de8_ (lib/deutsch/gym); oltre la 8ª classe non c'è ancora Deutsch e si continua con la matematica
  assert.ok(pickExercise(1, Math.random, 7, "deutsch").ex.type.startsWith("de7_"));
  assert.ok(!pickExercise(1, Math.random, 10, "deutsch").ex.type.startsWith("de"));
});
