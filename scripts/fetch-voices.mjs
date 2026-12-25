// Scarica le voci Piper (release di sherpa-onnx su GitHub) in voices/. Gira prima della build.
// Le impronte sono fissate: un archivio diverso da quello provato ferma la build.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models";
const VOICES = [
  ["de", "de_DE-thorsten-medium", "50487d9c95fdf2191f31d2588569381063ba1591dcd4c7d4bdd30f12b2191714"],
  ["it", "it_IT-paola-medium", "7541f75778afa164e44e34baaef63befad7698595df26a95ca944b63ef1a16b4"],
  ["en", "en_GB-alba-medium", "fcd45962906933eec4431d3688f7d74aaac8713c87c6717f91fd3b23463aa1a1"],
];
const OUT = "voices";

if (existsSync(join(OUT, "ready"))) process.exit(0);
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "voices-"));
try {
  for (const [lang, name, sha] of VOICES) {
    const res = await fetch(`${BASE}/vits-piper-${name}.tar.bz2`);
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
    const data = Buffer.from(await res.arrayBuffer());
    const got = createHash("sha256").update(data).digest("hex");
    if (got !== sha) throw new Error(`${name}: impronta inattesa ${got}`);
    const file = join(tmp, `${name}.tar.bz2`);
    writeFileSync(file, data);
    execFileSync("tar", ["xjf", file, "-C", tmp]);
    const dir = join(tmp, `vits-piper-${name}`);
    renameOrCopy(join(dir, `${name}.onnx`), join(OUT, `${lang}.onnx`));
    renameOrCopy(join(dir, "tokens.txt"), join(OUT, `${lang}.tokens.txt`));
    // dati fonetici uguali per tutte le voci: una copia sola, con i dizionari delle tre lingue
    if (!existsSync(join(OUT, "espeak-ng-data"))) {
      const src = join(dir, "espeak-ng-data");
      const dst = join(OUT, "espeak-ng-data");
      cpSync(src, dst, { recursive: true });
      for (const f of readdirSync(dst)) if (f.endsWith("_dict") && !/^(de|it|en)_dict$/.test(f)) rmSync(join(dst, f));
    }
    console.log(`voce ${lang}: ${name}`);
  }
  writeFileSync(join(OUT, "ready"), "");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

function renameOrCopy(from, to) {
  try { renameSync(from, to); } catch { cpSync(from, to); }
}
