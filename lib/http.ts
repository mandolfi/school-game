import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authConfigured, getSessionUser } from "@/lib/auth/server";
import { db, dbConfigured, type Db } from "@/lib/db";
import { FamilyError, hasParentPin, resolveDevice, type Device, type ParentSession } from "@/lib/family";
import { ensureSchema } from "@/lib/schema";
import { verifyChildSession, verifyElevation, type ChildSessionClaims } from "@/lib/security";

export const DEVICE_COOKIE = "sg_device";
export const CHILD_COOKIE = "sg_child";
/** Proof of a recent parent-PIN entry (see lib/security.ts). */
export const ELEVATION_COOKIE = "sg_elev";
export const ELEVATION_SECONDS = 10 * 60;
export const CHILD_SESSION_SECONDS = 12 * 3600;
const MAX_BODY_BYTES = 16 * 1024;

export function sessionSecret(): string | null {
  const s = process.env.SESSION_SECRET?.trim();
  return s && s.length >= 32 ? s : null;
}

const STATUS: Record<string, number> = {
  invalid_input: 400, already_in_family: 409, not_a_member: 403, not_found: 404,
  limit_reached: 409, invite_invalid: 400, pin_wrong: 401, pin_locked: 429, device_invalid: 401, unsupported_exercise: 400,
  pin_required: 403, pin_not_set: 403, pin_already_set: 409, rate_limited: 429, child_device: 403, consent_required: 400,
  unauthorized: 401, not_configured: 503, payload_too_large: 413, internal_error: 500,
};

export function fail(code: string) {
  return NextResponse.json({ error: code }, { status: STATUS[code] ?? 500, headers: { "cache-control": "no-store" } });
}

export function ok(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
}

/** Maps FamilyError to its code; anything else is a stable `internal_error`, never details. */
export function failFrom(err: unknown) {
  return fail(err instanceof FamilyError ? err.code : "internal_error");
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return null;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return null;
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export const str = (v: unknown): string => (typeof v === "string" ? v : "");

/** Ready database, or null when the environment is not configured. */
export async function readyDb(): Promise<Db | null> {
  if (!dbConfigured || !db) return null;
  await ensureSchema(db);
  return db;
}

/**
 * Signed-in parent (Neon Auth) plus the database; or an error response.
 *
 * A browser that has been paired as a CHILD device (cookie `sg_device`) never gets parent access,
 * even if someone once signed in there: the parent area answers `child_device` and the client
 * signs the parent session out.
 */
export async function parentContext(): Promise<
  { db: Db; user: ParentSession } | { error: NextResponse }
> {
  if (!authConfigured || !dbConfigured) return { error: fail("not_configured") };
  if ((await cookies()).get(DEVICE_COOKIE)?.value) return { error: fail("child_device") };
  const user = await getSessionUser();
  if (!user) return { error: fail("unauthorized") };
  const ready = await readyDb();
  if (!ready) return { error: fail("not_configured") };
  return { db: ready, user: { userId: user.id, name: user.name } };
}

/**
 * Parent context for SENSITIVE actions (rules, goals, rewards, children, devices, invites):
 * additionally needs the separate parent PIN entered in the last ELEVATION_SECONDS.
 */
export async function sensitiveContext(): Promise<
  { db: Db; user: ParentSession } | { error: NextResponse }
> {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx;
  const secret = sessionSecret();
  if (!secret) return { error: fail("not_configured") };
  if (!(await hasParentPin(ctx.db, ctx.user.userId))) return { error: fail("pin_not_set") };
  const token = (await cookies()).get(ELEVATION_COOKIE)?.value;
  const claims = token ? verifyElevation(token, secret) : null;
  if (!claims || claims.userId !== ctx.user.userId) return { error: fail("pin_required") };
  return ctx;
}

/** Authorised device from its cookie; or an error response. */
export async function deviceContext(): Promise<{ db: Db; device: Device } | { error: NextResponse }> {
  const token = (await cookies()).get(DEVICE_COOKIE)?.value;
  if (!sessionSecret()) return { error: fail("not_configured") };
  const ready = await readyDb();
  if (!ready) return { error: fail("not_configured") };
  if (!token) return { error: fail("device_invalid") };
  try {
    return { db: ready, device: await resolveDevice(ready, token) };
  } catch (err) {
    return { error: failFrom(err) };
  }
}

/** Valid child session cookie, or null. Callers authorise by `claims.childId`/`familyId` only. */
export async function childClaims(): Promise<ChildSessionClaims | null> {
  const secret = sessionSecret();
  const token = (await cookies()).get(CHILD_COOKIE)?.value;
  return secret && token ? verifyChildSession(token, secret) : null;
}

export const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
