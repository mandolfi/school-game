import assert from "node:assert/strict";
import { test } from "node:test";
import {
  acceptInvite, addChild, childLogin, createFamily, createInvite, FamilyError,
  getFamily, listChildren, pickerChildren, resolveDevice, PIN_MAX_FAILS,
  createPairing, redeemPairing, listDevices, revokeDevice, setParentPin, verifyParentPin, hasParentPin,
  PAIR_FAIL_LIMIT, emailBudgetLeft, auditEmailSent, EMAIL_PER_HOUR_LIMIT,
} from "../lib/family.ts";
import type { Db } from "../lib/db.ts";
import { testDb } from "./helpers.ts";

/** Pairs a (child) device the only supported way: parent makes a code, the child device redeems it. */
async function authorizeDevice(db: Db, userId: string, label: string | null, client = "c1") {
  const { code } = await createPairing(db, userId, label);
  return redeemPairing(db, code, client);
}

const mum = { userId: "u-mum", name: "Mamma" };
const dad = { userId: "u-dad", name: "Papà" };
const other = { userId: "u-other", name: "Altro" };
const child = { nickname: "Luca", avatar: "fox", grade: 5, pin: "1234" };

const code = async (p: Promise<unknown>) => {
  try { await p; } catch (e) { return e instanceof FamilyError ? e.code : "other"; }
  return "none";
};

test("family: create, one family per parent, add child", async () => {
  const db = await testDb();
  const fam = await createFamily(db, dad, "Andolfi");
  assert.equal(fam.name, "Andolfi");
  assert.equal(await code(createFamily(db, dad, "Due")), "already_in_family");
  assert.equal(await code(createFamily(db, mum, "  ")), "invalid_input");
  const c = await addChild(db, dad.userId, child);
  assert.equal(c.nickname, "Luca");
  assert.ok(!("pin_hash" in c));
  const view = await getFamily(db, dad.userId);
  assert.equal(view?.children.length, 1);
  assert.equal(await getFamily(db, other.userId), null);
});

test("addChild validates input and requires membership", async () => {
  const db = await testDb();
  await createFamily(db, dad, "F");
  assert.equal(await code(addChild(db, other.userId, child)), "not_a_member");
  assert.equal(await code(addChild(db, dad.userId, { ...child, pin: "12" })), "invalid_input");
  assert.equal(await code(addChild(db, dad.userId, { ...child, pin: "abcd" })), "invalid_input");
  assert.equal(await code(addChild(db, dad.userId, { ...child, avatar: "http://x" })), "invalid_input");
  assert.equal(await code(addChild(db, dad.userId, { ...child, grade: 0 })), "invalid_input");
  assert.equal(await code(addChild(db, dad.userId, { ...child, nickname: "" })), "invalid_input");
});

test("PIN is stored hashed", async () => {
  const db = await testDb();
  await createFamily(db, dad, "F");
  await addChild(db, dad.userId, child);
  const [row] = await db.query<{ pin_hash: string }>("SELECT pin_hash FROM mt_children");
  assert.ok(row.pin_hash.startsWith("scrypt$"));
  assert.ok(!row.pin_hash.includes("1234"));
});

test("invites: single use, second parent shares the family", async () => {
  const db = await testDb();
  const fam = await createFamily(db, dad, "F");
  const { code: c } = await createInvite(db, dad.userId);
  assert.equal(await code(createInvite(db, other.userId)), "not_a_member");
  assert.equal(await code(acceptInvite(db, mum, "WRONG-CODE")), "invite_invalid");
  const joined = await acceptInvite(db, mum, c.toLowerCase());
  assert.equal(joined.id, fam.id);
  assert.equal(await code(acceptInvite(db, other, c)), "invite_invalid");
  await addChild(db, mum.userId, child);
  assert.equal((await listChildren(db, dad.userId)).length, 1);
});

test("expired invite is rejected", async () => {
  const db = await testDb();
  await createFamily(db, dad, "F");
  const { code: c } = await createInvite(db, dad.userId);
  await db.query("UPDATE mt_family_invites SET expires_at = now() - interval '1 minute'");
  assert.equal(await code(acceptInvite(db, mum, c)), "invite_invalid");
});

test("child login: device required, PIN checked, scoped to device's family", async () => {
  const db = await testDb();
  await createFamily(db, dad, "A");
  await createFamily(db, other, "B");
  const kid = await addChild(db, dad.userId, child);
  const a = await authorizeDevice(db, dad.userId, "tablet");
  const b = await authorizeDevice(db, other.userId, "pc");
  assert.equal(await code(resolveDevice(db, "bogus")), "device_invalid");
  const devA = await resolveDevice(db, a.token);
  const devB = await resolveDevice(db, b.token);
  assert.deepEqual((await pickerChildren(db, devA)).map((c) => c.nickname), ["Luca"]);
  assert.deepEqual(await pickerChildren(db, devB), []);
  assert.equal(await code(childLogin(db, devA, kid.id, "0000")), "pin_wrong");
  assert.equal(await code(childLogin(db, devB, kid.id, "1234")), "not_found");
  const ok = await childLogin(db, devA, kid.id, "1234");
  assert.equal(ok.id, kid.id);
  assert.ok(!("pin_hash" in ok));
});

test("revoked device is refused", async () => {
  const db = await testDb();
  await createFamily(db, dad, "A");
  const d = await authorizeDevice(db, dad.userId, null);
  await db.query("UPDATE mt_devices SET revoked_at = now()");
  assert.equal(await code(resolveDevice(db, d.token)), "device_invalid");
});

test("PIN lockout after repeated failures, even for the right PIN", async () => {
  const db = await testDb();
  await createFamily(db, dad, "A");
  const kid = await addChild(db, dad.userId, child);
  const dev = await resolveDevice(db, (await authorizeDevice(db, dad.userId, null)).token);
  for (let i = 0; i < PIN_MAX_FAILS; i++) {
    assert.equal(await code(childLogin(db, dev, kid.id, "9999")), "pin_wrong");
  }
  assert.equal(await code(childLogin(db, dev, kid.id, "1234")), "pin_locked");
  await db.query("UPDATE mt_children SET pin_locked_until = now() - interval '1 second'");
  assert.equal((await childLogin(db, dev, kid.id, "1234")).id, kid.id);
});

test("audit log records sensitive actions", async () => {
  const db = await testDb();
  await createFamily(db, dad, "A");
  await addChild(db, dad.userId, child);
  const actions = (await db.query<{ action: string }>("SELECT action FROM mt_audit_log ORDER BY id")).map((r) => r.action);
  assert.deepEqual(actions, ["family.create", "child.add"]);
});

test("pairing code: single use, expires, hashed, rate limited", async () => {
  const db = await testDb();
  await createFamily(db, dad, "A");
  const { code: c1 } = await createPairing(db, dad.userId, "tablet");
  const stored = await db.query<{ code_hash: string }>("SELECT code_hash FROM mt_device_pairings");
  assert.ok(!stored[0].code_hash.includes(c1.replace("-", "")));
  const dev = await redeemPairing(db, c1.toLowerCase(), "c1");
  assert.equal((await resolveDevice(db, dev.token)).familyId, (await getFamily(db, dad.userId))!.family.id);
  assert.equal(await code(redeemPairing(db, c1, "c1")), "invite_invalid"); // single use
  const { code: c2 } = await createPairing(db, dad.userId, null);
  await db.query("UPDATE mt_device_pairings SET expires_at = now() - interval '1 second' WHERE used_at IS NULL");
  assert.equal(await code(redeemPairing(db, c2, "c1")), "invite_invalid"); // expired
  assert.equal((await listDevices(db, dad.userId)).length, 1);
  // brute force from one client gets throttled, even for a valid code
  for (let i = 0; i < PAIR_FAIL_LIMIT; i++) await code(redeemPairing(db, "AAAA-AAAA", "evil"));
  const { code: c3 } = await createPairing(db, dad.userId, null);
  assert.equal(await code(redeemPairing(db, c3, "evil")), "rate_limited");
  assert.ok((await redeemPairing(db, c3, "other-client")).token);
});

test("a pairing code only ever yields a device, never a parent", async () => {
  const db = await testDb();
  await createFamily(db, dad, "A");
  const before = (await db.query("SELECT 1 FROM mt_family_members")).length;
  await authorizeDevice(db, dad.userId, "tablet");
  assert.equal((await db.query("SELECT 1 FROM mt_family_members")).length, before);
  await db.query("SELECT 1 FROM mt_devices");
});

test("devices can be revoked, only within the family", async () => {
  const db = await testDb();
  await createFamily(db, dad, "A");
  await createFamily(db, other, "B");
  const d = await authorizeDevice(db, dad.userId, "tablet");
  assert.equal(await code(revokeDevice(db, other.userId, d.deviceId)), "not_found");
  await revokeDevice(db, dad.userId, d.deviceId);
  assert.equal(await code(resolveDevice(db, d.token)), "device_invalid");
  assert.equal((await listDevices(db, dad.userId)).length, 0);
});

test("parent PIN: first set, change needs current, lockout, per parent", async () => {
  const db = await testDb();
  await createFamily(db, dad, "A");
  const inv = await createInvite(db, dad.userId);
  await acceptInvite(db, mum, inv.code);
  assert.equal(await hasParentPin(db, dad.userId), false);
  assert.equal(await code(verifyParentPin(db, dad.userId, "1234")), "pin_not_set");
  assert.equal(await code(setParentPin(db, dad.userId, "12")), "invalid_input");
  await setParentPin(db, dad.userId, "246810");
  await verifyParentPin(db, dad.userId, "246810");
  assert.equal(await code(setParentPin(db, dad.userId, "1111", "0000")), "pin_wrong");
  await setParentPin(db, dad.userId, "1111", "246810");
  assert.equal(await hasParentPin(db, mum.userId), false); // each parent has their own
  assert.equal(await code(verifyParentPin(db, dad.userId, "246810")), "pin_wrong");
  for (let i = 0; i < PIN_MAX_FAILS - 1; i++) await code(verifyParentPin(db, dad.userId, "9999"));
  assert.equal(await code(verifyParentPin(db, dad.userId, "1111")), "pin_locked");
  const hash = (await db.query<{ pin_hash: string }>("SELECT pin_hash FROM mt_family_members WHERE user_id = 'u-dad'"))[0].pin_hash;
  assert.ok(hash.startsWith("scrypt$") && !hash.includes("1111"));
});

test("e-mail budget counts sends but the audit log never holds the address", async () => {
  const db = await testDb();
  await createFamily(db, dad, "A");
  assert.equal(await emailBudgetLeft(db, dad.userId), EMAIL_PER_HOUR_LIMIT);
  await auditEmailSent(db, dad.userId, "child_link");
  assert.equal(await emailBudgetLeft(db, dad.userId), EMAIL_PER_HOUR_LIMIT - 1);
  const log = JSON.stringify(await db.query("SELECT * FROM mt_audit_log"));
  assert.ok(!log.includes("@"));
});
