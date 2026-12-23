import assert from "node:assert/strict";
import { test } from "node:test";
import { buildMail, EMAIL_RE } from "../lib/email.ts";

test("EMAIL_RE accepts normal addresses and rejects header-injection style input", () => {
  assert.ok(EMAIL_RE.test("luca@example.com"));
  assert.ok(!EMAIL_RE.test("a@b"));
  assert.ok(!EMAIL_RE.test("a@b.com, c@d.com"));
  assert.ok(!EMAIL_RE.test("a@b.com\nBcc: x@y.com"));
  assert.ok(!EMAIL_RE.test("<a@b.com>"));
});

test("mail carries only the one-time link, in the chosen language, with no personal data", () => {
  const m = buildMail("child", "it", "k@x.it", "https://app.test/abbina#code=ABCD-EFGH", { min: 10, hours: 0 });
  assert.match(m.text, /abbina#code=ABCD-EFGH/);
  assert.match(m.text, /10 minuti/);
  assert.match(m.text, /non all'area genitori/);
  const d = buildMail("parent", "de", "k@x.it", "https://app.test/genitore#invito=A&B", { min: 0, hours: 48 });
  assert.match(d.html, /invito=A&amp;B/);
  assert.match(d.text, /48 Stunden/);
});

import { cleanEnv, FROM_RE } from "../lib/email.ts";

test("EMAIL_FROM: accepts both Resend formats, tolerates pasted quotes, rejects the rest", () => {
  assert.equal(cleanEnv('  "School Game <noreply@x.com>" '), "School Game <noreply@x.com>");
  assert.ok(FROM_RE.test("noreply@x.com"));
  assert.ok(FROM_RE.test("School Game <noreply@x.com>"));
  assert.ok(!FROM_RE.test("School Game noreply@x.com"));
  assert.ok(!FROM_RE.test("School Game <noreply@x>"));
  assert.ok(!FROM_RE.test("noreply"));
});

import { emailConfigured } from "../lib/email.ts";

test("emailConfigured: Gmail pair or Resend pair, never half of one", () => {
  const keys = ["GMAIL_USER", "GMAIL_APP_PASSWORD", "RESEND_API_KEY", "EMAIL_FROM"] as const;
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  try {
    for (const k of keys) delete process.env[k];
    assert.equal(emailConfigured(), false);
    process.env.GMAIL_USER = "a@gmail.com";
    assert.equal(emailConfigured(), false);
    process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";
    assert.equal(emailConfigured(), true);
    delete process.env.GMAIL_USER; delete process.env.GMAIL_APP_PASSWORD;
    process.env.RESEND_API_KEY = "re_x";
    assert.equal(emailConfigured(), false);
    process.env.EMAIL_FROM = "a@b.co";
    assert.equal(emailConfigured(), true);
  } finally {
    for (const k of keys) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; }
  }
});
