import { test } from "node:test";
import assert from "node:assert/strict";
import { speak } from "../lib/speech.ts";

test("l'indirizzo della voce non riusa l'audio eSpeak rimasto nella cache del browser", () => {
  let src = "";
  class FakeAudio {
    set src(v: string) { src = v; }
    play() { return Promise.resolve(); }
    pause() {}
  }
  Object.assign(globalThis, { window: { Audio: FakeAudio }, Audio: FakeAudio });
  speak("Super!", "de");
  const url = new URL(src, "http://localhost");
  assert.equal(url.searchParams.get("text"), "Super!");
  assert.equal(url.searchParams.get("v"), "piper");
});
