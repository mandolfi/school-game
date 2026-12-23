// Genera docs/HSU-CONTROLLO.md: tutte le domande HSU con la risposta giusta, per il controllo a campione.
// Uso: node scripts/dump-hsu.ts > docs/HSU-CONTROLLO.md
import { hsuDefs } from "../lib/hsu/index.ts";
import { generateAtLevel } from "../lib/math5/exercise-types.ts";
import { seededRng } from "../lib/math5/math.ts";

const out: string[] = ["# HSU – domande da controllare", "", "Generato da `scripts/dump-hsu.ts`. Ogni riga: domanda → risposta giusta. Controllare a campione che i fatti siano corretti.", ""];
for (const grade of [1, 2, 3, 4]) {
  out.push(`## Classe ${grade}`, "");
  for (const def of hsuDefs(grade)) {
    const rows = new Map<string, string>();
    for (let seed = 1; seed <= 400; seed++) for (const level of [1, 2, 3] as const) {
      const ex = generateAtLevel(def, level, seededRng(seed));
      const opts = ex.optionsL ? ex.optionsL.map((o) => o.de) : ex.options!;
      const pic = ex.pic && ex.pic.kind === "big" ? `${ex.pic.text} ` : "";
      rows.set(`${pic}${ex.prompt.de}`, opts[ex.answer]);
    }
    out.push(`### ${def.type} – ${def.name.de} (${rows.size})`, "");
    const list = [...rows].sort((a, b) => a[0].localeCompare(b[0], "de"));
    for (const [q, a] of list.slice(0, 60)) out.push(`- ${q} → **${a}**`);
    if (list.length > 60) out.push(`- … altre ${list.length - 60} varianti dello stesso tipo`);
    out.push("");
  }
}
console.log(out.join("\n"));
