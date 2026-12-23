import assert from "node:assert/strict";
import { test } from "node:test";
import { addChild, createFamily, listChildren, setChildLang } from "../lib/family.ts";
import { DEFAULT_LANG, isLang, normalizeLang } from "../lib/i18n/lang.ts";
import { makeT, MESSAGES, translate } from "../lib/i18n/messages.ts";
import { testDb } from "./helpers.ts";

test("la lingua predefinita è il tedesco e i valori sconosciuti tornano al tedesco", () => {
  assert.equal(DEFAULT_LANG, "de");
  assert.equal(normalizeLang(undefined), "de");
  assert.equal(normalizeLang("en"), "de");
  assert.equal(normalizeLang("it"), "it");
  assert.ok(isLang("de") && isLang("it") && !isLang("en"));
});

test("tedesco e italiano hanno le stesse chiavi, tutte compilate e con gli stessi segnaposto", () => {
  const de = Object.keys(MESSAGES.de).sort();
  assert.deepEqual(Object.keys(MESSAGES.it).sort(), de);
  const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  const tags = (s: string) => (s.match(/<\/?\w+>/g) ?? []).sort().join();
  for (const k of de as (keyof typeof MESSAGES.de)[]) {
    assert.ok(MESSAGES.de[k].trim() && MESSAGES.it[k].trim(), k);
    assert.equal(ph(MESSAGES.de[k]), ph(MESSAGES.it[k]), `segnaposto ${k}`);
    assert.equal(tags(MESSAGES.de[k]), tags(MESSAGES.it[k]), `tag ${k}`);
  }
});

test("translate sostituisce i segnaposto e rispetta la lingua", () => {
  assert.equal(translate("de", "kid.hello", { name: "Luca" }), "Hallo Luca!");
  assert.equal(makeT("it")("kid.hello", { name: "Luca" }), "Ciao Luca!");
  assert.equal(makeT("de")("parent.grade", { n: 5 }), "5. Klasse");
  assert.equal(makeT("it")("parent.grade", { n: 5 }), "5ª classe");
});

test("la lingua del profilo bambino: predefinita DE, modificabile, valori non validi → DE", async () => {
  const db = await testDb();
  await createFamily(db, { userId: "u1", name: "Mamma" }, "F");
  const c = await addChild(db, "u1", { nickname: "Luca", avatar: "fox", grade: 5, pin: "1234" });
  assert.equal(c.lang, "de");
  await setChildLang(db, c.id, c.family_id, "it");
  assert.equal((await listChildren(db, "u1"))[0].lang, "it");
  const it = await addChild(db, "u1", { nickname: "Anna", avatar: "cat", grade: 5, pin: "4321", lang: "it" });
  assert.equal(it.lang, "it");
  const en = await addChild(db, "u1", { nickname: "Bo", avatar: "dog", grade: 5, pin: "1111", lang: "en" });
  assert.equal(en.lang, "de");
  // un'altra famiglia non può cambiare la lingua di questo bambino
  await setChildLang(db, c.id, "00000000-0000-0000-0000-000000000000", "de");
  assert.equal((await listChildren(db, "u1"))[0].lang, "it");
});
