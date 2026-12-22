import type { Db } from "./db.ts";

/**
 * Idempotent schema (PRD §7). Tables are prefixed `mt_` to avoid clashes in
 * the shared Neon database. This file grows with each phase; statements must
 * stay re-runnable (IF NOT EXISTS / ADD COLUMN IF NOT EXISTS).
 */
export const SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS mt_families (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name        text NOT NULL,
    timezone    text NOT NULL DEFAULT 'Europe/Berlin',
    reset_hour  int  NOT NULL DEFAULT 4,
    created_at  timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS mt_family_members (
    family_id    uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    user_id      text NOT NULL,
    role         text NOT NULL CHECK (role IN ('owner','parent')),
    display_name text,
    created_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (family_id, user_id)
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS mt_family_members_user ON mt_family_members (user_id)`,
  `CREATE TABLE IF NOT EXISTS mt_family_invites (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id   uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    code_hash   text NOT NULL UNIQUE,
    created_by  text NOT NULL,
    expires_at  timestamptz NOT NULL,
    used_by     text,
    used_at     timestamptz
  )`,
  `CREATE TABLE IF NOT EXISTS mt_children (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id        uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    nickname         text NOT NULL,
    avatar           text NOT NULL,
    grade            int  NOT NULL CHECK (grade BETWEEN 1 AND 13),
    lang             text NOT NULL DEFAULT 'de',
    pin_hash         text NOT NULL,
    pin_failed       int  NOT NULL DEFAULT 0,
    pin_locked_until timestamptz,
    consent_at       timestamptz NOT NULL DEFAULT now(),
    created_at       timestamptz NOT NULL DEFAULT now(),
    archived_at      timestamptz
  )`,
  `CREATE INDEX IF NOT EXISTS mt_children_family ON mt_children (family_id)`,
  `CREATE TABLE IF NOT EXISTS mt_devices (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id    uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    token_hash   text NOT NULL UNIQUE,
    label        text,
    created_by   text NOT NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    last_seen_at timestamptz,
    revoked_at   timestamptz
  )`,
  `CREATE TABLE IF NOT EXISTS mt_audit_log (
    id            bigserial PRIMARY KEY,
    family_id     uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    actor_user_id text,
    action        text NOT NULL,
    details       jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at    timestamptz NOT NULL DEFAULT now()
  )`,
];

const readyFor = new WeakMap<Db, Promise<void>>();

export function ensureSchema(db: Db): Promise<void> {
  let p = readyFor.get(db);
  if (!p) {
    p = (async () => {
      for (const stmt of SCHEMA) await db.query(stmt);
    })().catch((err) => {
      readyFor.delete(db);
      throw err;
    });
    readyFor.set(db, p);
  }
  return p;
}
