// Prepara una frase per il sintetizzatore: i simboli di matematica diventano parole.
export type VoiceLang = "de" | "it" | "en";

const WORDS: Record<VoiceLang, { plus: string; minus: string; times: string; divided: string; equals: string }> = {
  de: { plus: "plus", minus: "minus", times: "mal", divided: "geteilt durch", equals: "ist gleich" },
  it: { plus: "più", minus: "meno", times: "per", divided: "diviso", equals: "uguale" },
  en: { plus: "plus", minus: "minus", times: "times", divided: "divided by", equals: "equals" },
};

export function speakable(text: string, lang: VoiceLang): string {
  const w = WORDS[lang];
  return text
    .replace(/[\u0000-\u001f]/g, " ")
    .replace(/_{2,}|…/g, ", ")
    .replace(/\s\+\s/g, ` ${w.plus} `)
    .replace(/\s[·×]\s/g, ` ${w.times} `)
    .replace(/÷|(?<=\d)\s:\s(?=\d)/g, ` ${w.divided} `)
    .replace(/(?<=[\d?)])\s[−–-]\s(?=[\d?(])/g, ` ${w.minus} `)
    .replace(/(^|\s|\()[−-](?=\d)/g, `$1${w.minus} `)
    .replace(/\s=(?=\s|$)/g, ` ${w.equals}`)
    .replace(/\s+/g, " ")
    .trim();
}
