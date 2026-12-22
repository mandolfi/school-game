import type { Db } from "./db.ts";
import { normalizeLang, type Lang } from "./i18n/lang.ts";
import {
  hashPin, newDeviceToken, newInviteCode, normalizeInviteCode, PIN_RE, sha256, verifyPin,
} from "./security.ts";

/** Avatars come from a fixed catalogue; no uploads (PRD §9.3). */
export const AVATARS = ["fox", "owl", "bear", "cat", "dog", "panda", "frog", "lion"] as const;

export const MAX_PARENTS = 4;
export const MAX_CHILDREN = 6;
export const PIN_MAX_FAILS = 5;
export const PIN_LOCK_MINUTES = 5;
export const INVITE_TTL_HOURS = 48;

/** Stable, non-sensitive error codes. Route handlers map them to HTTP. */
export type FamilyErrorCode =
  | "invalid_input" | "already_in_family" | "not_a_member" | "not_found"
  | "limit_reached" | "invite_invalid" | "pin_wrong" | "pin_locked" | "device_invalid"
  | "unsupported_exercise";

export class FamilyError extends Error {
  code: FamilyErrorCode;
  constructor(code: FamilyErrorCode) {
    super(code);
    this.code = code;
  }
}

export interface Parent { id: string; name: string | null }
export interface ParentSession { userId: string; name: string | null }

export interface FamilyRow { id: string; name: string; timezone: string; reset_hour: number }
export interface ChildRow {
  id: string; family_id: string; nickname: string; avatar: string; grade: number; lang: string;
}
/** What a child picker may show: no family-internal data. */
export interface ChildPublic { id: string; nickname: string; avatar: string }

const CHILD_COLS = "id, family_id, nickname, avatar, grade, lang";

async function audit(db: Db, familyId: string, actor: string | null, action: string, details: object = {}) {
  await db.query(
    "INSERT INTO mt_audit_log (family_id, actor_user_id, action, details) VALUES ($1, $2, $3, $4::jsonb)",
    [familyId, actor, action, JSON.stringify(details)],
  );
}

/** The family a parent belongs to. Every parent-side query starts here. */
export async function familyIdOf(db: Db, userId: string): Promise<string | null> {
  const rows = await db.query<{ family_id: string }>(
    "SELECT family_id FROM mt_family_members WHERE user_id = $1", [userId]);
  return rows[0]?.family_id ?? null;
}

async function requireFamilyId(db: Db, userId: string): Promise<string> {
  const id = await familyIdOf(db, userId);
  if (!id) throw new FamilyError("not_a_member");
  return id;
}

export async function createFamily(db: Db, user: ParentSession, name: string): Promise<FamilyRow> {
  const clean = name.trim();
  if (clean.length < 1 || clean.length > 60) throw new FamilyError("invalid_input");
  if (await familyIdOf(db, user.userId)) throw new FamilyError("already_in_family");
  const fam = (await db.query<FamilyRow>(
    "INSERT INTO mt_families (name) VALUES ($1) RETURNING id, name, timezone, reset_hour", [clean]))[0];
  await db.query(
    "INSERT INTO mt_family_members (family_id, user_id, role, display_name) VALUES ($1, $2, 'owner', $3)",
    [fam.id, user.userId, user.name]);
  await audit(db, fam.id, user.userId, "family.create");
  return fam;
}

export async function getFamily(db: Db, userId: string) {
  const familyId = await familyIdOf(db, userId);
  if (!familyId) return null;
  const family = (await db.query<FamilyRow>(
    "SELECT id, name, timezone, reset_hour FROM mt_families WHERE id = $1", [familyId]))[0];
  const parents = await db.query<Parent & { role: string }>(
    "SELECT user_id AS id, display_name AS name, role FROM mt_family_members WHERE family_id = $1 ORDER BY created_at",
    [familyId]);
  const children = await listChildren(db, userId);
  return { family, parents, children };
}

export interface NewChild { nickname: string; avatar: string; grade: number; lang?: string; pin: string }

export async function addChild(db: Db, userId: string, input: NewChild): Promise<ChildRow> {
  const familyId = await requireFamilyId(db, userId);
  const nickname = input.nickname.trim();
  if (nickname.length < 1 || nickname.length > 20) throw new FamilyError("invalid_input");
  if (!(AVATARS as readonly string[]).includes(input.avatar)) throw new FamilyError("invalid_input");
  if (!Number.isInteger(input.grade) || input.grade < 1 || input.grade > 13) throw new FamilyError("invalid_input");
  if (!PIN_RE.test(input.pin)) throw new FamilyError("invalid_input");
  const lang = normalizeLang(input.lang);
  const count = Number((await db.query<{ n: string }>(
    "SELECT count(*) AS n FROM mt_children WHERE family_id = $1 AND archived_at IS NULL", [familyId]))[0].n);
  if (count >= MAX_CHILDREN) throw new FamilyError("limit_reached");
  const pinHash = await hashPin(input.pin);
  const child = (await db.query<ChildRow>(
    `INSERT INTO mt_children (family_id, nickname, avatar, grade, lang, pin_hash)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${CHILD_COLS}`,
    [familyId, nickname, input.avatar, input.grade, lang, pinHash]))[0];
  await audit(db, familyId, userId, "child.add", { childId: child.id });
  return child;
}

/** Lingua dell'interfaccia del profilo bambino (de | it). */
export async function setChildLang(db: Db, childId: string, familyId: string, lang: Lang): Promise<void> {
  await db.query(
    "UPDATE mt_children SET lang = $3 WHERE id = $1 AND family_id = $2 AND archived_at IS NULL",
    [childId, familyId, normalizeLang(lang)]);
}

export async function listChildren(db: Db, userId: string): Promise<ChildRow[]> {
  const familyId = await requireFamilyId(db, userId);
  return db.query<ChildRow>(
    `SELECT ${CHILD_COLS} FROM mt_children WHERE family_id = $1 AND archived_at IS NULL ORDER BY created_at`,
    [familyId]);
}

export async function createInvite(db: Db, userId: string): Promise<{ code: string; expiresAt: Date }> {
  const familyId = await requireFamilyId(db, userId);
  const members = Number((await db.query<{ n: string }>(
    "SELECT count(*) AS n FROM mt_family_members WHERE family_id = $1", [familyId]))[0].n);
  if (members >= MAX_PARENTS) throw new FamilyError("limit_reached");
  const code = newInviteCode();
  const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 3600_000);
  await db.query(
    "INSERT INTO mt_family_invites (family_id, code_hash, created_by, expires_at) VALUES ($1, $2, $3, $4)",
    [familyId, sha256(normalizeInviteCode(code)), userId, expiresAt]);
  await audit(db, familyId, userId, "invite.create");
  return { code, expiresAt };
}

/** Single-use: the UPDATE only matches an unused, unexpired invite. */
export async function acceptInvite(db: Db, user: ParentSession, code: string): Promise<FamilyRow> {
  if (await familyIdOf(db, user.userId)) throw new FamilyError("already_in_family");
  const used = await db.query<{ family_id: string }>(
    `UPDATE mt_family_invites SET used_by = $1, used_at = now()
     WHERE code_hash = $2 AND used_at IS NULL AND expires_at > now()
     RETURNING family_id`,
    [user.userId, sha256(normalizeInviteCode(code))]);
  if (!used[0]) throw new FamilyError("invite_invalid");
  const familyId = used[0].family_id;
  await db.query(
    "INSERT INTO mt_family_members (family_id, user_id, role, display_name) VALUES ($1, $2, 'parent', $3)",
    [familyId, user.userId, user.name]);
  await audit(db, familyId, user.userId, "invite.accept");
  return (await db.query<FamilyRow>(
    "SELECT id, name, timezone, reset_hour FROM mt_families WHERE id = $1", [familyId]))[0];
}

/** A parent authorises the current browser for child logins. Token is returned once. */
export async function authorizeDevice(
  db: Db, userId: string, label: string | null,
): Promise<{ deviceId: string; token: string }> {
  const familyId = await requireFamilyId(db, userId);
  const token = newDeviceToken();
  const row = (await db.query<{ id: string }>(
    "INSERT INTO mt_devices (family_id, token_hash, label, created_by) VALUES ($1, $2, $3, $4) RETURNING id",
    [familyId, sha256(token), label?.slice(0, 40) ?? null, userId]))[0];
  await audit(db, familyId, userId, "device.authorize", { deviceId: row.id });
  return { deviceId: row.id, token };
}

export interface Device { id: string; familyId: string }

export async function resolveDevice(db: Db, token: string): Promise<Device> {
  const rows = await db.query<{ id: string; family_id: string }>(
    "UPDATE mt_devices SET last_seen_at = now() WHERE token_hash = $1 AND revoked_at IS NULL RETURNING id, family_id",
    [sha256(token)]);
  if (!rows[0]) throw new FamilyError("device_invalid");
  return { id: rows[0].id, familyId: rows[0].family_id };
}

/** Children shown on the picker of an authorised device. Only that family's. */
export async function pickerChildren(db: Db, device: Device): Promise<ChildPublic[]> {
  return db.query<ChildPublic>(
    "SELECT id, nickname, avatar FROM mt_children WHERE family_id = $1 AND archived_at IS NULL ORDER BY created_at",
    [device.familyId]);
}

/**
 * PIN check with lockout: after PIN_MAX_FAILS wrong PINs the child is locked
 * for PIN_LOCK_MINUTES. A correct PIN resets the counter. The child must belong
 * to the family of the authorised device.
 */
export async function childLogin(db: Db, device: Device, childId: string, pin: string): Promise<ChildRow> {
  if (!PIN_RE.test(pin)) throw new FamilyError("pin_wrong");
  const rows = await db.query<ChildRow & { pin_hash: string; locked: boolean }>(
    `SELECT ${CHILD_COLS}, pin_hash, (pin_locked_until IS NOT NULL AND pin_locked_until > now()) AS locked
     FROM mt_children WHERE id = $1 AND family_id = $2 AND archived_at IS NULL`,
    [childId, device.familyId]);
  const child = rows[0];
  if (!child) throw new FamilyError("not_found");
  if (child.locked) throw new FamilyError("pin_locked");
  if (!(await verifyPin(pin, child.pin_hash))) {
    await db.query(
      `UPDATE mt_children SET
         pin_failed = CASE WHEN pin_failed + 1 >= $2 THEN 0 ELSE pin_failed + 1 END,
         pin_locked_until = CASE WHEN pin_failed + 1 >= $2
           THEN now() + make_interval(mins => $3) ELSE pin_locked_until END
       WHERE id = $1`,
      [child.id, PIN_MAX_FAILS, PIN_LOCK_MINUTES]);
    throw new FamilyError("pin_wrong");
  }
  await db.query("UPDATE mt_children SET pin_failed = 0, pin_locked_until = NULL WHERE id = $1", [child.id]);
  const { pin_hash: _h, locked: _l, ...pub } = child;
  return pub;
}
