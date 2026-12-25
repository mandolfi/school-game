// Lettura ad alta voce. Prima la voce del browser (gratis, immediata); se il dispositivo non ce
// l'ha o non parte, si passa per quella generata dal server (/api/tts). Solo lato client.
import type { Lang } from "./i18n/lang.ts";

/** «en» = testo inglese della materia English (voce britannica se c'è). */
export type SpeechLang = Lang | "en";
const LOCALE: Record<SpeechLang, string> = { de: "de-DE", it: "it-IT", en: "en-GB" };
/** Quanto si aspetta che la voce del browser cominci a parlare. */
const START_TIMEOUT_MS = 1200;

/** C'è sempre almeno la voce del server, quindi serve solo un browser. */
export const speechSupported = () => typeof window !== "undefined" && "Audio" in window;

const hasSynth = () => "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
let useServer = false;
let audio: HTMLAudioElement | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let keep: SpeechSynthesisUtterance | null = null; // Chrome scarta le frasi senza riferimenti

/** Da chiamare al primo tocco: sblocca l'audio sui dispositivi che lo chiedono. */
export function unlockAudio(): void {
  if (!speechSupported() || audio) return;
  audio = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=");
  void audio.play().catch(() => undefined);
  if (hasSynth()) window.speechSynthesis.getVoices(); // avvia il caricamento delle voci
}

function fromServer(text: string, lang: SpeechLang): void {
  audio ??= new Audio();
  audio.src = `/api/tts?lang=${lang}&text=${encodeURIComponent(text.slice(0, 600))}`;
  void audio.play().catch(() => undefined);
}

export function speak(text: string, lang: SpeechLang): void {
  if (!speechSupported() || !text) return;
  // niente emoji e simboli: il sintetizzatore li leggerebbe a parole strane
  const clean = text.replace(/[\p{Extended_Pictographic}\u200d\ufe0f■□❓➜➡️]/gu, " ").replace(/\s+/g, " ").trim();
  if (!clean) return;
  stopSpeaking();
  if (useServer || !hasSynth()) return fromServer(clean, lang);
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const v = voices.find((x) => x.lang === LOCALE[lang]) ?? voices.find((x) => x.lang.toLowerCase().startsWith(lang));
  // voci caricate ma nessuna della lingua giusta: la pronuncia sarebbe sbagliata
  if (voices.length && !v) return fromServer(clean, lang);
  const u = new SpeechSynthesisUtterance(clean);
  keep = u;
  u.lang = LOCALE[lang];
  if (v) u.voice = v;
  u.rate = lang === "en" ? 0.8 : 0.85; // un po' più lenta, per i piccoli e per chi impara la lingua
  u.pitch = 1.1;
  const fail = () => {
    clearTimeout(timer);
    if (keep !== u) return;
    useServer = true;
    synth.cancel();
    fromServer(clean, lang);
  };
  u.onstart = () => clearTimeout(timer);
  u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled") fail(); };
  timer = setTimeout(fail, START_TIMEOUT_MS);
  synth.resume(); // alcuni tablet restano «in pausa»
  synth.speak(u);
}

export function stopSpeaking(): void {
  if (!speechSupported()) return;
  clearTimeout(timer);
  keep = null;
  audio?.pause();
  if (hasSynth() && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
}
