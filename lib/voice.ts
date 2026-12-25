// Voci neurali Piper, eseguite sul server con sherpa-onnx. Solo lato server.
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { speakable, type VoiceLang } from "./tts-text.ts";

interface Audio { samples: Float32Array; sampleRate: number }
interface Tts { generateAsync(opts: { text: string; sid: number; speed: number }): Promise<Audio> }

const dir = () => join(process.cwd(), "voices");
const loaded = new Map<VoiceLang, Promise<Tts>>();

function load(lang: VoiceLang): Promise<Tts> {
  let p = loaded.get(lang);
  if (!p) {
    const model = join(dir(), `${lang}.onnx`);
    if (!existsSync(model)) return Promise.reject(new Error(`voce mancante: ${lang}`));
    const sherpa = createRequire(import.meta.url)("sherpa-onnx-node");
    p = sherpa.OfflineTts.createAsync({
      model: {
        vits: { model, tokens: join(dir(), `${lang}.tokens.txt`), dataDir: join(dir(), "espeak-ng-data"), lengthScale: 1.15 },
        numThreads: 2,
      },
      maxNumSentences: 1,
    }) as Promise<Tts>;
    p.catch(() => loaded.delete(lang));
    loaded.set(lang, p);
  }
  return p;
}

/** WAV mono a 16 bit. */
function wav({ samples, sampleRate }: Audio): Uint8Array<ArrayBuffer> {
  const out = Buffer.alloc(44 + samples.length * 2);
  out.write("RIFF", 0); out.writeUInt32LE(36 + samples.length * 2, 4); out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22);
  out.writeUInt32LE(sampleRate, 24); out.writeUInt32LE(sampleRate * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34);
  out.write("data", 36); out.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  return new Uint8Array(out);
}

export async function synthesize(text: string, lang: VoiceLang): Promise<Uint8Array<ArrayBuffer>> {
  const tts = await load(lang);
  return wav(await tts.generateAsync({ text: speakable(text, lang), sid: 0, speed: 1.0 }));
}
