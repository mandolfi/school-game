// Lettura ad alta voce. Prima la voce neurale del server (/api/tts), uguale su tutti i dispositivi;
// se non arriva (rete, errore), si ripiega sulla voce del dispositivo. Solo lato client.
import type { Lang } from "./i18n/lang.ts";

/** «en» = testo inglese della materia English (voce britannica). */
export type SpeechLang = Lang | "en";
const LOCALE: Record<SpeechLang, string> = { de: "de-DE", it: "it-IT", en: "en-GB" };

export const speechSupported = () => typeof window !== "undefined" && "Audio" in window;

const hasSynth = () => "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
// Il browser tiene l'audio un giorno per indirizzo: se cambia la voce, va cambiato anche questo,
// altrimenti le frasi ripetute («Super!») continuano a suonare con quella vecchia.
const VOICE = "piper";
let audio: HTMLAudioElement | null = null;
let current = 0; // numero della frase in corso: gli errori di quelle superate si ignorano

/** Da chiamare al primo tocco: sblocca l'audio sui dispositivi che lo chiedono. */
export function unlockAudio(): void {
  if (!speechSupported() || audio) return;
  audio = new Audio("data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==");
  void audio.play().catch(() => undefined);
}

function deviceVoice(text: string, lang: SpeechLang): void {
  if (!hasSynth()) return;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const u = new SpeechSynthesisUtterance(text);
  const v = voices.find((x) => x.lang === LOCALE[lang]) ?? voices.find((x) => x.lang.toLowerCase().startsWith(lang));
  u.lang = LOCALE[lang];
  if (v) u.voice = v;
  u.rate = lang === "en" ? 0.8 : 0.85;
  synth.resume();
  synth.speak(u);
}

export function speak(text: string, lang: SpeechLang): void {
  if (!speechSupported() || !text) return;
  // niente emoji e simboli: il sintetizzatore li leggerebbe a parole strane
  const clean = text.replace(/[\p{Extended_Pictographic}\u200d\ufe0f■□❓➜➡️]/gu, " ").replace(/\s+/g, " ").trim();
  if (!clean) return;
  stopSpeaking();
  const mine = ++current;
  audio ??= new Audio();
  audio.src = `/api/tts?v=${VOICE}&lang=${lang}&text=${encodeURIComponent(clean.slice(0, 600))}`;
  audio.play().catch((e: unknown) => {
    // NotAllowedError = manca ancora un tocco; AbortError = frase sostituita
    const name = e instanceof Error ? e.name : "";
    if (mine === current && name !== "NotAllowedError" && name !== "AbortError") deviceVoice(clean, lang);
  });
}

export function stopSpeaking(): void {
  if (!speechSupported()) return;
  current++;
  audio?.pause();
  if (hasSynth() && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
}
