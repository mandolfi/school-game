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

/** Env values pasted into dashboards often carry quotes or spaces: strip them. */
export function cleanEnv(v: string | undefined): string {
  return (v ?? "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();
}

/** `a@b.co` or `Display Name <a@b.co>`: the two formats Resend accepts for `from`. */
export const FROM_RE = /^(?:[^<>@\r\n]{1,80}\s<[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}>|[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,})$/;

export function emailConfigured(): boolean {
  return Boolean(cleanEnv(process.env.RESEND_API_KEY) && cleanEnv(process.env.EMAIL_FROM));
}

/** Why a send failed: safe to show to the signed-in parent (never contains the API key). */
export class MailError extends Error {
  status: number;
  reason: string;
  constructor(status: number, reason: string) {
    super(reason);
    this.status = status;
    this.reason = reason;
  }
}

async function resendMailer(mail: Mail): Promise<void> {
  const from = cleanEnv(process.env.EMAIL_FROM);
  if (!FROM_RE.test(from)) {
    throw new MailError(0, "EMAIL_FROM has an invalid format. Use `noreply@your-domain.com` or `School Game <noreply@your-domain.com>`.");
  }
  let res: Response;
  try {
    res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${cleanEnv(process.env.RESEND_API_KEY)}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html }),
    });
  } catch {
    throw new MailError(0, "Could not reach Resend (network error).");
  }
  if (res.ok) return;
  const body = (await res.json().catch(() => null)) as { name?: string; message?: string } | null;
  const detail = `${body?.name ? body.name + ": " : ""}${body?.message ?? "no details"}`.replace(/re_[A-Za-z0-9_]+/g, "re_…").slice(0, 300);
  throw new MailError(res.status, `Resend ${res.status} — ${detail}`);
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
