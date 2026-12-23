import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPin, signChildSession, verifyChildSession, verifyPin } from "../lib/security.ts";

const secret = "x".repeat(40);
const claims = { childId: "c", familyId: "f", deviceId: "d", exp: 2_000_000_000 };

test("hashPin salts and verifies", async () => {
  const a = await hashPin("1234");
  const b = await hashPin("1234");
  assert.notEqual(a, b);
  assert.ok(await verifyPin("1234", a));
  assert.ok(!(await verifyPin("1235", a)));
  assert.ok(!(await verifyPin("1234", "garbage")));
});

test("child session: roundtrip, tamper, wrong secret, expiry", () => {
  const t = signChildSession(claims, secret);
  assert.deepEqual(verifyChildSession(t, secret, 1000), claims);
  assert.equal(verifyChildSession(t, "y".repeat(40), 1000), null);
  const [p, s] = t.split(".");
  const forged = Buffer.from(JSON.stringify({ ...claims, childId: "other" })).toString("base64url");
  assert.equal(verifyChildSession(`${forged}.${s}`, secret, 1000), null);
  assert.equal(verifyChildSession(`${p}.`, secret, 1000), null);
  assert.equal(verifyChildSession(t, secret, 2_000_000_001), null);
});

