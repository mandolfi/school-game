import assert from "node:assert/strict";
import { test } from "node:test";
import { speakable } from "../lib/tts-text.ts";

test("la voce legge i simboli di matematica come parole", () => {
  assert.equal(speakable("Was ist 4 + 3 = ?", "de"), "Was ist 4 plus 3 ist gleich ?");
  assert.equal(speakable("6 · 7 − 2", "de"), "6 mal 7 minus 2");
  assert.equal(speakable("12 : 4", "it"), "12 diviso 4");
  assert.equal(speakable("Wo liegt -8?", "de"), "Wo liegt minus 8?");
  assert.equal(speakable("Uhr: 3 Uhr", "de"), "Uhr: 3 Uhr");
  assert.equal(speakable("E-Mail, well-known", "en"), "E-Mail, well-known");
});
