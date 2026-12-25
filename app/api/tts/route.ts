import { childClaims, fail } from "@/lib/http";
import type { VoiceLang } from "@/lib/tts-text";
import { synthesize } from "@/lib/voice";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const isVoice = (v: string): v is VoiceLang => v === "de" || v === "it" || v === "en";

/**
 * Lettura ad alta voce (CR-11): voce neurale Piper sul server, uguale su tutti i dispositivi.
 * Solo per un bambino connesso. `?probe=1` controlla che le voci funzionino (mai in produzione).
 */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const probe = q.get("probe") === "1" && process.env.VERCEL_ENV !== "production";
  if (!probe && !(await childClaims())) return fail("unauthorized");
  const lang = q.get("lang") ?? "";
  const text = probe ? "Hallo" : (q.get("text") ?? "").trim();
  if (!isVoice(lang) || !text || text.length > 600) return fail("invalid_input");
  try {
    const audio = await synthesize(text, lang);
    return new Response(audio, { headers: { "content-type": "audio/wav", "cache-control": "private, max-age=86400" } });
  } catch (err) {
    console.error("tts:", err instanceof Error ? err.message : "errore");
    return fail("internal_error");
  }
}
