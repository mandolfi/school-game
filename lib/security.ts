import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

/** Child PINs are exactly 4 digits. */
export const PIN_RE = /^\d{4}$/;
/** Parent PINs (sensitive actions) are 4 to 8 digits, kept separate from every child PIN. */
export const PARENT_PIN_RE = /^\d{4,8}$/;

/** `scrypt$<salt hex>$<hash hex>`; a random salt per PIN. */
export async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(pin, salt, 32);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPin(pin: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scrypt(pin, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** SHA-256 hex, for high-entropy secrets (device tokens, invite codes). */
export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function newDeviceToken(): string {
  return randomBytes(32).toString("base64url");
}

/** 8 chars from an unambiguous alphabet, e.g. `K7QH-M4XP` (shown as 2×4). */
export function newInviteCode(): string {
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const bytes = randomBytes(8);
  let code = "";
  for (const b of bytes) code += alphabet[b % alphabet.length];
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

export function normalizeInviteCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export interface ChildSessionClaims {
  childId: string;
  familyId: string;
  deviceId: string;
  /** expiry, epoch seconds */
  exp: number;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/** Stateless signed child session: `<base64url json>.<hmac>`. */
export function signChildSession(claims: ChildSessionClaims, secret: string): string {
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyChildSession(
  token: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): ChildSessionClaims | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const c = JSON.parse(Buffer.from(payload, "base64url").toString()) as ChildSessionClaims;
    if (
      typeof c.childId !== "string" || typeof c.familyId !== "string" ||
      typeof c.deviceId !== "string" || typeof c.exp !== "number" || c.exp <= nowSeconds
    ) return null;
    return c;
  } catch {
    return null;
  }
}

/** Short-lived proof that a parent re-entered their PIN (cookie `sg_elev`). */
export interface ElevationClaims {
  userId: string;
  /** expiry, epoch seconds */
  exp: number;
}

export function signElevation(claims: ElevationClaims, secret: string): string {
  const payload = Buffer.from(JSON.stringify({ k: "elev", ...claims })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

/** The `k` marker keeps a child-session token from ever being accepted here (and vice versa). */
export function verifyElevation(
  token: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): ElevationClaims | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const c = JSON.parse(Buffer.from(payload, "base64url").toString()) as ElevationClaims & { k?: string };
    if (c.k !== "elev" || typeof c.userId !== "string" || typeof c.exp !== "number" || c.exp <= nowSeconds) return null;
    return { userId: c.userId, exp: c.exp };
  } catch {
    return null;
  }
}

/** Hash of a client address, used only for failed-pairing rate limiting (never the raw IP). */
export function hashClient(ip: string, secret: string): string {
  return createHmac("sha256", secret).update(`ip:${ip}`).digest("hex").slice(0, 32);
}
