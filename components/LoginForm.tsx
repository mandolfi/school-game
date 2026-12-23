"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";
import { useI18n } from "@/components/I18nProvider";
import type { TFn } from "@/lib/i18n/messages";

type Mode = "sign-in" | "sign-up";

function message(err: unknown, t: TFn): string {
  const e = (err ?? {}) as { message?: string; code?: string; status?: number };
  const hay = `${e.code ?? ""} ${e.message ?? ""}`.toLowerCase();
  if (hay.includes("not verified") || hay.includes("email_not_verified")) return t("login.err.unverified");
  if (hay.includes("invalid") && (hay.includes("password") || hay.includes("email"))) return t("login.err.invalid");
  if (hay.includes("exist")) return t("login.err.exists");
  if (hay.includes("password")) return t("login.err.weak");
  if (e.status === 429) return t("login.err.rate");
  return t("login.err.generic");
}

/** Parent sign-in / sign-up with Neon Auth (email + password, Google). */
export default function LoginForm() {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setInfo(null);
    try {
      const callbackURL = `${window.location.origin}/genitore`;
      const res = mode === "sign-in"
        ? await authClient.signIn.email({ email: email.trim(), password })
        : await authClient.signUp.email({ name: name.trim() || email.trim(), email: email.trim(), password, callbackURL });
      if (res?.error) { setError(message(res.error, t)); return; }
      const session = await authClient.getSession();
      if (session?.data?.user) window.location.assign("/genitore");
      else setInfo(t("login.info.verify"));
    } catch (err) {
      setError(message(err, t));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError(null);
    try {
      const res = await authClient.signIn.social({ provider: "google", callbackURL: `${window.location.origin}/genitore` });
      const url = (res?.data as { url?: string } | null)?.url;
      if (url) window.location.assign(url);
      else if (res?.error) setError(message(res.error, t));
    } catch (err) {
      setError(message(err, t));
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h2>{mode === "sign-in" ? t("login.signin") : t("login.signup")}</h2>
      <button type="button" className="ghost" onClick={google}>🔑 {t("login.google")}</button>
      <div className="divider">{t("login.or")}</div>
      {mode === "sign-up" && (
        <label>{t("login.name")}<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
      )}
      <label>{t("login.email")}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      <label>{t("login.password")}
        <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"} />
      </label>
      {error && <p className="notice bad" role="alert">{error}</p>}
      {info && <p className="notice">{info}</p>}
      <button className="sun" disabled={busy}>{busy ? t("common.wait") : mode === "sign-in" ? t("login.signin") : t("login.submitSignup")}</button>
      <button type="button" className="ghost" onClick={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}>
        {mode === "sign-in" ? t("login.toSignup") : t("login.toSignin")}
      </button>
      <p className="muted center">🧒 {t("login.noKidAccount")}</p>
    </form>
  );
}
