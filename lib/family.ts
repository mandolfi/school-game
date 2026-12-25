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
/** Device pairing codes work once and expire after an hour (the device only ever gets a child session). */
export const PAIRING_TTL_MINUTES = 60;
export const PAIR_FAIL_LIMIT = 10;
export const PAIR_FAIL_WINDOW_MINUTES = 15;
export const EMAIL_PER_HOUR_LIMIT = 5;

/** Stable, non-sensitive error codes. Route handlers map them to HTTP. */
export type FamilyErrorCode =
  | "invalid_input" | "already_in_family" | "not_a_member" | "not_found"
  | "limit_reached" | "invite_invalid" | "pin_wrong" | "pin_locked" | "device_invalid"
  | "unsupported_exercise" | "rate_limited"
  | "child_device" | "consent_required";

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

/** Cambia la classe del bambino (1–13): decide quali contenuti vede. */
export async function setChildGrade(db: Db, userId: string, childId: string, grade: number): Promise<void> {
  const familyId = await requireFamilyId(db, userId);
  if (!Number.isInteger(grade) || grade < 1 || grade > 13) throw new FamilyError("invalid_input");
  const rows = await db.query(
    "UPDATE mt_children SET grade = $3 WHERE id = $1 AND family_id = $2 AND archived_at IS NULL RETURNING id",
    [childId, familyId, grade]);
  if (!rows[0]) throw new FamilyError("not_found");
  await audit(db, familyId, userId, "child.grade", { childId, grade });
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

/**
 * A parent creates a one-time pairing code on THEIR OWN device. The child types it on the child's
 * device, which then receives only a device token (child sessions, never a parent session).
 */
export async function createPairing(
  db: Db, userId: string, label: string | null, childId: string | null = null,
): Promise<{ code: string; expiresAt: Date }> {
  const familyId = await requireFamilyId(db, userId);
  if (childId) await requireChild(db, familyId, childId);
  const code = newInviteCode();
  const expiresAt = new Date(Date.now() + PAIRING_TTL_MINUTES * 60_000);
  await db.query(
    `INSERT INTO mt_device_pairings (family_id, code_hash, label, created_by, expires_at, child_id)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [familyId, sha256(normalizeInviteCode(code)), label?.trim().slice(0, 40) || null, userId, expiresAt, childId]);
  await audit(db, familyId, userId, "device.pairing_create");
  return { code, expiresAt };
}

/**
 * The child's device redeems a pairing code. Single use (the UPDATE only matches an unused,
 * unexpired code). Wrong codes are counted per client (hashed) and throttled.
 */
export async function redeemPairing(
  db: Db, code: string, clientHash: string, fallbackLabel: string | null = null,
): Promise<{ deviceId: string; token: string }> {
  const fails = Number((await db.query<{ n: string }>(
    `SELECT count(*) AS n FROM mt_pair_failures
     WHERE client_hash = $1 AND at > now() - make_interval(mins => $2)`,
    [clientHash, PAIR_FAIL_WINDOW_MINUTES]))[0].n);
  if (fails >= PAIR_FAIL_LIMIT) throw new FamilyError("rate_limited");
  const norm = normalizeInviteCode(code);
  const used = norm.length === 8
    ? await db.query<{ id: string; family_id: string; label: string | null; created_by: string; child_id: string | null }>(
      `UPDATE mt_device_pairings SET used_at = now()
       WHERE code_hash = $1 AND used_at IS NULL AND expires_at > now()
       RETURNING id, family_id, label, created_by, child_id`,
      [sha256(norm)])
    : [];
  const pairing = used[0];
  if (!pairing) {
    await db.query("INSERT INTO mt_pair_failures (client_hash) VALUES ($1)", [clientHash]);
    await db.query("DELETE FROM mt_pair_failures WHERE at < now() - interval '1 day'");
    throw new FamilyError("invite_invalid");
  }
  const token = newDeviceToken();
  const dev = (await db.query<{ id: string }>(
    "INSERT INTO mt_devices (family_id, token_hash, label, created_by, child_id) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [pairing.family_id, sha256(token), pairing.label ?? fallbackLabel, pairing.created_by, pairing.child_id]))[0];
  await db.query("UPDATE mt_device_pairings SET device_id = $2 WHERE id = $1", [pairing.id, dev.id]);
  await audit(db, pairing.family_id, pairing.created_by, "device.pair", { deviceId: dev.id });
  return { deviceId: dev.id, token };
}

export interface DeviceRow { id: string; label: string | null; child_id: string | null; created_at: string; last_seen_at: string | null }

export async function listDevices(db: Db, userId: string): Promise<DeviceRow[]> {
  const familyId = await requireFamilyId(db, userId);
  return db.query<DeviceRow>(
    `SELECT id, label, child_id, created_at, last_seen_at FROM mt_devices
     WHERE family_id = $1 AND revoked_at IS NULL ORDER BY created_at`, [familyId]);
}

/** Rinomina un dispositivo e/o lo assegna a un bambino (childId null = tutti i bambini). */
export async function updateDevice(
  db: Db, userId: string, deviceId: string, patch: { label?: string; childId?: string | null },
): Promise<void> {
  const familyId = await requireFamilyId(db, userId);
  if (patch.childId) await requireChild(db, familyId, patch.childId);
  const rows = await db.query(
    `UPDATE mt_devices SET
       label = CASE WHEN $3::boolean THEN $4 ELSE label END,
       child_id = CASE WHEN $5::boolean THEN $6::uuid ELSE child_id END
     WHERE id = $1 AND family_id = $2 AND revoked_at IS NULL RETURNING id`,
    [deviceId, familyId, patch.label !== undefined, patch.label?.trim().slice(0, 40) || null,
      patch.childId !== undefined, patch.childId ?? null]);
  if (!rows[0]) throw new FamilyError("not_found");
  await audit(db, familyId, userId, "device.update", { deviceId });
}

async function requireChild(db: Db, familyId: string, childId: string): Promise<void> {
  const rows = await db.query(
    "SELECT 1 FROM mt_children WHERE id = $1 AND family_id = $2 AND archived_at IS NULL", [childId, familyId]);
  if (!rows[0]) throw new FamilyError("not_found");
}

/** CR-3: nuovo PIN deciso dal genitore (quello vecchio non è recuperabile: c'è solo l'hash). */
export async function setChildPin(db: Db, userId: string, childId: string, pin: string): Promise<void> {
  const familyId = await requireFamilyId(db, userId);
  if (!PIN_RE.test(pin)) throw new FamilyError("invalid_input");
  await requireChild(db, familyId, childId);
  await db.query(
    "UPDATE mt_children SET pin_hash = $2, pin_failed = 0, pin_locked_until = NULL WHERE id = $1",
    [childId, await hashPin(pin)]);
  await audit(db, familyId, userId, "child.pin", { childId });
}

export async function revokeDevice(db: Db, userId: string, deviceId: string): Promise<void> {
  const familyId = await requireFamilyId(db, userId);
  const rows = await db.query(
    "UPDATE mt_devices SET revoked_at = now() WHERE id = $1 AND family_id = $2 AND revoked_at IS NULL RETURNING id",
    [deviceId, familyId]);
  if (!rows[0]) throw new FamilyError("not_found");
  await audit(db, familyId, userId, "device.revoke", { deviceId });
}

/** E-mails sent by this family in the last hour (the address itself is never stored). */
export async function emailBudgetLeft(db: Db, userId: string): Promise<number> {
  const familyId = await requireFamilyId(db, userId);
  const n = Number((await db.query<{ n: string }>(
    `SELECT count(*) AS n FROM mt_audit_log
     WHERE family_id = $1 AND action IN ('email.child_link','email.parent_invite') AND created_at > now() - interval '1 hour'`,
    [familyId]))[0].n);
  return Math.max(0, EMAIL_PER_HOUR_LIMIT - n);
}

/** Records that a link was e-mailed, with the parent's consent. Only the kind, never the address. */
export async function auditEmailSent(db: Db, userId: string, kind: "child_link" | "parent_invite") {
  await audit(db, await requireFamilyId(db, userId), userId, `email.${kind}`, { consent: true });
}

export interface Device { id: string; familyId: string; childId: string | null }

export async function resolveDevice(db: Db, token: string): Promise<Device> {
  const rows = await db.query<{ id: string; family_id: string; child_id: string | null }>(
    "UPDATE mt_devices SET last_seen_at = now() WHERE token_hash = $1 AND revoked_at IS NULL RETURNING id, family_id, child_id",
    [sha256(token)]);
  if (!rows[0]) throw new FamilyError("device_invalid");
  return { id: rows[0].id, familyId: rows[0].family_id, childId: rows[0].child_id };
}

/** Children shown on the picker of an authorised device. Only that family's. */
export async function pickerChildren(db: Db, device: Device): Promise<ChildPublic[]> {
  return db.query<ChildPublic>(
    `SELECT id, nickname, avatar FROM mt_children WHERE family_id = $1 AND archived_at IS NULL
     AND ($2::uuid IS NULL OR id = $2::uuid) ORDER BY created_at`,
    [device.familyId, device.childId]);
}

/**
 * PIN check with lockout: after PIN_MAX_FAILS wrong PINs the child is locked
 * for PIN_LOCK_MINUTES. A correct PIN resets the counter. The child must belong
 * to the family of the authorised device.
 */
export async function childLogin(db: Db, device: Device, childId: string, pin: string): Promise<ChildRow> {
  if (!PIN_RE.test(pin)) throw new FamilyError("pin_wrong");
  if (device.childId && device.childId !== childId) throw new FamilyError("not_found");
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
