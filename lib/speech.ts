// Lettura ad alta voce con la Web Speech API del browser (gratis, nessuna dipendenza).
// Solo lato client; se il browser non la supporta le funzioni non fanno nulla.
import type { Lang } from "./i18n/lang.ts";

/** «en» = testo inglese della materia English (voce britannica se c'è). */
export type SpeechLang = Lang | "en";
const LOCALE: Record<SpeechLang, string> = { de: "de-DE", it: "it-IT", en: "en-GB" };

export const speechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;

function voiceFor(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === LOCALE[lang]) ?? voices.find((v) => v.lang.toLowerCase().startsWith(lang));
}

export function speak(text: string, lang: SpeechLang): void {
  if (!speechSupported() || !text) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  // niente emoji e simboli: il sintetizzatore li leggerebbe a parole strane
  const clean = text.replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, " ").replace(/\s+/g, " ").trim();
  if (!clean) return;
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = LOCALE[lang];
  const v = voiceFor(lang);
  if (v) u.voice = v;
  u.rate = lang === "en" ? 0.8 : 0.85; // un po' più lenta, per i piccoli e per chi impara la lingua
  u.pitch = 1.1;
  synth.speak(u);
}

export function stopSpeaking(): void {
  if (speechSupported()) window.speechSynthesis.cancel();
}
