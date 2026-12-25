import assert from "node:assert/strict";
import { test } from "node:test";
import { deutschDefs } from "../lib/deutsch/index.ts";
import { GRADE5_DEFS, GRADE6_DEFS, GRADE7_DEFS, GRADE8_DEFS } from "../lib/deutsch/gym/index.ts";
import { CAPS, KOMMA as _K, capsVariants, commaVariants } from "../lib/deutsch/gym/gen.ts";
import * as G from "../lib/deutsch/gym/grammatik.ts";
import * as G2 from "../lib/deutsch/gym/grammatik2.ts";
import * as R from "../lib/deutsch/gym/rechtschreibung.ts";
import { TEXTE5, TEXTE6, TEXTE7, TEXTE8 } from "../lib/deutsch/gym/texte.ts";
import { checkItems, checkLabels, remap, umlautLast, type Item, type LabelItem } from "../lib/deutsch/gym/util.ts";
import { addChild, createFamily } from "../lib/family.ts";
import { checkGenExercise, generateAtLevel, type ExerciseLevel, type GenExercise } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";
import { pickExercise } from "../lib/pick-exercise.ts";
import { submitAttempt } from "../lib/study.ts";
import { subjectsForGrade } from "../lib/subjects/index.ts";
import { testDb } from "./helpers.ts";
import { answerFor, wrongFor } from "./answers.ts";

const LEVELS: ExerciseLevel[] = [1, 2, 3];
const SEEDS = 200;
const ALL: [number, typeof GRADE5_DEFS][] = [[5, GRADE5_DEFS], [6, GRADE6_DEFS], [7, GRADE7_DEFS], [8, GRADE8_DEFS]];
const right = (ex: GenExercise) => ex.options![ex.answer];
const P = (ex: GenExercise) => ex.params as Record<string, string | number>;
function each(grade: number, kind: string, fn: (ex: GenExercise, where: string) => void) {
  const def = deutschDefs(grade).find((d) => d.type === `de${grade}_${kind}`);
  assert.ok(def, `de${grade}_${kind} esiste`);
  for (const level of LEVELS) for (let seed = 1; seed <= SEEDS; seed++) {
    fn(generateAtLevel(def, level, seededRng(seed)), `${def.type} L${level} seed ${seed}`);
  }
}

test("Deutsch Gymnasium 5–8: ogni esercizio è ben formato, a scelta multipla, DE/IT/EN, deterministico", () => {
  for (const [grade, defs] of ALL) {
    assert.ok(defs.length >= 18, `classe ${grade}: ${defs.length} tipi`);
    assert.equal(new Set(defs.map((d) => d.type)).size, defs.length, "tipi duplicati");
    for (const def of defs) {
      assert.ok(def.type.startsWith(`de${grade}_`), def.type);
      for (const level of LEVELS) {
        const prompts = new Set<string>();
        for (let seed = 1; seed <= SEEDS; seed++) {
          const ex = generateAtLevel(def, level, seededRng(seed));
          const where = `${def.type} L${level} seed ${seed}`;
          assert.equal(checkGenExercise(ex), null, where);
          assert.equal(ex.level, level, where);
          assert.ok(!ex.visual && !ex.interaction && !ex.boss && !ex.pic, where);
          assert.ok(ex.options && ex.options.length >= 2 && ex.options.length <= 4, `${where}: opzioni`);
          for (const s of [ex.prompt, ex.hint, ...ex.solution].flatMap((l) => [l.de, l.it, l.en]).concat(ex.options)) {
            assert.ok(!/NaN|undefined|\[object|\bnull\b/.test(s), `${where}: ${s}`);
            assert.ok(s.trim() === s && s.length > 0, `${where}: spazi «${s}»`);
          }
          assert.deepEqual(generateAtLevel(def, level, seededRng(seed)), ex, `${where}: non deterministico`);
          prompts.add(`${ex.prompt.de}|${ex.options.join("|")}`);
        }
        assert.ok(prompts.size >= 6, `${def.type} L${level}: poca varietà (${prompts.size})`);
      }
    }
  }
});

test("Deutsch Gymnasium: i dati curati sono coerenti (nessuna risposta giusta tra le sbagliate)", () => {
  const banks: Record<string, Item[]> = {
    DOPPEL: R.DOPPEL, DEHNUNG: R.DEHNUNG, S_LAUTE: R.S_LAUTE, ABLEITEN: R.ABLEITEN, DAS_DASS: R.DAS_DASS, FREMDWORT: R.FREMDWORT,
    ZUSAMMEN: R.ZUSAMMEN_GETRENNT, ZEIT: R.ZEITANGABEN, STELLUNG: G2.NEBENSATZ_STELLUNG, RELATIV: G2.RELATIVPRONOMEN, PRAEP: G2.PRAEP_KASUS,
    WORTBILDUNG: G2.WORTBILDUNG, DIALEKT_W: G2.DIALEKT_WORT, DIALEKT_S: G2.DIALEKT_SATZ, IRREALIS: G2.IRREALIS, PLUSQ: G2.PLUSQUAM,
    PARTIZIP: G2.PARTIZIP, UMGANG: G2.UMGANGSSPRACHE, ERSATZ: G2.INDIREKT_ERSATZ,
  };
  for (const [name, bank] of Object.entries(banks)) {
    assert.equal(checkItems(bank), null, name);
    for (const lvl of [1, 2, 3]) assert.ok(bank.some((i) => i.lvl === lvl), `${name}: niente livello ${lvl}`);
  }
  const lab: [string, LabelItem[], Parameters<typeof checkLabels>[1]][] = [
    ["SATZBAU", G2.SATZBAU, G2.SATZBAU_POOL], ["NEBENSATZART", G2.NEBENSATZART, G2.NEBENSATZART_POOL], ["KASUS", G2.KASUS, G2.KASUS_POOL],
    ["ADVERBIALE", G2.ADVERBIALE, G2.ADVERBIALE_POOL], ["ATTRIBUT", G2.ATTRIBUT, G2.ATTRIBUT_POOL], ["TEXTSORTE", G2.TEXTSORTE, G2.TEXTSORTE_POOL],
    ["STILMITTEL", G2.STILMITTEL, G2.STILMITTEL_POOL], ["ZUSTANDSPASSIV", G2.ZUSTANDSPASSIV, G2.ZUSTANDSPASSIV_POOL], ["PRESSE", G2.PRESSE, G2.PRESSE_POOL],
    ["TEMPUS_MODUS", G2.TEMPUS_MODUS, G2.TEMPUS_MODUS_POOL],
    ["WORTART", G.WORTART.map((w) => ({ lvl: w.lvl, stem: w.s, label: w.w })), G.WORTART_POOL],
  ];
  for (const [name, items, pool] of lab) {
    assert.equal(checkLabels(items, pool), null, name);
    for (const lvl of [1, 2, 3]) assert.ok(items.some((i) => i.lvl === lvl), `${name}: niente livello ${lvl}`);
    // ogni frase compare una sola volta con una sola etichetta
    assert.equal(new Set(items.map((i) => i.stem)).size, items.length, `${name}: frasi duplicate`);
  }
  // testi: ogni risposta giusta è diversa dalle sbagliate; le sbagliate sono tre
  for (const texts of [TEXTE5, TEXTE6, TEXTE7, TEXTE8]) for (const tx of texts) for (const q of tx.qs) {
    assert.ok(!q.wrong.includes(q.correct), q.q);
    assert.equal(new Set(q.wrong).size, q.wrong.length, q.q);
    assert.ok(q.wrong.length >= 2, q.q);
  }
  // le forme "giuste" di Verben/Konjunktiv non devono coincidere con una forma sbagliata dello stesso verbo
  for (const k of G2.KONJ) assert.notEqual(k.k1, k.ind, k.inf);
  // le parole dei campi lessicali sono disgiunte (nessuna parola in due campi)
  const words = [...Object.values(G.FELDER), ...Object.values(G.VERBFELDER)].flat();
  assert.equal(new Set(words).size, words.length, "parola in due campi");
  // i gruppi di rime sono disgiunti
  const rw = G2.REIMGRUPPEN.flat();
  assert.equal(new Set(rw).size, rw.length, "rima ripetuta");
  // contrari: nessuna parola in due coppie
  const gw = G.GEGENTEILE.flatMap((g) => [g.a, g.b]);
  assert.equal(new Set(gw).size, gw.length, "contrario ripetuto");
});

test("Deutsch Gymnasium: ricalcolo indipendente dei tipi generati", () => {
  // Zeitform: la forma verbale mostrata corrisponde al tempo giusto
  for (const g of [5, 6, 7, 8]) {
    each(g, "zeitform", (ex, w) => {
      const p = P(ex);
      const v = G.VERBS.find((x) => x.inf === p.verb)!;
      const sentence = ex.prompt.de.split("\n\n")[1];
      assert.ok(sentence.endsWith(` ${G.tenseForm(v, right(ex) as G.Tense)}.`), `${w}: ${sentence} / ${right(ex)}`);
    });
  }
  each(5, "praeteritum", (ex, w) => assert.equal(right(ex), G.VERBS.find((v) => v.inf === P(ex).verb)!.prat, w));
  each(5, "perfekt", (ex, w) => { const v = G.VERBS.find((x) => x.inf === P(ex).verb)!; assert.equal(right(ex), `${v.aux} ${v.part}`, w); });
  each(5, "du_form", (ex, w) => assert.equal(right(ex), G.VERBS.find((v) => v.inf === P(ex).verb)!.du, w));
  each(5, "plural", (ex, w) => assert.equal(right(ex), G.PLURAL.find((x) => x.sg === P(ex).sg)!.pl, w));
  each(5, "steigerung", (ex, w) => {
    const it = G.STEIGERUNG.find((x) => x.pos === P(ex).pos)!;
    assert.equal(right(ex), P(ex).sup ? it.sup : it.komp, w);
  });
  each(5, "komposita_artikel", (ex, w) => assert.equal(right(ex), G.KOMPOSITA.find((k) => G.komposit(k) === ex.prompt.de.split("\n\n")[1])!.art, w));
  each(5, "komposita_grundwort", (ex, w) => assert.ok(P(ex).k.toString().toLowerCase().endsWith(right(ex).toLowerCase()), w));
  each(5, "gegenteil", (ex, w) => {
    const q = P(ex).q as string;
    const pair = G.GEGENTEILE.find((g) => g.a === q || g.b === q)!;
    assert.equal(right(ex), pair.a === q ? pair.b : pair.a, w);
    // nessun distrattore dello stesso campo di significato
    for (const o of ex.options!) if (o !== right(ex)) assert.notEqual(G.GEGENTEILE.find((g) => g.a === o || g.b === o)!.g, pair.g, `${w}: ${o}`);
  });
  each(5, "aussenseiter", (ex, w) => {
    const field = (word: string) => [...Object.entries(G.FELDER), ...Object.entries(G.VERBFELDER)].find(([, ws]) => ws.includes(word))![0];
    const opts = ex.options!;
    const fields = opts.map(field);
    const odd = fields.filter((f) => f === field(right(ex))).length;
    assert.equal(odd, 1, w);
    assert.equal(new Set(fields).size, 2, w);
  });
  each(5, "oberbegriff", (ex, w) => {
    const words = ex.prompt.de.split("\n\n")[1].split(" – ");
    const table = { ...G.FELDER, ...G.VERBFELDER };
    for (const x of words) assert.ok(table[right(ex)].includes(x), `${w}: ${x}`);
  });
  each(5, "gross_klein", (ex, w) => {
    const ok = right(ex);
    for (const o of ex.options!) assert.equal(o.toLowerCase(), ok.toLowerCase(), w);
    assert.ok(CAPS.some((c) => capsVariants(c.s).correct === ok), w);
  });
  for (const g of [5, 6, 7, 8]) each(g, "komma", (ex, w) => {
    const ok = right(ex);
    for (const o of ex.options!) assert.equal(o.replace(/,/g, ""), ok.replace(/,/g, ""), w);
    assert.ok(ex.options!.filter((o) => o === ok).length === 1, w);
  });
  each(6, "passiv_umformen", (ex, w) => {
    const it = G2.PASSIV[Number(P(ex).item)];
    assert.equal(right(ex), it.pas, w);
    assert.ok(/ (wird|werden|wurde|wurden) /.test(right(ex)), w);
  });
  each(6, "passiv_erkennen", (ex, w) => assert.equal(right(ex), G2.PASSIV[Number(P(ex).item)].pas, w));
  each(7, "konjunktiv1", (ex, w) => assert.equal(right(ex), G2.KONJ.find((k) => k.inf === P(ex).verb)!.k1, w));
  each(7, "konjunktiv2", (ex, w) => {
    const k = G2.KONJ.find((x) => x.inf === P(ex).verb)!;
    assert.equal(right(ex), k.k2, w);
    assert.ok(k.k2distinct, w);
  });
  for (const g of [7, 8]) each(g, "indirekte_rede", (ex, w) => {
    const ph = G2.REDE_PHRASES.find((r) => r.d === P(ex).phrase)!;
    assert.ok(right(ex).endsWith(` ${ph.k1}.`) && !/, ich /.test(right(ex)), w);
    assert.ok(ex.options!.filter((o) => o.endsWith(` ${ph.k1}.`)).length === 2, w); // giusta + quella con «ich»
  });
  each(8, "reimschema", (ex, w) => {
    const words = String(P(ex).lines).split("|");
    const g = (word: string) => G2.REIMGRUPPEN.findIndex((x) => x.includes(word));
    const scheme = right(ex);
    const pat = words.map((x) => g(x));
    const letters = pat.map((x) => "abcd"[[...new Set(pat)].indexOf(x)]).join("");
    const want = scheme.startsWith("Paar") ? "aabb" : scheme.startsWith("Kreuz") ? "abab" : scheme.startsWith("umarmend") ? "abba" : "aaaa";
    assert.equal(letters, want, `${w}: ${words}`);
  });
  each(8, "stilmittel", (ex, w) => assert.equal(right(ex), G2.STILMITTEL.find((s) => s.stem === ex.prompt.de.split("\n\n")[1])!.label, w));
});

test("Deutsch Gymnasium: varianti di virgole e maiuscole sono sempre sbagliate e diverse", () => {
  for (const k of [..._K, ...G.KOMMA]) {
    const v = commaVariants(k.s);
    assert.ok(v.length >= 3, k.s);
    assert.ok(!v.includes(k.s), k.s);
    for (const x of v) assert.equal(x.replace(/,/g, "").replace(/\s+/g, " "), k.s.replace(/,/g, ""), x);
  }
  for (const c of CAPS) {
    const v = capsVariants(c.s);
    assert.ok(v.wrong.length >= 3, c.s);
    assert.ok(!v.wrong.includes(v.correct), c.s);
    assert.equal(new Set(v.wrong).size, v.wrong.length, c.s);
  }
  assert.equal(umlautLast("Hand"), "Händ");
  assert.equal(umlautLast("Haus"), "Häus");
  assert.equal(umlautLast("Zeugnis"), "Zeugnis"); // eu: niente dieresi
  assert.deepEqual(remap([{ lvl: 1 as const, x: 1 }, { lvl: 2 as const, x: 2 }, { lvl: 3 as const, x: 3 }], { 1: 2, 2: 3, 3: 3 }).map((i) => `${i.lvl}:${i.x}`), ["1:2", "2:3", "3:3"]);
});

test("Deutsch Gymnasium: scelta per classe, il server accetta solo i tipi della propria classe", async () => {
  for (const grade of [5, 6, 7, 8]) assert.ok(subjectsForGrade(grade).includes("deutsch"), `classe ${grade}`);
  const db = await testDb();
  const fam = await createFamily(db, { userId: "p", name: "P" }, "F");
  const kid5 = await addChild(db, "p", { nickname: "L", avatar: "fox", grade: 5, pin: "1234" });
  const kid7 = await addChild(db, "p", { nickname: "M", avatar: "fox", grade: 7, pin: "1234" });
  for (const [kid, grade] of [[kid5, 5], [kid7, 7]] as const) {
    const scope = { childId: kid.id, familyId: fam.id };
    for (let i = 0; i < 60; i++) {
      const { ex, seed, level } = pickExercise(((i % 3) + 1) as 1 | 2 | 3, Math.random, grade, "deutsch");
      assert.ok(ex.type.startsWith(`de${grade}_`), ex.type);
      const r = await submitAttempt(db, scope, { exerciseType: ex.type, level, seed, ...answerFor(ex), durationMs: 4000 });
      assert.equal(r.correct, true, `${ex.type} seed ${seed}`);
    }
  }
  // un bambino di 5ª non può inviare esercizi di Deutsch della 6ª, e la matematica resta separata
  const other = pickExercise(1, () => 0.3, 6, "deutsch").ex;
  await assert.rejects(submitAttempt(db, { childId: kid5.id, familyId: fam.id }, { exerciseType: other.type, level: 1, seed: 5, answer: 0, durationMs: 4000 }), /unsupported_exercise/);
  // risposta sbagliata = nessun XP
  const { ex, seed, level } = pickExercise(2, () => 0.5, 7, "deutsch");
  const wrong = await submitAttempt(db, { childId: kid7.id, familyId: fam.id }, { exerciseType: ex.type, level, seed, ...wrongFor(ex), durationMs: 4000 });
  assert.equal(wrong.correct, false);
  assert.equal(wrong.xpAwarded, 0);
});
