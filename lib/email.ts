import type { Lang } from "./i18n/lang.ts";

/**
 * Transactional e-mail through Resend's HTTP API (no SDK, no extra dependency).
 *   RESEND_API_KEY   API key (Resend → API Keys, "Sending access")
 *   EMAIL_FROM       verified sender, e.g. `School Game <noreply@your-domain>`
 *
 * Privacy: addresses are used for ONE message and never stored. The e-mail carries only a
 * single-use link; no names, XP or other data.
 */
export interface Mail { to: string; subject: string; text: string; html: string }
export type Mailer = (mail: Mail) => Promise<void>;

export const EMAIL_RE = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,255}\.[^\s@<>"',;]{2,}$/;

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
}

async function resendMailer(mail: Mail): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM!.trim(), to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html }),
  });
  if (!res.ok) throw new Error(`mail_failed_${res.status}`);
}

let mailer: Mailer = resendMailer;
/** Test hook. */
export function setMailer(m: Mailer | null): void {
  mailer = m ?? resendMailer;
}
export function sendMail(mail: Mail): Promise<void> {
  return mailer(mail);
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const COPY = {
  de: {
    child: {
      subject: "School Game: Gerät freischalten",
      lead: "Ein Elternteil hat dein Gerät für School Game freigeschaltet. Öffne den Link auf dem Gerät, das du zum Lernen benutzt:",
      note: "Der Link funktioniert nur einmal und nur {min} Minuten. Du bekommst damit nur Zugang zum Lernen, nicht zum Elternbereich. Wenn du das nicht erwartet hast, ignoriere diese E-Mail.",
    },
    parent: {
      subject: "School Game: Einladung für den anderen Elternteil",
      lead: "Du wurdest eingeladen, der Familie in School Game beizutreten. Melde dich mit deinem eigenen Konto an und öffne dann den Link:",
      note: "Der Link funktioniert nur einmal und {hours} Stunden lang. Wenn du das nicht erwartet hast, ignoriere diese E-Mail.",
    },
  },
  it: {
    child: {
      subject: "School Game: autorizza il dispositivo",
      lead: "Un genitore ha autorizzato il tuo dispositivo per School Game. Apri il link sul dispositivo che usi per studiare:",
      note: "Il link funziona una sola volta e solo per {min} minuti. Ti dà accesso solo allo studio, non all'area genitori. Se non te l'aspettavi, ignora questa email.",
    },
    parent: {
      subject: "School Game: invito per l'altro genitore",
      lead: "Sei stato invitato a entrare nella famiglia su School Game. Accedi con il tuo account e poi apri il link:",
      note: "Il link funziona una sola volta e per {hours} ore. Se non te l'aspettavi, ignora questa email.",
    },
  },
} as const;

export function buildMail(
  kind: "child" | "parent", lang: Lang, to: string, link: string, vars: { min: number; hours: number },
): Mail {
  const c = COPY[lang][kind];
  const note = c.note.replace("{min}", String(vars.min)).replace("{hours}", String(vars.hours));
  return {
    to, subject: c.subject,
    text: `${c.lead}\n\n${link}\n\n${note}\n`,
    html: `<p>${esc(c.lead)}</p><p><a href="${esc(link)}">${esc(link)}</a></p><p style="color:#555">${esc(note)}</p>`,
  };
}
