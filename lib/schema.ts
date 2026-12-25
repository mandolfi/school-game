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
  `ALTER TABLE mt_family_members ADD COLUMN IF NOT EXISTS pin_hash text`,
  `ALTER TABLE mt_family_members ADD COLUMN IF NOT EXISTS pin_failed int NOT NULL DEFAULT 0`,
  `ALTER TABLE mt_family_members ADD COLUMN IF NOT EXISTS pin_locked_until timestamptz`,
  // One-time pairing codes: a parent creates one on THEIR phone, the child types it on the child's
  // device. Only the hash is stored; the child's e-mail address (if used to send the link) is not.
  `CREATE TABLE IF NOT EXISTS mt_device_pairings (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id   uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    code_hash   text NOT NULL UNIQUE,
    label       text,
    created_by  text NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now(),
    expires_at  timestamptz NOT NULL,
    used_at     timestamptz,
    device_id   uuid
  )`,
  `CREATE TABLE IF NOT EXISTS mt_pair_failures (
    client_hash text NOT NULL,
    at          timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS mt_pair_failures_client ON mt_pair_failures (client_hash, at)`,
  `CREATE TABLE IF NOT EXISTS mt_mail_links (
    user_id           text PRIMARY KEY,
    email             text NOT NULL,
    refresh_token_enc text NOT NULL,
    created_at        timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS mt_audit_log (
    id            bigserial PRIMARY KEY,
    family_id     uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    actor_user_id text,
    action        text NOT NULL,
    details       jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at    timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS mt_attempts (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    child_id      uuid NOT NULL REFERENCES mt_children(id) ON DELETE CASCADE,
    family_id     uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    day           date NOT NULL,
    exercise_type text NOT NULL,
    level         int  NOT NULL,
    seed          bigint NOT NULL,
    attempt_no    int  NOT NULL,
    correct       boolean NOT NULL,
    error_tag     text,
    duration_ms   int  NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    UNIQUE (child_id, exercise_type, level, seed, attempt_no)
  )`,
  `CREATE INDEX IF NOT EXISTS mt_attempts_child_day ON mt_attempts (child_id, day)`,
  `CREATE TABLE IF NOT EXISTS mt_xp_ledger (
    id              bigserial PRIMARY KEY,
    child_id        uuid NOT NULL REFERENCES mt_children(id) ON DELETE CASCADE,
    family_id       uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    day             date NOT NULL,
    delta_cxp       int  NOT NULL,
    source          text NOT NULL CHECK (source IN ('exercise','lesson','lab','bonus','parent_adjust','redeem','expire')),
    ref_id          uuid,
    note            text,
    created_by      text,
    idempotency_key text NOT NULL UNIQUE,
    created_at      timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS mt_xp_ledger_child_day ON mt_xp_ledger (child_id, day)`,
  `CREATE TABLE IF NOT EXISTS mt_rules (
    family_id  uuid PRIMARY KEY REFERENCES mt_families(id) ON DELETE CASCADE,
    params     jsonb NOT NULL,
    updated_by text,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS mt_goals (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id   uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    child_id    uuid REFERENCES mt_children(id) ON DELETE CASCADE,
    label       text NOT NULL,
    target_xp   int  NOT NULL CHECK (target_xp > 0),
    period      text NOT NULL DEFAULT 'total' CHECK (period IN ('total','week')),
    reward      text NOT NULL,
    created_by  text NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now(),
    delivered_at timestamptz,
    archived_at timestamptz
  )`,
  // «Rinforza»: argomento che il genitore consiglia al bambino (uno per bambino).
  `CREATE TABLE IF NOT EXISTS mt_focus (
    child_id      uuid PRIMARY KEY REFERENCES mt_children(id) ON DELETE CASCADE,
    family_id     uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    exercise_type text NOT NULL,
    created_by    text NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now()
  )`,
  // CR-4: regola giornaliera per bambino (mt_rules resta come valore di famiglia).
  `CREATE TABLE IF NOT EXISTS mt_child_rules (
    child_id   uuid PRIMARY KEY REFERENCES mt_children(id) ON DELETE CASCADE,
    family_id  uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    params     jsonb NOT NULL,
    updated_by text,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  // CR-1/2: dispositivo assegnato a un bambino (NULL = tutti, come prima).
  `ALTER TABLE mt_devices ADD COLUMN IF NOT EXISTS child_id uuid REFERENCES mt_children(id) ON DELETE CASCADE`,
  `ALTER TABLE mt_device_pairings ADD COLUMN IF NOT EXISTS child_id uuid REFERENCES mt_children(id) ON DELETE CASCADE`,
  // CR-6: tipo di premio.
  `ALTER TABLE mt_goals ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'custom'`,
  // CR-13: percorso. step_id = tappa in cui è stata data la risposta.
  `ALTER TABLE mt_attempts ADD COLUMN IF NOT EXISTS step_id text`,
  `CREATE TABLE IF NOT EXISTS mt_path_progress (
    child_id  uuid NOT NULL REFERENCES mt_children(id) ON DELETE CASCADE,
    step_id   text NOT NULL,
    passed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (child_id, step_id)
  )`,
  // Limite giornaliero (day = giorno di studio in cui è stata superata) e ripasso.
  `ALTER TABLE mt_path_progress ADD COLUMN IF NOT EXISTS day text`,
  `ALTER TABLE mt_path_progress ADD COLUMN IF NOT EXISTS review_stage integer NOT NULL DEFAULT 0`,
  `ALTER TABLE mt_path_progress ADD COLUMN IF NOT EXISTS review_due text`,
  `CREATE TABLE IF NOT EXISTS mt_child_path (
    child_id   uuid PRIMARY KEY REFERENCES mt_children(id) ON DELETE CASCADE,
    family_id  uuid NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
    params     jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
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
