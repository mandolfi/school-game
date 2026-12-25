import ESpeak from "espeak-ng";
import { childClaims, fail } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const VOICES: Record<string, string> = { de: "de", it: "it", en: "en-gb" };

/**
 * Voce di riserva per i dispositivi dove quella del browser non parte (CR-11):
 * eSpeak NG (GPL, usato solo sul server) genera un WAV. Solo per un bambino connesso.
 */
export async function GET(request: Request) {
  if (!(await childClaims())) return fail("unauthorized");
  const q = new URL(request.url).searchParams;
  const voice = VOICES[q.get("lang") ?? ""];
  const text = (q.get("text") ?? "").replace(/[\u0000-\u001f]/g, " ").trim();
  if (!voice || !text || text.length > 600) return fail("invalid_input");
  try {
    // «--» chiude le opzioni: il testo non può essere letto come un comando
    const m = await ESpeak({ arguments: ["-w", "out.wav", "-v", voice, "-s", "135", "-p", "60", "--", text], print() {}, printErr() {} });
    const wav = m.FS.readFile("out.wav") as Uint8Array;
    return new Response(new Uint8Array(wav), { headers: { "content-type": "audio/wav", "cache-control": "private, max-age=86400" } });
  } catch {
    return fail("internal_error");
  }
}
