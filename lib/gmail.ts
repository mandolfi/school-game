import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import type { Db } from "./db.ts";
import { emailConfigured, MailError, sendMail, type Mail } from "./email.ts";

/**
 * "Send from the parent's own Gmail" (same idea as in nesthunt): the parent connects their Google
 * account once with the single permission `gmail.send` (can only SEND, cannot read mail). We store
 * only a refresh token, encrypted with a key derived from SESSION_SECRET. No app password, no domain.
 * Needs GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET (a Google OAuth client).
 */
export const GMAIL_SCOPES = "openid email https://www.googleapis.com/auth/gmail.send";

const env = (k: string) => (process.env[k] ?? "").trim();

export function googleConfigured(): boolean {
  return Boolean(env("GOOGLE_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET") && env("SESSION_SECRET").length >= 32);
}

export const redirectUri = (origin: string) => `${origin}/api/google/callback`;

export function authUrl(origin: string, state: string): string {
  const q = new URLSearchParams({
    client_id: env("GOOGLE_CLIENT_ID"), redirect_uri: redirectUri(origin), response_type: "code",
    scope: GMAIL_SCOPES, access_type: "offline", prompt: "consent", state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

// --- token encryption (AES-256-GCM) -------------------------------------------------------------
const key = () => createHash("sha256").update(`gmail-link:${env("SESSION_SECRET")}`).digest();

export function encryptToken(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64url")).join(".");
}

export function decryptToken(stored: string): string {
  const [iv, tag, enc] = stored.split(".").map((p) => Buffer.from(p, "base64url"));
  const d = createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
}

// --- stored link --------------------------------------------------------------------------------
export async function getMailLink(db: Db, userId: string): Promise<{ email: string } | null> {
  const rows = await db.query<{ email: string }>("SELECT email FROM mt_mail_links WHERE user_id = $1", [userId]);
  return rows[0] ?? null;
}

export async function saveMailLink(db: Db, userId: string, email: string, refreshToken: string) {
  await db.query(
    `INSERT INTO mt_mail_links (user_id, email, refresh_token_enc) VALUES ($1, $2, $3)
     ON CONFLICT (user_id) DO UPDATE SET email = $2, refresh_token_enc = $3, created_at = now()`,
    [userId, email, encryptToken(refreshToken)]);
}

export async function deleteMailLink(db: Db, userId: string) {
  await db.query("DELETE FROM mt_mail_links WHERE user_id = $1", [userId]);
}

// --- Google calls -------------------------------------------------------------------------------
async function tokenCall(params: Record<string, string>): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: env("GOOGLE_CLIENT_ID"), client_secret: env("GOOGLE_CLIENT_SECRET"), ...params }),
    });
  } catch {
    throw new MailError(0, "Could not reach Google (network error).");
  }
  const j = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const code = typeof j.error === "string" ? j.error : String(res.status);
    throw new MailError(res.status, code === "invalid_grant"
      ? "Google access expired or revoked: connect Gmail again."
      : `Google ${res.status} — ${code}`);
  }
  return j;
}

/** Callback step: trades the one-time code for a refresh token and the Gmail address. */
export async function exchangeCode(origin: string, code: string): Promise<{ refreshToken: string; email: string }> {
  const j = await tokenCall({ code, grant_type: "authorization_code", redirect_uri: redirectUri(origin) });
  const refreshToken = typeof j.refresh_token === "string" ? j.refresh_token : "";
  const scope = typeof j.scope === "string" ? j.scope : "";
  if (!scope.includes("gmail.send")) throw new MailError(0, "The Gmail send permission was not granted.");
  if (!refreshToken) throw new MailError(0, "Google did not return a long-lived access: try again.");
  let email = "";
  try {
    const payload = JSON.parse(Buffer.from(String(j.id_token).split(".")[1], "base64url").toString("utf8")) as { email?: string };
    email = payload.email ?? "";
  } catch { /* handled below */ }
  if (!email) throw new MailError(0, "Google did not return the e-mail address.");
  return { refreshToken, email };
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64").replace(/(.{76})/g, "$1\r\n");
const encodedWord = (s: string) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${Buffer.from(s, "utf8").toString("base64")}?=`);

/** RFC 2822 message, text + html, UTF-8. Header values must not contain line breaks. */
export function buildMime(from: { name: string; address: string }, mail: Mail): string {
  if (/[\r\n]/.test(mail.to + mail.subject + from.name + from.address)) throw new MailError(0, "Invalid header value.");
  const boundary = `sg-${randomBytes(12).toString("hex")}`;
  return [
    `From: ${encodedWord(from.name)} <${from.address}>`,
    `To: ${mail.to}`,
    `Subject: ${encodedWord(mail.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`, "",
    `--${boundary}`, 'Content-Type: text/plain; charset="UTF-8"', "Content-Transfer-Encoding: base64", "", b64(mail.text),
    `--${boundary}`, 'Content-Type: text/html; charset="UTF-8"', "Content-Transfer-Encoding: base64", "", b64(mail.html),
    `--${boundary}--`, "",
  ].join("\r\n");
}

/** Sends through the parent's own Gmail. Throws MailError with a reason safe to show to that parent. */
export async function sendViaGmailLink(db: Db, userId: string, mail: Mail): Promise<void> {
  const rows = await db.query<{ email: string; refresh_token_enc: string }>(
    "SELECT email, refresh_token_enc FROM mt_mail_links WHERE user_id = $1", [userId]);
  if (!rows[0]) throw new MailError(0, "Gmail is not connected.");
  const access = await tokenCall({ grant_type: "refresh_token", refresh_token: decryptToken(rows[0].refresh_token_enc) });
  const raw = Buffer.from(buildMime({ name: "School Game", address: rows[0].email }, mail), "utf8").toString("base64url");
  let res: Response;
  try {
    res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: { authorization: `Bearer ${String(access.access_token)}`, "content-type": "application/json" },
      body: JSON.stringify({ raw }),
    });
  } catch {
    throw new MailError(0, "Could not reach Gmail (network error).");
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new MailError(res.status, `Gmail ${res.status} — ${(body?.error?.message ?? "no details").slice(0, 200)}`);
  }
}

/** True when this parent can send e-mail at all: own Gmail connected, or a server-wide provider. */
export async function mailAvailable(db: Db, userId: string): Promise<boolean> {
  return Boolean(await getMailLink(db, userId)) || emailConfigured();
}

/** Preferred path: the parent's own Gmail. Otherwise the server-wide provider (Gmail app password / Resend). */
export async function sendMailAs(db: Db, userId: string, mail: Mail): Promise<void> {
  if (await getMailLink(db, userId)) return sendViaGmailLink(db, userId, mail);
  return sendMail(mail);
}
